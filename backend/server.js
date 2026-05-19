const express = require('express');
const cors = require('cors');
const bcrypt = require('bcrypt');
const jwt = require('jsonwebtoken');
const db = require('./database');

const app = express();
app.use(cors());
app.use(express.json({ limit: '10mb' }));

const SECRET = 'dentacare-super-secret-key-2026'; // En producción usar variables de entorno

// --- AUTH ROUTES ---
app.post('/api/auth/login', (req, res) => {
  const { email, password } = req.body;
  db.get('SELECT * FROM users WHERE email = ?', [email], (err, user) => {
    if (err) return res.status(500).json({ error: err.message });
    if (!user) return res.status(401).json({ error: 'Usuario no encontrado' });
    
    if (bcrypt.compareSync(password, user.password)) {
      const token = jwt.sign({ id: user.id, role: user.role, name: user.name, patientId: user.patientId }, SECRET, { expiresIn: '24h' });
      res.json({ token, user: { id: user.id, name: user.name, role: user.role, email: user.email, patientId: user.patientId } });
    } else {
      res.status(401).json({ error: 'Contraseña incorrecta' });
    }
  });
});

app.get('/api/public/treatments', (req, res) => {
  db.all('SELECT * FROM treatments', [], (err, rows) => {
    if (err) return res.status(500).json({ error: err.message });
    res.json(rows);
  });
});

app.post('/api/auth/register', (req, res) => {
  const { name, email, password, phone, treatmentId } = req.body;
  if (!name || !email || !password || !phone) {
    return res.status(400).json({ error: 'Completa todos los campos obligatorios.' });
  }

  const hash = bcrypt.hashSync(password, 10);
  const userId = "u" + Math.random().toString(36).slice(2, 10);
  const patientId = "p" + Math.random().toString(36).slice(2, 10);
  const todayStr = new Date().toISOString().split("T")[0];

  // 1. Create Patient record
  db.run('INSERT INTO patients (id, name, age, phone, email, address, sex, bloodType, allergies, diseases, createdAt, userId) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)',
    [patientId, name, 30, phone, email, 'Registro Online PWA', 'M', 'O+', 'Ninguna', 'Ninguna', todayStr, userId],
    function(err) {
      if (err) return res.status(400).json({ error: 'Error al registrar paciente o el correo ya existe' });

      // 2. Create User record
      db.run('INSERT INTO users (id, email, password, role, name, patientId) VALUES (?, ?, ?, ?, ?, ?)',
        [userId, email, hash, 'patient', name, patientId],
        function(err2) {
          if (err2) {
            db.run('DELETE FROM patients WHERE id = ?', [patientId]);
            return res.status(400).json({ error: 'El correo ya está registrado' });
          }

          // 3. Create First Appointment (if a treatment was chosen)
          if (treatmentId) {
            const aptId = "a" + Math.random().toString(36).slice(2, 10);
            db.run('INSERT INTO appointments (id, patientId, treatmentId, date, time, status, notes, dentist, reminder24hSent, reminder5hSent) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)',
              [aptId, patientId, treatmentId, todayStr, '10:00', 'Pendiente', 'Cita agendada mediante registro online QR', 'Dr. González', 0, 0],
              function(err3) {
                if (err3) console.error("Error creating initial appointment:", err3);
              }
            );
          }

          // 4. Return token & user info
          const token = jwt.sign({ id: userId, role: 'patient', name, patientId }, SECRET, { expiresIn: '24h' });
          res.json({ token, user: { id: userId, name, role: 'patient', email, patientId } });
        }
      );
    }
  );
});

// Middleware para verificar token
function authenticate(req, res, next) {
  const authHeader = req.headers.authorization;
  if (!authHeader) return res.status(401).json({ error: 'Token requerido' });
  const token = authHeader.split(' ')[1];
  jwt.verify(token, SECRET, (err, user) => {
    if (err) return res.status(403).json({ error: 'Token inválido' });
    req.user = user;
    next();
  });
}

// --- DATA ROUTES ---
app.get('/api/patients', authenticate, (req, res) => {
  db.all('SELECT * FROM patients', [], (err, rows) => {
    if (err) return res.status(500).json({ error: err.message });
    res.json(rows);
  });
});

app.post('/api/patients', authenticate, (req, res) => {
  const p = req.body;
  const id = "p" + Math.random().toString(36).slice(2, 10);
  db.run('INSERT INTO patients VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)', 
    [id, p.name, p.age, p.phone, p.email, p.address, p.sex, p.bloodType, p.allergies, p.diseases, p.createdAt || new Date().toISOString().split("T")[0], p.userId || null, p.odontogram || null], 
    function(err) {
      if (err) return res.status(500).json({ error: err.message });
      res.json({ id, ...p });
    });
});

