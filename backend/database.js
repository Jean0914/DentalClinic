const sqlite3 = require('sqlite3').verbose();
const path = require('path');
const bcrypt = require('bcrypt');

const dbPath = path.resolve(__dirname, 'database.sqlite');
const db = new sqlite3.Database(dbPath, (err) => {
  if (err) {
    console.error('Error al conectar a la base de datos', err.message);
  } else {
    console.log('Conectado a la base de datos SQLite');
    initializeDb();
  }
});

function initializeDb() {
  db.serialize(() => {
    // Tabla Users
    db.run(`CREATE TABLE IF NOT EXISTS users (
      id TEXT PRIMARY KEY,
      email TEXT UNIQUE,
      password TEXT,
      role TEXT,
      name TEXT,
      specialty TEXT,
      patientId TEXT
    )`);

    // Tabla Patients
    db.run(`CREATE TABLE IF NOT EXISTS patients (
      id TEXT PRIMARY KEY,
      name TEXT,
      age INTEGER,
      phone TEXT,
      email TEXT,
      address TEXT,
      sex TEXT,
      bloodType TEXT,
      allergies TEXT,
      diseases TEXT,
      createdAt TEXT,
      userId TEXT,
      odontogram TEXT
    )`);

    // Tabla Treatments
    db.run(`CREATE TABLE IF NOT EXISTS treatments (
      id TEXT PRIMARY KEY,
      name TEXT,
      price REAL,
      duration INTEGER,
      description TEXT,
      category TEXT
    )`);

    // Tabla Appointments
    db.run(`CREATE TABLE IF NOT EXISTS appointments (
      id TEXT PRIMARY KEY,
      patientId TEXT,
      treatmentId TEXT,
      date TEXT,
      time TEXT,
      status TEXT,
      notes TEXT,
      dentist TEXT,
      reminder24hSent INTEGER DEFAULT 0,
      reminder5hSent INTEGER DEFAULT 0
    )`);

    // Tabla Clinical Records
    db.run(`CREATE TABLE IF NOT EXISTS clinical_records (
      id TEXT PRIMARY KEY,
      patientId TEXT,
      date TEXT,
      treatment TEXT,
      diagnosis TEXT,
      observations TEXT,
      prescription TEXT,
      dentist TEXT
    )`);

    // Tabla Payments
    db.run(`CREATE TABLE IF NOT EXISTS payments (
      id TEXT PRIMARY KEY,
      patientId TEXT,
      appointmentId TEXT,
      amount REAL,
      method TEXT,
      date TEXT,
      treatmentName TEXT,
      status TEXT
    )`);

    // Tabla Images
    db.run(`CREATE TABLE IF NOT EXISTS images (
      id TEXT PRIMARY KEY,
      patientId TEXT,
      date TEXT,
      type TEXT,
      description TEXT,
      dataUrl TEXT
    )`);

    // Tabla Notifications
    db.run(`CREATE TABLE IF NOT EXISTS notifications (
      id TEXT PRIMARY KEY,
      patientId TEXT,
      message TEXT,
      type TEXT,
      status TEXT,
      createdAt TEXT
    )`);

    // Seed Data Check
    db.get("SELECT COUNT(*) AS count FROM users", (err, row) => {
      if (row.count === 0) seedData();
    });
  });
}

function seedData() {
  console.log("Sembrando datos iniciales...");
  const seedTreatments = [
    { id: "t1", name: "Consulta General", price: 500, duration: 30, description: "Revisión y diagnóstico general", category: "Preventivo" },
    { id: "t2", name: "Limpieza Dental", price: 800, duration: 45, description: "Profilaxis dental completa", category: "Preventivo" },
    { id: "t3", name: "Extracción Simple", price: 1200, duration: 45, description: "Extracción de pieza dental simple", category: "Cirugía" },
    { id: "t4", name: "Extracción Molar", price: 2500, duration: 90, description: "Extracción de molar o cordal", category: "Cirugía" },
    { id: "t5", name: "Resina/Empaste", price: 900, duration: 60, description: "Restauración con resina compuesta", category: "Restaurativo" },
    { id: "t6", name: "Endodoncia", price: 4500, duration: 120, description: "Tratamiento de conducto radicular", category: "Restaurativo" },
    { id: "t7", name: "Corona Porcelana", price: 7000, duration: 90, description: "Corona de porcelana o zirconio", category: "Prostodoncia" },
    { id: "t8", name: "Blanqueamiento", price: 3500, duration: 90, description: "Blanqueamiento dental profesional", category: "Estético" },
    { id: "t9", name: "Ortodoncia Inicial", price: 15000, duration: 60, description: "Colocación de aparato fijo", category: "Ortodoncia" },
    { id: "t10", name: "Implante Dental", price: 18000, duration: 120, description: "Implante dental titanio + corona", category: "Implantología" }
  ];

  const stmt = db.prepare("INSERT INTO treatments VALUES (?, ?, ?, ?, ?, ?)");
  seedTreatments.forEach(t => stmt.run(t.id, t.name, t.price, t.duration, t.description, t.category));
  stmt.finalize();

  const seedPatients = [
    { id: "p1", name: "María García López", age: 34, phone: "981-234-5678", email: "maria.garcia@email.com", address: "Av. Reforma 123, Campeche", sex: "F", bloodType: "O+", allergies: "Penicilina", diseases: "Hipertensión", createdAt: "2024-01-15", userId: "p1" },
    { id: "p2", name: "Carlos Hernández Ruiz", age: 45, phone: "981-876-5432", email: "carlos.h@email.com", address: "Calle 59 #234, Campeche", sex: "M", bloodType: "A+", allergies: "Ninguna", diseases: "Diabetes Tipo 2", createdAt: "2024-02-20", userId: "p2" },
    { id: "p3", name: "Ana Martínez Soto", age: 28, phone: "981-456-7890", email: "ana.martinez@email.com", address: "Col. Roma 45, Campeche", sex: "F", bloodType: "B-", allergies: "Ibuprofeno", diseases: "Ninguna", createdAt: "2024-03-10", userId: "p3" },
  ];

  const stmt2 = db.prepare("INSERT INTO patients VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)");
  seedPatients.forEach(p => stmt2.run(p.id, p.name, p.age, p.phone, p.email, p.address, p.sex, p.bloodType, p.allergies, p.diseases, p.createdAt, p.userId, null));
  stmt2.finalize();

  const adminPass = bcrypt.hashSync("1234", 10);
  const patPass = bcrypt.hashSync("1234", 10);
  
  db.run("INSERT INTO users VALUES (?, ?, ?, ?, ?, ?, ?)", ["admin1", "dentista@clinica.mx", adminPass, "admin", "Dr. González", "Odontología General", null]);
  db.run("INSERT INTO users VALUES (?, ?, ?, ?, ?, ?, ?)", ["p1", "maria.garcia@email.com", patPass, "patient", "María García López", null, "p1"]);
  db.run("INSERT INTO users VALUES (?, ?, ?, ?, ?, ?, ?)", ["p2", "carlos.h@email.com", patPass, "patient", "Carlos Hernández Ruiz", null, "p2"]);

  console.log("Datos sembrados correctamente.");
}

module.exports = db;