app.put('/api/patients/:id', authenticate, (req, res) => {
  const p = req.body;
  db.run(`UPDATE patients SET name=?, age=?, phone=?, email=?, address=?, sex=?, bloodType=?, allergies=?, diseases=?, odontogram=? WHERE id=?`,
    [p.name, p.age, p.phone, p.email, p.address, p.sex, p.bloodType, p.allergies, p.diseases, p.odontogram || null, req.params.id],
    function(err) {
      if (err) return res.status(500).json({ error: err.message });
      res.json({ success: true });
    });
});

app.delete('/api/patients/:id', authenticate, (req, res) => {
  db.run('DELETE FROM patients WHERE id = ?', [req.params.id], function(err) {
    if (err) return res.status(500).json({ error: err.message });
    res.json({ success: true });
  });
});

app.get('/api/treatments', authenticate, (req, res) => {
  db.all('SELECT * FROM treatments', [], (err, rows) => {
    if (err) return res.status(500).json({ error: err.message });
    res.json(rows);
  });
});

app.post('/api/treatments', authenticate, (req, res) => {
  const t = req.body;
  const id = "t" + Math.random().toString(36).slice(2, 10);
  db.run('INSERT INTO treatments VALUES (?, ?, ?, ?, ?, ?)',
    [id, t.name, t.price, t.duration, t.description, t.category],
    function(err) {
      if (err) return res.status(500).json({ error: err.message });
      res.json({ id, ...t });
    });
});

app.put('/api/treatments/:id', authenticate, (req, res) => {
  const t = req.body;
  db.run(`UPDATE treatments SET name=?, price=?, duration=?, description=?, category=? WHERE id=?`,
    [t.name, t.price, t.duration, t.description, t.category, req.params.id],
    function(err) {
      if (err) return res.status(500).json({ error: err.message });
      res.json({ success: true });
    });
});

app.delete('/api/treatments/:id', authenticate, (req, res) => {
  db.run('DELETE FROM treatments WHERE id = ?', [req.params.id], function(err) {
    if (err) return res.status(500).json({ error: err.message });
    res.json({ success: true });
  });
});

app.get('/api/appointments', authenticate, (req, res) => {
  db.all('SELECT * FROM appointments', [], (err, rows) => {
    if (err) return res.status(500).json({ error: err.message });
    res.json(rows);
  });
});

app.post('/api/appointments', authenticate, (req, res) => {
  const a = req.body;
  const id = "a" + Math.random().toString(36).slice(2, 10);
  db.run('INSERT INTO appointments VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)',
    [id, a.patientId, a.treatmentId, a.date, a.time, a.status, a.notes, a.dentist, a.reminder24hSent || 0, a.reminder5hSent || 0],
    function(err) {
      if (err) return res.status(500).json({ error: err.message });
      res.json({ id, ...a });
    });
});

app.put('/api/appointments/:id', authenticate, (req, res) => {
  const a = req.body;
  db.run(`UPDATE appointments SET patientId=?, treatmentId=?, date=?, time=?, status=?, notes=?, dentist=?, reminder24hSent=?, reminder5hSent=? WHERE id=?`,
    [a.patientId, a.treatmentId, a.date, a.time, a.status, a.notes, a.dentist, a.reminder24hSent || 0, a.reminder5hSent || 0, req.params.id],
    function(err) {
      if (err) return res.status(500).json({ error: err.message });
      res.json({ success: true });
    });
});

app.get('/api/clinical-records', authenticate, (req, res) => {
  db.all('SELECT * FROM clinical_records', [], (err, rows) => {
    if (err) return res.status(500).json({ error: err.message });
    res.json(rows);
  });
});

app.post('/api/clinical-records', authenticate, (req, res) => {
  const r = req.body;
  const id = "cr" + Math.random().toString(36).slice(2, 10);
  db.run('INSERT INTO clinical_records VALUES (?, ?, ?, ?, ?, ?, ?, ?)',
    [id, r.patientId, r.date, r.treatment, r.diagnosis, r.observations, r.prescription, r.dentist],
    function(err) {
      if (err) return res.status(500).json({ error: err.message });
      res.json({ id, ...r });
    });
});

app.get('/api/payments', authenticate, (req, res) => {
  db.all('SELECT * FROM payments', [], (err, rows) => {
    if (err) return res.status(500).json({ error: err.message });
    res.json(rows);
  });
});

app.post('/api/payments', authenticate, (req, res) => {
  const p = req.body;
  const id = "pay" + Math.random().toString(36).slice(2, 10);
  db.run('INSERT INTO payments VALUES (?, ?, ?, ?, ?, ?, ?, ?)',
    [id, p.patientId, p.appointmentId, p.amount, p.method, p.date, p.treatmentName, p.status],
    function(err) {
      if (err) return res.status(500).json({ error: err.message });
      res.json({ id, ...p });
    });
});

// --- IMAGES ROUTES ---
app.get('/api/images', authenticate, (req, res) => {
  db.all('SELECT * FROM images', [], (err, rows) => {
    if (err) return res.status(500).json({ error: err.message });
    res.json(rows);
  });
});

app.post('/api/images', authenticate, (req, res) => {
  const i = req.body;
  const id = "img" + Math.random().toString(36).slice(2, 10);
  db.run('INSERT INTO images VALUES (?, ?, ?, ?, ?, ?)',
    [id, i.patientId, i.date || new Date().toISOString().split("T")[0], i.type, i.description, i.dataUrl],
    function(err) {
      if (err) return res.status(500).json({ error: err.message });
      res.json({ id, ...i });
    });
});

app.delete('/api/images/:id', authenticate, (req, res) => {
  db.run('DELETE FROM images WHERE id = ?', [req.params.id], function(err) {
    if (err) return res.status(500).json({ error: err.message });
    res.json({ success: true });
  });
});

// --- NOTIFICATIONS ROUTES ---
app.get('/api/notifications/patient/:patientId', authenticate, (req, res) => {
  db.all('SELECT * FROM notifications WHERE patientId = ? ORDER BY createdAt DESC', [req.params.patientId], (err, rows) => {
    if (err) return res.status(500).json({ error: err.message });
    res.json(rows);
  });
});

app.post('/api/notifications', authenticate, (req, res) => {
  const n = req.body;
  const id = "n" + Math.random().toString(36).slice(2, 10);
  db.run('INSERT INTO notifications VALUES (?, ?, ?, ?, ?, ?)',
    [id, n.patientId, n.message, n.type || 'call', n.status || 'pending', new Date().toISOString()],
    function(err) {
      if (err) return res.status(500).json({ error: err.message });
      res.json({ id, ...n });
    });
});

app.put('/api/notifications/:id', authenticate, (req, res) => {
  const n = req.body;
  db.run('UPDATE notifications SET status = ? WHERE id = ?',
    [n.status || 'read', req.params.id],
    function(err) {
      if (err) return res.status(500).json({ error: err.message });
      res.json({ success: true });
    });
});

// --- RECORDATORIOS DE CITAS AUTOMÁTICOS ---
setInterval(() => {
  const now = new Date();
  db.all("SELECT a.*, p.name AS patientName, p.phone AS patientPhone FROM appointments a JOIN patients p ON a.patientId = p.id WHERE a.status NOT IN ('Cancelada', 'Finalizada')", [], (err, rows) => {
    if (err || !rows) return;
    
    rows.forEach(apt => {
      const aptDateTime = new Date(`${apt.date}T${apt.time}:00`);
      const diffMs = aptDateTime - now;
      const diffHours = diffMs / (1000 * 60 * 60);
      
      // Recordatorio de 24 horas (entre 23 y 25 horas)
      if (diffHours > 23 && diffHours < 25 && apt.reminder24hSent === 0) {
        db.run("UPDATE appointments SET reminder24hSent = 1 WHERE id = ?", [apt.id]);
        console.log(`[RECORDATORIO AUTOMÁTICO - 24 HORAS] Enviado WhatsApp a ${apt.patientName} (${apt.patientPhone}) para cita el ${apt.date} a las ${apt.time}`);
        
        const notifId = "n" + Math.random().toString(36).slice(2, 10);
        db.run("INSERT INTO notifications VALUES (?, ?, ?, ?, ?, ?)", [
          notifId,
          apt.patientId,
          `Recordatorio de Cita: Tienes una cita mañana ${apt.date} a las ${apt.time} hrs. ¡Te esperamos! 🦷`,
          'reminder',
          'pending',
          new Date().toISOString()
        ]);
      }
      
      // Recordatorio de 5 horas (entre 4 y 6 horas)
      if (diffHours > 4 && diffHours < 6 && apt.reminder5hSent === 0) {
        db.run("UPDATE appointments SET reminder5hSent = 1 WHERE id = ?", [apt.id]);
        console.log(`[RECORDATORIO AUTOMÁTICO - 5 HORAS] Enviado WhatsApp a ${apt.patientName} (${apt.patientPhone}) para cita hoy a las ${apt.time}`);
        
        const notifId = "n" + Math.random().toString(36).slice(2, 10);
        db.run("INSERT INTO notifications VALUES (?, ?, ?, ?, ?, ?)", [
          notifId,
          apt.patientId,
          `Recordatorio de Cita: Tu cita es hoy a las ${apt.time} hrs (en 5 horas). ¡Te esperamos! 🦷`,
          'reminder',
          'pending',
          new Date().toISOString()
        ]);
      }
    });
  });
}, 30000);

const PORT = 3001;
app.listen(PORT, () => {
  console.log(`Servidor backend corriendo en http://localhost:${PORT}`);
});
