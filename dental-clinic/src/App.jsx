import { useState, useEffect, useRef, useCallback } from "react";
import * as api from './services/api';
import Odontograma from './components/Odontograma';
import { jsPDF } from 'jspdf';

// ─── Palette & Theme ───────────────────────────────────────────────────────────
const COLORS = {
  primary: "#0EA5E9",
  primaryDark: "#0284C7",
  primaryLight: "#E0F2FE",
  secondary: "#6366F1",
  success: "#10B981",
  warning: "#F59E0B",
  danger: "#EF4444",
  bg: "#F0F9FF",
  surface: "#FFFFFF",
  surfaceAlt: "#F8FAFC",
  border: "#E2E8F0",
  text: "#0F172A",
  textMuted: "#64748B",
  textLight: "#94A3B8",
  sidebar: "#0C4A6E",
  sidebarActive: "#0EA5E9",
  sidebarText: "#BAE6FD",
};

// ─── Seed Data ─────────────────────────────────────────────────────────────────
const SEED_TREATMENTS = [
  { id: "t1", name: "Consulta General", price: 500, duration: 30, description: "Revisión y diagnóstico general", category: "Preventivo" },
  { id: "t2", name: "Limpieza Dental", price: 800, duration: 45, description: "Profilaxis dental completa", category: "Preventivo" },
  { id: "t3", name: "Extracción Simple", price: 1200, duration: 45, description: "Extracción de pieza dental simple", category: "Cirugía" },
  { id: "t4", name: "Extracción Molar", price: 2500, duration: 90, description: "Extracción de molar o cordal", category: "Cirugía" },
  { id: "t5", name: "Resina/Empaste", price: 900, duration: 60, description: "Restauración con resina compuesta", category: "Restaurativo" },
  { id: "t6", name: "Endodoncia", price: 4500, duration: 120, description: "Tratamiento de conducto radicular", category: "Restaurativo" },
  { id: "t7", name: "Corona Porcelana", price: 7000, duration: 90, description: "Corona de porcelana o zirconio", category: "Prostodoncia" },
  { id: "t8", name: "Blanqueamiento", price: 3500, duration: 90, description: "Blanqueamiento dental profesional", category: "Estético" },
  { id: "t9", name: "Ortodoncia Inicial", price: 15000, duration: 60, description: "Colocación de aparato fijo", category: "Ortodoncia" },
  { id: "t10", name: "Implante Dental", price: 18000, duration: 120, description: "Implante dental titanio + corona", category: "Implantología" },
];

const SEED_PATIENTS = [
  {
    id: "p1", name: "María García López", age: 34, phone: "981-234-5678", email: "maria.garcia@email.com",
    address: "Av. Reforma 123, Campeche", sex: "F", bloodType: "O+", allergies: "Penicilina", diseases: "Hipertensión",
    createdAt: "2024-01-15", userId: "p1"
  },
  {
    id: "p2", name: "Carlos Hernández Ruiz", age: 45, phone: "981-876-5432", email: "carlos.h@email.com",
    address: "Calle 59 #234, Campeche", sex: "M", bloodType: "A+", allergies: "Ninguna", diseases: "Diabetes Tipo 2",
    createdAt: "2024-02-20", userId: "p2"
  },
  {
    id: "p3", name: "Ana Martínez Soto", age: 28, phone: "981-456-7890", email: "ana.martinez@email.com",
    address: "Col. Roma 45, Campeche", sex: "F", bloodType: "B-", allergies: "Ibuprofeno", diseases: "Ninguna",
    createdAt: "2024-03-10", userId: "p3"
  },
  {
    id: "p4", name: "Luis Rodríguez Torres", age: 52, phone: "981-321-6547", email: "luis.rt@email.com",
    address: "Fraccionamiento Las Flores, Campeche", sex: "M", bloodType: "AB+", allergies: "Látex", diseases: "Ninguna",
    createdAt: "2024-04-05", userId: "p4"
  },
];

const today = new Date().toISOString().split("T")[0];
const SEED_APPOINTMENTS = [
  { id: "a1", patientId: "p1", treatmentId: "t2", date: today, time: "09:00", status: "Confirmada", notes: "Limpieza semestral", dentist: "Dr. González" },
  { id: "a2", patientId: "p2", treatmentId: "t1", date: today, time: "10:30", status: "En proceso", notes: "Revisión de rutina", dentist: "Dr. González" },
  { id: "a3", patientId: "p3", treatmentId: "t5", date: today, time: "12:00", status: "Pendiente", notes: "Restauración molar", dentist: "Dra. López" },
  { id: "a4", patientId: "p4", treatmentId: "t8", date: today, time: "15:00", status: "Pendiente", notes: "Blanqueamiento inicial", dentist: "Dra. López" },
  { id: "a5", patientId: "p1", treatmentId: "t6", date: "2025-05-20", time: "11:00", status: "Pendiente", notes: "Endodoncia molar #26", dentist: "Dr. González" },
  { id: "a6", patientId: "p2", treatmentId: "t7", date: "2025-05-22", time: "14:00", status: "Confirmada", notes: "Segunda corona", dentist: "Dr. González" },
];

const SEED_CLINICAL_RECORDS = [
  {
    id: "cr1", patientId: "p1", date: "2024-06-15", treatment: "Limpieza Dental", diagnosis: "Gingivitis leve",
    observations: "Paciente con acumulación de sarro en cuadrante inferior. Se realizó profilaxis completa.",
    prescription: "Colutorio con Clorhexidina 0.12% cada 12 hrs por 7 días.", dentist: "Dr. Lorenzo"
  },
  {
    id: "cr2", patientId: "p2", date: "2024-08-20", treatment: "Extracción Simple", diagnosis: "Caries profunda en pieza 46",
    observations: "Pieza con destrucción coronal mayor al 80%. Se realiza extracción bajo anestesia local.",
    prescription: "Amoxicilina 500mg cada 8 hrs por 5 días. Ibuprofeno 400mg cada 6 hrs.", dentist: "Dr. Lorenzo"
  },
  {
    id: "cr3", patientId: "p3", date: "2025-01-10", treatment: "Resina/Empaste", diagnosis: "Caries interproximal piezas 14 y 15",
    observations: "Restauración con resina en clases I y II. Ajuste de oclusión realizado.",
    prescription: "Ninguna.", dentist: "Dra. Sánchez"
  },
];

const SEED_PAYMENTS = [
  { id: "pay1", patientId: "p1", appointmentId: "a1", amount: 800, method: "Efectivo", date: today, treatmentName: "Limpieza Dental", status: "Pagado" },
  { id: "pay2", patientId: "p2", appointmentId: "a2", amount: 500, method: "Tarjeta", date: today, treatmentName: "Consulta General", status: "Pagado" },
  { id: "pay3", patientId: "p1", appointmentId: "cr1", amount: 800, method: "Efectivo", date: "2024-06-15", treatmentName: "Limpieza Dental", status: "Pagado" },
  { id: "pay4", patientId: "p2", appointmentId: "cr2", amount: 1200, method: "Transferencia", date: "2024-08-20", treatmentName: "Extracción Simple", status: "Pagado" },
];

const USERS = [
  { id: "admin1", email: "dentista@clinica.mx", password: "1234", role: "admin", name: "Dr. González", specialty: "Odontología General" },
  { id: "p1", email: "maria.garcia@email.com", password: "1234", role: "patient", name: "María García López", patientId: "p1" },
  { id: "p2", email: "carlos.h@email.com", password: "1234", role: "patient", name: "Carlos Hernández Ruiz", patientId: "p2" },
];

// ─── Storage Helpers ───────────────────────────────────────────────────────────
function useLocalStorage(key, seed) {
  const [val, setVal] = useState(() => {
    try {
      const stored = localStorage.getItem(key);
      return stored ? JSON.parse(stored) : seed;
    } catch { return seed; }
  });
  const save = useCallback((v) => {
    const next = typeof v === "function" ? v(val) : v;
    setVal(next);
    localStorage.setItem(key, JSON.stringify(next));
  }, [key, val]);
  return [val, save];
}

// ─── Utility ──────────────────────────────────────────────────────────────────
function uid() { return "id" + Math.random().toString(36).slice(2, 10); }
function fmt(n) { return "MX$" + Number(n).toLocaleString("es-MX"); }
function fmtDate(d) { if (!d) return "—"; const [y, m, day] = d.split("-"); return `${day}/${m}/${y}`; }
function statusColor(s) {
  return { "Pendiente": COLORS.warning, "Confirmada": COLORS.primary, "En proceso": COLORS.secondary, "Finalizada": COLORS.success, "Cancelada": COLORS.danger }[s] || COLORS.textMuted;
}
function statusBg(s) {
  return { "Pendiente": "#FFF7ED", "Confirmada": COLORS.primaryLight, "En proceso": "#EEF2FF", "Finalizada": "#D1FAE5", "Cancelada": "#FEE2E2" }[s] || "#F1F5F9";
}

function exportPrescriptionToPDF(record, patient) {
  const doc = new jsPDF();
  doc.setFont("helvetica", "bold");
  doc.setFontSize(22);
  doc.setTextColor(14, 165, 233); // Primary color
  doc.text("DentaCare Pro", 105, 20, { align: "center" });
  
  doc.setFont("helvetica", "normal");
  doc.setFontSize(10);
  doc.setTextColor(100, 116, 139);
  doc.text("Clínica de Especialidades Dentales", 105, 26, { align: "center" });
  doc.line(20, 32, 190, 32);
  
  doc.setFontSize(12);
  doc.setTextColor(15, 23, 42);
  doc.setFont("helvetica", "bold");
  doc.text(`Paciente: ${patient.name}`, 20, 42);
  doc.text(`Fecha: ${record.date}`, 150, 42);
  
  doc.setFont("helvetica", "normal");
  doc.text(`Edad: ${patient.age} años`, 20, 48);
  doc.text(`Dentista: ${record.dentist}`, 20, 54);
  
  doc.line(20, 60, 190, 60);
  
  doc.setFont("helvetica", "bold");
  doc.text("Tratamiento:", 20, 70);
  doc.setFont("helvetica", "normal");
  doc.text(record.treatment, 60, 70);
  
  doc.setFont("helvetica", "bold");
  doc.text("Diagnóstico:", 20, 80);
  doc.setFont("helvetica", "normal");
  doc.text(record.diagnosis, 60, 80);
  
  if (record.observations) {
    doc.setFont("helvetica", "bold");
    doc.text("Observaciones:", 20, 90);
    doc.setFont("helvetica", "normal");
    doc.text(record.observations, 60, 90);
  }
  
  if (record.prescription) {
    doc.line(20, 105, 190, 105);
    doc.setFont("helvetica", "bold");
    doc.setFontSize(14);
    doc.setTextColor(16, 185, 129); // Success color
    doc.text("Receta Médica / Prescripción", 20, 115);
    
    doc.setFont("helvetica", "normal");
    doc.setFontSize(12);
    doc.setTextColor(15, 23, 42);
    const splitPrescription = doc.splitTextToSize(record.prescription, 170);
    doc.text(splitPrescription, 20, 125);
  }
  
  doc.line(20, 260, 190, 260);
  doc.setFontSize(10);
  doc.setTextColor(148, 163, 184);
  doc.text("Este documento es una receta digital emitida por DentaCare Pro.", 105, 270, { align: "center" });
  
  doc.save(`Receta_${patient.name.replace(/\s+/g, '_')}_${record.date}.pdf`);
}

// ─── Sub-components ────────────────────────────────────────────────────────────
function Badge({ label, color, bg }) {
  return (
    <span style={{ background: bg || statusBg(label), color: color || statusColor(label), padding: "2px 10px", borderRadius: 12, fontSize: 12, fontWeight: 600, whiteSpace: "nowrap" }}>
      {label}
    </span>
  );
}

function Modal({ title, onClose, children, wide }) {
  return (
    <div onClick={onClose} style={{ position: "fixed", inset: 0, background: "rgba(0,0,0,0.45)", zIndex: 1000, display: "flex", alignItems: "center", justifyContent: "center", padding: 16 }}>
      <div onClick={e => e.stopPropagation()} style={{ background: "#fff", borderRadius: 16, width: "100%", maxWidth: wide ? 720 : 520, maxHeight: "90vh", overflowY: "auto", boxShadow: "0 20px 60px rgba(0,0,0,0.2)" }}>
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", padding: "20px 24px", borderBottom: `1px solid ${COLORS.border}` }}>
          <h3 style={{ margin: 0, fontSize: 18, fontWeight: 700, color: COLORS.text }}>{title}</h3>
          <button onClick={onClose} style={{ border: "none", background: "none", fontSize: 20, cursor: "pointer", color: COLORS.textMuted, lineHeight: 1 }}>✕</button>
        </div>
        <div style={{ padding: 24 }}>{children}</div>
      </div>
    </div>
  );
}

function Input({ label, ...props }) {
  return (
    <div style={{ marginBottom: 16 }}>
      {label && <label style={{ display: "block", fontSize: 13, fontWeight: 600, color: COLORS.textMuted, marginBottom: 6 }}>{label}</label>}
      <input style={{ width: "100%", boxSizing: "border-box", padding: "10px 14px", border: `1px solid ${COLORS.border}`, borderRadius: 8, fontSize: 14, color: COLORS.text, outline: "none", background: "#fff" }} {...props} />
    </div>
  );
}

function Select({ label, options, ...props }) {
  return (
    <div style={{ marginBottom: 16 }}>
      {label && <label style={{ display: "block", fontSize: 13, fontWeight: 600, color: COLORS.textMuted, marginBottom: 6 }}>{label}</label>}
      <select style={{ width: "100%", boxSizing: "border-box", padding: "10px 14px", border: `1px solid ${COLORS.border}`, borderRadius: 8, fontSize: 14, color: COLORS.text, background: "#fff" }} {...props}>
        {options.map(o => <option key={o.value} value={o.value}>{o.label}</option>)}
      </select>
    </div>
  );
}

function Textarea({ label, ...props }) {
  return (
    <div style={{ marginBottom: 16 }}>
      {label && <label style={{ display: "block", fontSize: 13, fontWeight: 600, color: COLORS.textMuted, marginBottom: 6 }}>{label}</label>}
      <textarea style={{ width: "100%", boxSizing: "border-box", padding: "10px 14px", border: `1px solid ${COLORS.border}`, borderRadius: 8, fontSize: 14, color: COLORS.text, minHeight: 90, resize: "vertical" }} {...props} />
    </div>
  );
}

function Btn({ children, variant = "primary", small, onClick, type = "button", disabled }) {
  const styles = {
    primary: { background: COLORS.primary, color: "#fff", border: "none" },
    secondary: { background: "transparent", color: COLORS.primary, border: `1px solid ${COLORS.primary}` },
    danger: { background: COLORS.danger, color: "#fff", border: "none" },
    success: { background: COLORS.success, color: "#fff", border: "none" },
    ghost: { background: COLORS.surfaceAlt, color: COLORS.text, border: `1px solid ${COLORS.border}` },
  };
  return (
    <button type={type} disabled={disabled} onClick={onClick} style={{ ...styles[variant], padding: small ? "6px 14px" : "10px 20px", borderRadius: 8, fontSize: small ? 13 : 14, fontWeight: 600, cursor: disabled ? "not-allowed" : "pointer", opacity: disabled ? 0.5 : 1, transition: "all 0.15s" }}>
      {children}
    </button>
  );
}

function StatCard({ label, value, icon, color, sub }) {
  return (
    <div style={{ background: "#fff", border: `1px solid ${COLORS.border}`, borderRadius: 14, padding: "20px 24px", display: "flex", alignItems: "center", gap: 16 }}>
      <div style={{ width: 52, height: 52, borderRadius: 12, background: color + "20", display: "flex", alignItems: "center", justifyContent: "center", fontSize: 24, flexShrink: 0 }}>{icon}</div>
      <div>
        <div style={{ fontSize: 13, color: COLORS.textMuted, fontWeight: 500 }}>{label}</div>
        <div style={{ fontSize: 28, fontWeight: 800, color: COLORS.text, lineHeight: 1.2 }}>{value}</div>
        {sub && <div style={{ fontSize: 12, color: COLORS.textLight, marginTop: 2 }}>{sub}</div>}
      </div>
    </div>
  );
}

function SectionHeader({ title, action }) {
  return (
    <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 20 }}>
      <h2 style={{ margin: 0, fontSize: 22, fontWeight: 800, color: COLORS.text }}>{title}</h2>
      {action}
    </div>
  );
}


// ─── LOGIN ─────────────────────────────────────────────────────────────────────
function LoginScreen({ onLogin }) {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [tab, setTab] = useState("login"); // login | register
  const [reg, setReg] = useState({ name: "", email: "", password: "", confirm: "", phone: "", treatmentId: "" });
  const [regError, setRegError] = useState("");
  const [treatmentsList, setTreatmentsList] = useState([]);

  useEffect(() => {
    async function loadPublic() {
      try {
        const list = await api.getPublicTreatments();
        setTreatmentsList(list);
        if (list.length > 0) {
          setReg(prev => ({ ...prev, treatmentId: list[0].id }));
        }
      } catch (err) {
        console.error("Error loading treatments:", err);
      }
    }
    loadPublic();
  }, []);

  async function handleLogin(e) {
    e.preventDefault();
    try {
      const u = await api.login(email, password);
      onLogin(u);
    } catch (err) {
      setError(err.message || "Correo o contraseña incorrectos.");
    }
  }

  async function handleRegister(e) {
    e.preventDefault();
    if (!reg.name || !reg.email || !reg.password || !reg.phone) return setRegError("Completa todos los campos obligatorios.");
    if (reg.password !== reg.confirm) return setRegError("Las contraseñas no coinciden.");
    try {
      const u = await api.register(reg.name, reg.email, reg.password, reg.phone, reg.treatmentId);
      onLogin(u);
    } catch (err) {
      setRegError(err.message || "Este correo ya está registrado o teléfono inválido.");
    }
  }

  return (
    <div style={{ minHeight: "100vh", background: `linear-gradient(135deg, ${COLORS.sidebar} 0%, ${COLORS.primaryDark} 60%, ${COLORS.primary} 100%)`, display: "flex", alignItems: "center", justifyContent: "center", padding: 16 }}>
      <div style={{ background: "#fff", borderRadius: 20, width: "100%", maxWidth: 460, boxShadow: "0 30px 80px rgba(0,0,0,0.25)", overflow: "hidden" }}>
        <div style={{ background: `linear-gradient(135deg, ${COLORS.sidebar}, ${COLORS.primaryDark})`, padding: "32px 32px 24px", textAlign: "center" }}>
          <div style={{ fontSize: 48 }}>🦷</div>
          <h1 style={{ margin: "12px 0 4px", color: "#fff", fontSize: 22, fontWeight: 800 }}>DentaCare Pro</h1>
          <p style={{ color: COLORS.sidebarText, fontSize: 14, margin: 0 }}>Sistema de Gestión Dental & Registro Online</p>
        </div>
        <div style={{ display: "flex", borderBottom: `1px solid ${COLORS.border}` }}>
          {["login", "register"].map(t => (
            <button key={t} onClick={() => setTab(t)} style={{ flex: 1, padding: "14px", border: "none", background: tab === t ? "#fff" : COLORS.surfaceAlt, color: tab === t ? COLORS.primary : COLORS.textMuted, fontWeight: tab === t ? 700 : 500, fontSize: 14, cursor: "pointer", borderBottom: tab === t ? `3px solid ${COLORS.primary}` : "3px solid transparent" }}>
              {t === "login" ? "Iniciar Sesión" : "Registrarse y Reservar Cita"}
            </button>
          ))}
        </div>
        <div style={{ padding: 32 }}>
          {tab === "login" ? (
            <form onSubmit={handleLogin}>
              <Input label="Correo electrónico" type="email" value={email} onChange={e => setEmail(e.target.value)} placeholder="tu@correo.com" required />
              <Input label="Contraseña" type="password" value={password} onChange={e => setPassword(e.target.value)} placeholder="••••••••" required />
              {error && <p style={{ color: COLORS.danger, fontSize: 13, margin: "0 0 12px" }}>⚠ {error}</p>}
              <Btn type="submit">Ingresar al Sistema</Btn>
              <div style={{ marginTop: 20, padding: 14, background: COLORS.primaryLight, borderRadius: 10, fontSize: 12, color: COLORS.primaryDark }}>
                <strong>Demo:</strong><br />
                🩺 Dentista: dentista@clinica.mx / 1234<br />
                👤 Paciente: maria.garcia@email.com / 1234
              </div>
            </form>
          ) : (
            <form onSubmit={handleRegister}>
              <Input label="Nombre completo *" value={reg.name} onChange={e => setReg({ ...reg, name: e.target.value })} placeholder="Tu nombre y apellido" required />
              <Input label="Número de Teléfono *" type="tel" value={reg.phone} onChange={e => setReg({ ...reg, phone: e.target.value })} placeholder="Ej: 9811234567 (para WhatsApp)" required />
              <Input label="Correo electrónico *" type="email" value={reg.email} onChange={e => setReg({ ...reg, email: e.target.value })} placeholder="tu@correo.com" required />
              <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "0 12px" }}>
                <Input label="Contraseña *" type="password" value={reg.password} onChange={e => setReg({ ...reg, password: e.target.value })} placeholder="••••••••" required />
                <Input label="Confirmar contraseña *" type="password" value={reg.confirm} onChange={e => setReg({ ...reg, confirm: e.target.value })} placeholder="••••••••" required />
              </div>
              <Select label="Motivo de tu cita / Tratamiento *" value={reg.treatmentId} onChange={e => setReg({ ...reg, treatmentId: e.target.value })} options={treatmentsList.map(t => ({ value: t.id, label: `${t.name} (${fmt(t.price)})` }))} />
              {regError && <p style={{ color: COLORS.danger, fontSize: 13, margin: "0 0 12px" }}>⚠ {regError}</p>}
              <Btn type="submit">Registrarse y Solicitar Cita 🦷</Btn>
            </form>
          )}
        </div>
      </div>
    </div>
  );
}

// ─── SIDEBAR ───────────────────────────────────────────────────────────────────
const ADMIN_MENU = [
  { key: "dashboard", icon: "🏠", label: "Dashboard" },
  { key: "patients", icon: "👥", label: "Pacientes" },
  { key: "appointments", icon: "📅", label: "Citas" },
  { key: "clinical", icon: "📋", label: "Historial Clínico" },
  { key: "imaging", icon: "🔬", label: "Imagenología" },
  { key: "finance", icon: "💰", label: "Control Financiero" },
  { key: "treatments", icon: "🦷", label: "Tratamientos" },
];
const PATIENT_MENU = [
  { key: "my-dashboard", icon: "🏠", label: "Mi Panel" },
  { key: "my-appointments", icon: "📅", label: "Mis Citas" },
  { key: "my-clinical", icon: "📋", label: "Mi Historial" },
  { key: "my-profile", icon: "👤", label: "Mi Perfil" },
];

function Sidebar({ user, active, onNav, onLogout }) {
  const menu = user.role === "admin" ? ADMIN_MENU : PATIENT_MENU;
  return (
    <div style={{ width: 240, background: COLORS.sidebar, minHeight: "100vh", display: "flex", flexDirection: "column", flexShrink: 0 }}>
      <div style={{ padding: "28px 20px 20px", borderBottom: "1px solid rgba(255,255,255,0.1)" }}>
        <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
          <span style={{ fontSize: 28 }}>🦷</span>
          <div>
            <div style={{ color: "#fff", fontWeight: 800, fontSize: 15 }}>DentaCare Pro</div>
            <div style={{ color: COLORS.sidebarText, fontSize: 11 }}>{user.role === "admin" ? "Panel Administrativo" : "Portal Paciente"}</div>
          </div>
        </div>
      </div>
      <div style={{ padding: "16px 12px 0", flex: 1 }}>
        {menu.map(item => (
          <button key={item.key} onClick={() => onNav(item.key)}
            style={{ width: "100%", display: "flex", alignItems: "center", gap: 12, padding: "11px 12px", borderRadius: 10, border: "none", background: active === item.key ? COLORS.primary : "transparent", color: active === item.key ? "#fff" : COLORS.sidebarText, fontSize: 14, fontWeight: active === item.key ? 600 : 400, cursor: "pointer", marginBottom: 4, textAlign: "left", transition: "all 0.15s" }}>
            <span style={{ fontSize: 18, width: 24, textAlign: "center" }}>{item.icon}</span>
            {item.label}
          </button>
        ))}
      </div>
      <div style={{ padding: 16, borderTop: "1px solid rgba(255,255,255,0.1)" }}>
        <div style={{ display: "flex", alignItems: "center", gap: 10, marginBottom: 12 }}>
          <div style={{ width: 36, height: 36, borderRadius: "50%", background: COLORS.primary, display: "flex", alignItems: "center", justifyContent: "center", color: "#fff", fontWeight: 700, fontSize: 14 }}>
            {user.name.charAt(0)}
          </div>
          <div>
            <div style={{ color: "#fff", fontSize: 13, fontWeight: 600 }}>{user.name}</div>
            <div style={{ color: COLORS.textLight, fontSize: 11 }}>{user.role === "admin" ? "Administrador" : "Paciente"}</div>
          </div>
        </div>
        <button onClick={onLogout} style={{ width: "100%", padding: "8px", background: "rgba(255,255,255,0.1)", border: "none", borderRadius: 8, color: COLORS.sidebarText, cursor: "pointer", fontSize: 13 }}>
          🚪 Cerrar Sesión
        </button>
      </div>
    </div>
  );
}

// ─── DASHBOARD (ADMIN) ─────────────────────────────────────────────────────────
function Dashboard({ patients, appointments, payments, treatments, onNav, setAppointments, setPayments }) {
  const todayApts = appointments.filter(a => a.date === today);
  const todayRevenue = payments.filter(p => p.date === today).reduce((s, p) => s + p.amount, 0);
  const waiting = todayApts.filter(a => a.status === "Pendiente" || a.status === "Confirmada");
  const inProcess = todayApts.filter(a => a.status === "En proceso");

  const qWaiting = todayApts.filter(a => a.status === "Pendiente" || a.status === "Confirmada").sort((a,b) => a.time.localeCompare(b.time));
  const qActive = todayApts.filter(a => a.status === "En proceso").sort((a,b) => a.time.localeCompare(b.time));
  const qFinished = todayApts.filter(a => a.status === "Finalizada").sort((a,b) => a.time.localeCompare(b.time));

  async function callPatient(apt) {
    const p = patients.find(x => x.id === apt.patientId);
    if (!p) return;
    try {
      await api.createNotification({
        patientId: apt.patientId,
        message: `El Dr. González está listo para tu consulta de ${treatments.find(t=>t.id === apt.treatmentId)?.name || 'Tratamiento'}. ¡Por favor ingresa al consultorio!`,
        type: 'call',
        status: 'pending'
      });
      alert("¡Llamada In-App enviada con éxito! Cambiando estado a En Proceso...");

      // Update state to "En proceso"
      setAppointments(prev => prev.map(a => a.id === apt.id ? { ...a, status: "En proceso" } : a));

      // WhatsApp Click-to-Chat
      const cleanPhone = p.phone.replace(/[^0-9]/g, "");
      const fullPhone = cleanPhone.length === 10 ? `52${cleanPhone}` : cleanPhone;
      const text = encodeURIComponent(`Hola ${p.name}, puede pasar a su consulta. 🦷`);
      window.open(`https://wa.me/${fullPhone}?text=${text}`, '_blank');
    } catch (err) {
      console.error(err);
      alert("Error al llamar al paciente.");
    }
  }

  function startConsult(apt) {
    setAppointments(prev => prev.map(a => a.id === apt.id ? { ...a, status: "En proceso" } : a));
  }

  function finalizeAndPay(apt) {
    const treatment = treatments.find(t => t.id === apt.treatmentId);
    if (!treatment) return;
    const pay = { id: uid(), patientId: apt.patientId, appointmentId: apt.id, amount: treatment.price, method: "Efectivo", date: today, treatmentName: treatment.name, status: "Pagado" };
    setPayments(prev => [...prev, pay]);
    setAppointments(prev => prev.map(a => a.id === apt.id ? { ...a, status: "Finalizada" } : a));
    alert("¡Consulta finalizada con éxito y pago registrado!");
  }

  const chartRef = useRef(null);
  useEffect(() => {
    if (!chartRef.current) return;
    const months = ["Ene", "Feb", "Mar", "Abr", "May", "Jun"];
    const revenue = [18500, 22000, 19800, 25000, 23400, todayRevenue + 14200];
    const ctx = chartRef.current.getContext("2d");
    chartRef.current._chartInstance?.destroy?.();
    const Chart = window.Chart;
    if (!Chart) return;
    chartRef.current._chartInstance = new Chart(ctx, {
      type: "bar",
      data: {
        labels: months,
        datasets: [{
          label: "Ingresos MX$",
          data: revenue,
          backgroundColor: COLORS.primary + "CC",
          borderRadius: 8,
        }]
      },
      options: {
        responsive: true, maintainAspectRatio: false,
        plugins: { legend: { display: false } },
        scales: { y: { beginAtZero: true, grid: { color: "#F1F5F9" }, ticks: { callback: v => "$" + (v / 1000).toFixed(0) + "k" } }, x: { grid: { display: false } } }
      }
    });
  }, [todayRevenue]);

  const aptsByStatus = ["Pendiente", "Confirmada", "En proceso", "Finalizada", "Cancelada"].map(s => ({ s, count: appointments.filter(a => a.status === s).length }));

  return (
    <div>
      <SectionHeader title="Dashboard" action={<span style={{ color: COLORS.textMuted, fontSize: 14 }}>{fmtDate(today)}</span>} />
      
      {/* KPI Cards */}
      <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(180px, 1fr))", gap: 16, marginBottom: 28 }}>
        <StatCard label="Citas de Hoy" value={todayApts.length} icon="📅" color={COLORS.primary} sub={`${inProcess.length} en proceso`} />
        <StatCard label="En Espera" value={waiting.length} icon="⏳" color={COLORS.warning} sub="pacientes hoy" />
        <StatCard label="Total Pacientes" value={patients.length} icon="👥" color={COLORS.secondary} />
        <StatCard label="Ingresos Hoy" value={fmt(todayRevenue)} icon="💰" color={COLORS.success} />
      </div>

      {/* Patient Flow Real-Time Queue Section */}
      <div style={{ background: "#fff", border: `1px solid ${COLORS.border}`, borderRadius: 14, padding: 24, marginBottom: 28 }}>
        <h3 style={{ margin: "0 0 4px", fontSize: 17, fontWeight: 800, color: COLORS.text }}>🌊 Flujo de Pacientes en Tiempo Real</h3>
        <p style={{ margin: "0 0 20px", fontSize: 13, color: COLORS.textMuted }}>Gestiona la cola de espera de hoy de forma ágil y avisa a los pacientes con un solo clic.</p>
        
        <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr 1fr", gap: 20 }}>
          {/* Waiting Lane */}
          <div style={{ background: COLORS.bg, borderRadius: 12, padding: 16, border: `1px solid ${COLORS.border}` }}>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 12 }}>
              <span style={{ fontWeight: 700, fontSize: 14, color: COLORS.text }}>⏳ En Espera ({qWaiting.length})</span>
            </div>
            {qWaiting.length === 0 ? <p style={{ fontSize: 13, color: COLORS.textLight, textAlign: "center", padding: 12 }}>Sin pacientes en espera</p> : (
              <div style={{ display: "grid", gap: 10 }}>
                {qWaiting.map(a => {
                  const p = patients.find(x => x.id === a.patientId);
                  const t = treatments.find(x => x.id === a.treatmentId);
                  return (
                    <div key={a.id} style={{ background: "#fff", border: `1px solid ${COLORS.border}`, borderRadius: 10, padding: 12, boxShadow: "0 2px 4px rgba(0,0,0,0.02)" }}>
                      <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 4 }}>
                        <strong style={{ fontSize: 13, color: COLORS.text }}>{p?.name || "—"}</strong>
                        <span style={{ fontSize: 11, background: COLORS.primaryLight, color: COLORS.primaryDark, padding: "1px 6px", borderRadius: 4, fontWeight: 700 }}>{a.time}</span>
                      </div>
                      <div style={{ fontSize: 12, color: COLORS.textMuted, marginBottom: 8 }}>{t?.name || "—"}</div>
                      <div style={{ display: "flex", gap: 6 }}>
                        <button onClick={() => callPatient(a)} style={{ flex: 1, padding: "6px 8px", background: COLORS.primary, color: "#fff", border: "none", borderRadius: 6, fontSize: 11, fontWeight: 700, cursor: "pointer" }}>🔔 Llamar</button>
                        <button onClick={() => startConsult(a)} style={{ flex: 1, padding: "6px 8px", background: COLORS.surfaceAlt, color: COLORS.text, border: `1px solid ${COLORS.border}`, borderRadius: 6, fontSize: 11, fontWeight: 700, cursor: "pointer" }}>🩺 Iniciar</button>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>

          {/* Consultation/Active Lane */}
          <div style={{ background: "#ECFDF5", borderRadius: 12, padding: 16, border: "1px solid #A7F3D0" }}>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 12 }}>
              <span style={{ fontWeight: 700, fontSize: 14, color: "#065F46" }}>🩺 En Consulta ({qActive.length})</span>
              {qActive.length > 0 && <span style={{ width: 8, height: 8, background: COLORS.success, borderRadius: "50%", display: "inline-block", animation: "pulse 1s infinite" }} />}
            </div>
            {qActive.length === 0 ? <p style={{ fontSize: 13, color: COLORS.textLight, textAlign: "center", padding: 12 }}>Sin consultas activas</p> : (
              <div style={{ display: "grid", gap: 10 }}>
                {qActive.map(a => {
                  const p = patients.find(x => x.id === a.patientId);
                  const t = treatments.find(x => x.id === a.treatmentId);
                  return (
                    <div key={a.id} style={{ background: "#fff", border: "1px solid #A7F3D0", borderRadius: 10, padding: 12, boxShadow: "0 2px 4px rgba(0,0,0,0.02)" }}>
                      <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 4 }}>
                        <strong style={{ fontSize: 13, color: COLORS.text }}>{p?.name || "—"}</strong>
                        <span style={{ fontSize: 11, background: "#D1FAE5", color: "#065F46", padding: "1px 6px", borderRadius: 4, fontWeight: 700 }}>{a.time}</span>
                      </div>
                      <div style={{ fontSize: 12, color: COLORS.textMuted, marginBottom: 8 }}>{t?.name || "—"}</div>
                      <button onClick={() => finalizeAndPay(a)} style={{ width: "100%", padding: "6px 8px", background: COLORS.success, color: "#fff", border: "none", borderRadius: 6, fontSize: 11, fontWeight: 700, cursor: "pointer" }}>✅ Finalizar Consulta</button>
                    </div>
                  );
                })}
              </div>
            )}
          </div>

          {/* Finished Lane */}
          <div style={{ background: "#EEF2FF", borderRadius: 12, padding: 16, border: "1px solid #C7D2FE" }}>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 12 }}>
              <span style={{ fontWeight: 700, fontSize: 14, color: "#3730A3" }}>✅ Atendidos ({qFinished.length})</span>
            </div>
            {qFinished.length === 0 ? <p style={{ fontSize: 13, color: COLORS.textLight, textAlign: "center", padding: 12 }}>Ningún paciente atendido aún</p> : (
              <div style={{ display: "grid", gap: 10 }}>
                {qFinished.map(a => {
                  const p = patients.find(x => x.id === a.patientId);
                  const t = treatments.find(x => x.id === a.treatmentId);
                  return (
                    <div key={a.id} style={{ background: "#fff", border: `1px solid ${COLORS.border}`, borderRadius: 10, padding: 12, opacity: 0.85 }}>
                      <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 4 }}>
                        <strong style={{ fontSize: 13, color: COLORS.text, textDecoration: "line-through" }}>{p?.name || "—"}</strong>
                        <span style={{ fontSize: 11, background: "#E0E7FF", color: "#3730A3", padding: "1px 6px", borderRadius: 4, fontWeight: 700 }}>{a.time}</span>
                      </div>
                      <div style={{ fontSize: 12, color: COLORS.textLight }}>{t?.name || "—"}</div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Analytics Chart & Status Summary */}
      <div style={{ display: "grid", gridTemplateColumns: "1fr 340px", gap: 20, marginBottom: 24 }}>
        <div style={{ background: "#fff", border: `1px solid ${COLORS.border}`, borderRadius: 14, padding: 24 }}>
          <h3 style={{ margin: "0 0 20px", fontSize: 16, fontWeight: 700, color: COLORS.text }}>Ingresos Mensuales 2025</h3>
          <div style={{ position: "relative", height: 220 }}>
            <canvas ref={chartRef} role="img" aria-label="Gráfico de ingresos mensuales" />
          </div>
        </div>

        <div style={{ background: "#fff", border: `1px solid ${COLORS.border}`, borderRadius: 14, padding: 24 }}>
          <h3 style={{ margin: "0 0 16px", fontSize: 16, fontWeight: 700, color: COLORS.text }}>Citas por Estado</h3>
          {aptsByStatus.map(({ s, count }) => (
            <div key={s} style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 12 }}>
              <Badge label={s} />
              <strong style={{ color: COLORS.text }}>{count}</strong>
            </div>
          ))}
        </div>
      </div>

      <script src="https://cdnjs.cloudflare.com/ajax/libs/Chart.js/4.4.1/chart.umd.js" async />
    </div>
  );
}

// ─── PATIENTS MODULE ───────────────────────────────────────────────────────────
function PatientsModule({ patients, setPatients, onViewClinical }) {
  const [search, setSearch] = useState("");
  const [modal, setModal] = useState(null); // null | "add" | patient-object
  const [form, setForm] = useState({});
  const [delConfirm, setDelConfirm] = useState(null);

  const filtered = patients.filter(p =>
    p.name.toLowerCase().includes(search.toLowerCase()) ||
    p.phone?.includes(search) || p.email?.toLowerCase().includes(search.toLowerCase())
  );

  function openAdd() { setForm({ sex: "M", bloodType: "O+", allergies: "Ninguna", diseases: "Ninguna" }); setModal("add"); }
  function openEdit(p) { setForm({ ...p }); setModal(p); }

  function save() {
    if (!form.name || !form.phone) return alert("Nombre y teléfono son obligatorios.");
    if (modal === "add") {
      setPatients(prev => [...prev, { ...form, id: uid(), createdAt: today }]);
    } else {
      setPatients(prev => prev.map(p => p.id === modal.id ? { ...p, ...form } : p));
    }
    setModal(null);
  }

  function del(id) {
    setPatients(prev => prev.filter(p => p.id !== id));
    setDelConfirm(null);
  }

  const sexOpts = [{ value: "M", label: "Masculino" }, { value: "F", label: "Femenino" }, { value: "O", label: "Otro" }];
  const bloodOpts = ["A+", "A-", "B+", "B-", "AB+", "AB-", "O+", "O-"].map(v => ({ value: v, label: v }));

  return (
    <div>
      <SectionHeader title="Gestión de Pacientes" action={<Btn onClick={openAdd}>+ Nuevo Paciente</Btn>} />
      <div style={{ background: "#fff", border: `1px solid ${COLORS.border}`, borderRadius: 14, padding: 24 }}>
        <div style={{ marginBottom: 16 }}>
          <Input placeholder="🔍 Buscar por nombre, teléfono o correo..." value={search} onChange={e => setSearch(e.target.value)} label="" />
        </div>
        <table style={{ width: "100%", borderCollapse: "collapse" }}>
          <thead>
            <tr>{["Paciente", "Edad/Sexo", "Teléfono", "Correo", "Sangre", "Creado", "Acciones"].map(h => (
              <th key={h} style={{ textAlign: "left", padding: "8px 12px", fontSize: 12, fontWeight: 600, color: COLORS.textMuted, borderBottom: `1px solid ${COLORS.border}`, textTransform: "uppercase" }}>{h}</th>
            ))}</tr>
          </thead>
          <tbody>
            {filtered.length === 0 && <tr><td colSpan={7} style={{ padding: 32, textAlign: "center", color: COLORS.textMuted }}>Sin resultados</td></tr>}
            {filtered.map(p => (
              <tr key={p.id} style={{ borderBottom: `1px solid ${COLORS.border}` }}>
                <td style={{ padding: "12px" }}>
                  <div style={{ fontWeight: 700, color: COLORS.text, fontSize: 14 }}>{p.name}</div>
                  <div style={{ fontSize: 12, color: COLORS.textLight }}>{p.address?.slice(0, 30) || "—"}</div>
                </td>
                <td style={{ padding: "12px", fontSize: 14 }}>{p.age} / {p.sex === "M" ? "♂" : p.sex === "F" ? "♀" : "⚧"}</td>
                <td style={{ padding: "12px", fontSize: 14 }}>{p.phone}</td>
                <td style={{ padding: "12px", fontSize: 13, color: COLORS.textMuted }}>{p.email}</td>
                <td style={{ padding: "12px" }}><Badge label={p.bloodType} bg="#FEF3C7" color="#92400E" /></td>
                <td style={{ padding: "12px", fontSize: 13, color: COLORS.textLight }}>{fmtDate(p.createdAt)}</td>
                <td style={{ padding: "12px" }}>
                  <div style={{ display: "flex", gap: 8 }}>
                    <Btn small variant="ghost" onClick={() => onViewClinical(p)}>📋 Historial</Btn>
                    <Btn small variant="secondary" onClick={() => openEdit(p)}>✏️</Btn>
                    <Btn small variant="danger" onClick={() => setDelConfirm(p)}>🗑️</Btn>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {modal && (
        <Modal title={modal === "add" ? "Nuevo Paciente" : "Editar Paciente"} onClose={() => setModal(null)} wide>
          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "0 16px" }}>
            <Input label="Nombre completo *" value={form.name || ""} onChange={e => setForm({ ...form, name: e.target.value })} />
            <Input label="Edad" type="number" value={form.age || ""} onChange={e => setForm({ ...form, age: e.target.value })} />
            <Input label="Teléfono *" value={form.phone || ""} onChange={e => setForm({ ...form, phone: e.target.value })} />
            <Input label="Correo" type="email" value={form.email || ""} onChange={e => setForm({ ...form, email: e.target.value })} />
            <Select label="Sexo" value={form.sex || "M"} onChange={e => setForm({ ...form, sex: e.target.value })} options={sexOpts} />
            <Select label="Tipo de Sangre" value={form.bloodType || "O+"} onChange={e => setForm({ ...form, bloodType: e.target.value })} options={bloodOpts} />
            <div style={{ gridColumn: "1/-1" }}>
              <Input label="Dirección" value={form.address || ""} onChange={e => setForm({ ...form, address: e.target.value })} />
            </div>
            <Input label="Alergias" value={form.allergies || ""} onChange={e => setForm({ ...form, allergies: e.target.value })} />
            <Input label="Enfermedades previas" value={form.diseases || ""} onChange={e => setForm({ ...form, diseases: e.target.value })} />
          </div>
          <div style={{ display: "flex", gap: 12, justifyContent: "flex-end", marginTop: 8 }}>
            <Btn variant="ghost" onClick={() => setModal(null)}>Cancelar</Btn>
            <Btn onClick={save}>Guardar</Btn>
          </div>
        </Modal>
      )}

      {delConfirm && (
        <Modal title="Confirmar Eliminación" onClose={() => setDelConfirm(null)}>
          <p style={{ color: COLORS.text }}>¿Eliminar al paciente <strong>{delConfirm.name}</strong>? Esta acción no se puede deshacer.</p>
          <div style={{ display: "flex", gap: 12, justifyContent: "flex-end" }}>
            <Btn variant="ghost" onClick={() => setDelConfirm(null)}>Cancelar</Btn>
            <Btn variant="danger" onClick={() => del(delConfirm.id)}>Eliminar</Btn>
          </div>
        </Modal>
      )}
    </div>
  );
}

// ─── APPOINTMENTS ──────────────────────────────────────────────────────────────
function AppointmentsModule({ appointments, setAppointments, patients, treatments, payments, setPayments }) {
  const [modal, setModal] = useState(null);
  const [form, setForm] = useState({});
  const [filterDate, setFilterDate] = useState(today);
  const [filterStatus, setFilterStatus] = useState("Todas");
  const STATUSES = ["Todas", "Pendiente", "Confirmada", "En proceso", "Finalizada", "Cancelada"];

  const filtered = appointments.filter(a => {
    if (filterDate && a.date !== filterDate) return false;
    if (filterStatus !== "Todas" && a.status !== filterStatus) return false;
    return true;
  });

  async function callPatient(apt) {
    const p = patients.find(x => x.id === apt.patientId);
    if (!p) return;
    try {
      await api.createNotification({
        patientId: apt.patientId,
        message: `El Dr. González está listo para tu consulta de ${treatments.find(t=>t.id === apt.treatmentId)?.name || 'Tratamiento'}. ¡Por favor ingresa al consultorio!`,
        type: 'call',
        status: 'pending'
      });
      alert("¡Llamada en la aplicación (In-App) enviada con éxito!");

      // Open WhatsApp Click-to-Chat Link
      const cleanPhone = p.phone.replace(/[^0-9]/g, "");
      const fullPhone = cleanPhone.length === 10 ? `52${cleanPhone}` : cleanPhone;
      const text = encodeURIComponent(`Hola ${p.name}, puede pasar a su consulta. 🦷`);
      window.open(`https://wa.me/${fullPhone}?text=${text}`, '_blank');
    } catch (err) {
      console.error(err);
      alert("Error al enviar la notificación.");
    }
  }

  function openAdd() {
    setForm({ date: today, time: "09:00", status: "Pendiente", dentist: "Dr. González" });
    setModal("add");
  }
  function openEdit(a) { setForm({ ...a }); setModal(a); }

  function save() {
    if (!form.patientId || !form.treatmentId || !form.date) return alert("Completa los campos obligatorios.");
    if (modal === "add") {
      setAppointments(prev => [...prev, { ...form, id: uid() }]);
    } else {
      setAppointments(prev => prev.map(a => a.id === modal.id ? { ...a, ...form } : a));
    }
    setModal(null);
  }

  function finalizeAndPay(apt) {
    const treatment = treatments.find(t => t.id === apt.treatmentId);
    if (!treatment) return;
    const pay = { id: uid(), patientId: apt.patientId, appointmentId: apt.id, amount: treatment.price, method: "Efectivo", date: today, treatmentName: treatment.name, status: "Pagado" };
    setPayments(prev => [...prev, pay]);
    setAppointments(prev => prev.map(a => a.id === apt.id ? { ...a, status: "Finalizada" } : a));
  }

  const patOpts = [{ value: "", label: "Seleccionar paciente..." }, ...patients.map(p => ({ value: p.id, label: p.name }))];
  const treatOpts = [{ value: "", label: "Seleccionar tratamiento..." }, ...treatments.map(t => ({ value: t.id, label: `${t.name} — ${fmt(t.price)}` }))];
  const statusOpts = ["Pendiente", "Confirmada", "En proceso", "Finalizada", "Cancelada"].map(s => ({ value: s, label: s }));

  return (
    <div>
      <SectionHeader title="Gestión de Citas" action={<Btn onClick={openAdd}>+ Nueva Cita</Btn>} />

      <div style={{ display: "flex", gap: 12, marginBottom: 16, flexWrap: "wrap" }}>
        <Input label="" type="date" value={filterDate} onChange={e => setFilterDate(e.target.value)} />
        <div>
          <label style={{ display: "block", fontSize: 13, fontWeight: 600, color: COLORS.textMuted, marginBottom: 6 }}>Estado</label>
          <div style={{ display: "flex", gap: 6, flexWrap: "wrap" }}>
            {STATUSES.map(s => (
              <button key={s} onClick={() => setFilterStatus(s)}
                style={{ padding: "8px 14px", border: `1px solid ${filterStatus === s ? COLORS.primary : COLORS.border}`, background: filterStatus === s ? COLORS.primaryLight : "#fff", color: filterStatus === s ? COLORS.primaryDark : COLORS.textMuted, borderRadius: 8, cursor: "pointer", fontSize: 13, fontWeight: filterStatus === s ? 600 : 400 }}>
                {s}
              </button>
            ))}
          </div>
        </div>
        <Btn small variant="ghost" onClick={() => setFilterDate("")}>Todas las fechas</Btn>
      </div>

      <div style={{ background: "#fff", border: `1px solid ${COLORS.border}`, borderRadius: 14, padding: 24 }}>
        <table style={{ width: "100%", borderCollapse: "collapse" }}>
          <thead>
            <tr>{["Paciente", "Tratamiento", "Fecha", "Hora", "Dentista", "Estado", "Acciones"].map(h => (
              <th key={h} style={{ textAlign: "left", padding: "8px 12px", fontSize: 12, fontWeight: 600, color: COLORS.textMuted, borderBottom: `1px solid ${COLORS.border}`, textTransform: "uppercase" }}>{h}</th>
            ))}</tr>
          </thead>
          <tbody>
            {filtered.length === 0 && <tr><td colSpan={7} style={{ padding: 32, textAlign: "center", color: COLORS.textMuted }}>Sin citas en este período</td></tr>}
            {filtered.map(a => {
              const p = patients.find(x => x.id === a.patientId);
              const t = treatments.find(x => x.id === a.treatmentId);
              return (
                <tr key={a.id} style={{ borderBottom: `1px solid ${COLORS.border}` }}>
                  <td style={{ padding: "12px", fontWeight: 600, color: COLORS.text, fontSize: 14 }}>{p?.name || "—"}</td>
                  <td style={{ padding: "12px", fontSize: 14, color: COLORS.textMuted }}>{t?.name || "—"}</td>
                  <td style={{ padding: "12px", fontSize: 14 }}>{fmtDate(a.date)}</td>
                  <td style={{ padding: "12px" }}><Badge label={a.time} bg={COLORS.primaryLight} color={COLORS.primaryDark} /></td>
                  <td style={{ padding: "12px", fontSize: 13, color: COLORS.textMuted }}>{a.dentist}</td>
                  <td style={{ padding: "12px" }}><Badge label={a.status} /></td>
                  <td style={{ padding: "12px" }}>
                    <div style={{ display: "flex", gap: 6 }}>
                      <Btn small variant="secondary" onClick={() => openEdit(a)}>✏️</Btn>
                      {(a.status === "Confirmada" || a.status === "Pendiente") && (
                        <Btn small variant="primary" onClick={() => callPatient(a)}>🔔 Llamar</Btn>
                      )}
                      {(a.status === "En proceso" || a.status === "Confirmada") && (
                        <Btn small variant="success" onClick={() => finalizeAndPay(a)}>✅ Finalizar</Btn>
                      )}
                    </div>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>

      {modal && (
        <Modal title={modal === "add" ? "Nueva Cita" : "Editar Cita"} onClose={() => setModal(null)} wide>
          <Select label="Paciente *" value={form.patientId || ""} onChange={e => setForm({ ...form, patientId: e.target.value })} options={patOpts} />
          <Select label="Tratamiento *" value={form.treatmentId || ""} onChange={e => setForm({ ...form, treatmentId: e.target.value })} options={treatOpts} />
          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "0 16px" }}>
            <Input label="Fecha *" type="date" value={form.date || ""} onChange={e => setForm({ ...form, date: e.target.value })} />
            <Input label="Hora" type="time" value={form.time || ""} onChange={e => setForm({ ...form, time: e.target.value })} />
            <Input label="Dentista" value={form.dentist || ""} onChange={e => setForm({ ...form, dentist: e.target.value })} />
            <Select label="Estado" value={form.status || "Pendiente"} onChange={e => setForm({ ...form, status: e.target.value })} options={statusOpts} />
          </div>
          <Textarea label="Notas" value={form.notes || ""} onChange={e => setForm({ ...form, notes: e.target.value })} />
          <div style={{ display: "flex", gap: 12, justifyContent: "flex-end" }}>
            <Btn variant="ghost" onClick={() => setModal(null)}>Cancelar</Btn>
            <Btn onClick={save}>Guardar</Btn>
          </div>
        </Modal>
      )}
    </div>
  );
}

// ─── CLINICAL RECORDS ──────────────────────────────────────────────────────────
function ClinicalModule({ records, setRecords, patients, selectedPatient, onSelectPatient, onUpdatePatient }) {
  const [modal, setModal] = useState(false);
  const [form, setForm] = useState({});
  const [search, setSearch] = useState("");

  const filtered = patients.filter(p => p.name.toLowerCase().includes(search.toLowerCase()));
  const activeP = selectedPatient;
  const patRecords = activeP ? records.filter(r => r.patientId === activeP.id).sort((a, b) => b.date.localeCompare(a.date)) : [];

  function openAdd() {
    if (!activeP) return alert("Selecciona un paciente primero.");
    setForm({ patientId: activeP.id, date: today, dentist: "Dr. González" });
    setModal(true);
  }
  function save() {
    if (!form.treatment || !form.diagnosis) return alert("Tratamiento y diagnóstico son obligatorios.");
    setRecords(prev => [...prev, { ...form, id: uid() }]);
    setModal(false);
  }

  return (
    <div style={{ display: "grid", gridTemplateColumns: "300px 1fr", gap: 20, minHeight: 500 }}>
      <div style={{ background: "#fff", border: `1px solid ${COLORS.border}`, borderRadius: 14, overflow: "hidden" }}>
        <div style={{ padding: 16, borderBottom: `1px solid ${COLORS.border}` }}>
          <h3 style={{ margin: "0 0 12px", fontSize: 15, fontWeight: 700, color: COLORS.text }}>Historial Clínico</h3>
          <Input placeholder="🔍 Buscar paciente..." value={search} onChange={e => setSearch(e.target.value)} label="" />
        </div>
        <div style={{ overflowY: "auto", maxHeight: 520 }}>
          {filtered.map(p => (
            <div key={p.id} onClick={() => onSelectPatient(p)}
              style={{ padding: "14px 16px", cursor: "pointer", background: activeP?.id === p.id ? COLORS.primaryLight : "transparent", borderBottom: `1px solid ${COLORS.border}`, transition: "background 0.15s" }}>
              <div style={{ fontWeight: 600, fontSize: 14, color: activeP?.id === p.id ? COLORS.primaryDark : COLORS.text }}>{p.name}</div>
              <div style={{ fontSize: 12, color: COLORS.textLight }}>{records.filter(r => r.patientId === p.id).length} registros</div>
            </div>
          ))}
        </div>
      </div>

      <div>
        {!activeP ? (
          <div style={{ background: "#fff", border: `1px solid ${COLORS.border}`, borderRadius: 14, padding: 48, textAlign: "center" }}>
            <div style={{ fontSize: 48, marginBottom: 12 }}>📋</div>
            <p style={{ color: COLORS.textMuted, fontSize: 16 }}>Selecciona un paciente para ver su historial clínico</p>
          </div>
        ) : (
          <div>
            <div style={{ background: "#fff", border: `1px solid ${COLORS.border}`, borderRadius: 14, padding: 20, marginBottom: 16 }}>
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start" }}>
                <div>
                  <h3 style={{ margin: 0, fontSize: 18, fontWeight: 800, color: COLORS.text }}>{activeP.name}</h3>
                  <p style={{ margin: "4px 0 0", color: COLORS.textMuted, fontSize: 13 }}>{activeP.age} años · {activeP.bloodType} · {activeP.phone}</p>
                  {activeP.allergies !== "Ninguna" && <Badge label={`⚠ Alergia: ${activeP.allergies}`} bg="#FFF3CD" color="#856404" />}
                  {activeP.diseases !== "Ninguna" && <span style={{ marginLeft: 8 }}><Badge label={`🏥 ${activeP.diseases}`} bg="#F3E8FF" color="#6B21A8" /></span>}
                </div>
                <Btn onClick={openAdd}>+ Nueva Entrada</Btn>
              </div>
            </div>

            <Odontograma patient={activeP} onUpdate={onUpdatePatient} />

            {patRecords.length === 0 ? (
              <div style={{ background: "#fff", border: `1px solid ${COLORS.border}`, borderRadius: 14, padding: 32, textAlign: "center", color: COLORS.textMuted }}>Sin registros clínicos aún.</div>
            ) : (
              patRecords.map(r => (
                <div key={r.id} style={{ background: "#fff", border: `1px solid ${COLORS.border}`, borderRadius: 14, padding: 20, marginBottom: 12, borderLeft: `4px solid ${COLORS.primary}` }}>
                  <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 12 }}>
                    <div>
                      <span style={{ fontWeight: 700, fontSize: 15, color: COLORS.text }}>{r.treatment}</span>
                      <span style={{ marginLeft: 10, fontSize: 12, color: COLORS.textLight }}>— {r.dentist}</span>
                    </div>
                    <div style={{ display: "flex", gap: 8, alignItems: "center" }}>
                      <Btn small variant="ghost" onClick={() => exportPrescriptionToPDF(r, activeP)}>📄 PDF Receta</Btn>
                      <Badge label={fmtDate(r.date)} bg={COLORS.primaryLight} color={COLORS.primaryDark} />
                    </div>
                  </div>
                  <div style={{ display: "grid", gap: 8 }}>
                    <div><span style={{ fontSize: 12, fontWeight: 600, color: COLORS.textMuted, textTransform: "uppercase" }}>Diagnóstico: </span><span style={{ fontSize: 14, color: COLORS.text }}>{r.diagnosis}</span></div>
                    {r.observations && <div><span style={{ fontSize: 12, fontWeight: 600, color: COLORS.textMuted, textTransform: "uppercase" }}>Observaciones: </span><span style={{ fontSize: 14, color: COLORS.text }}>{r.observations}</span></div>}
                    {r.prescription && <div style={{ background: "#F0FDF4", borderRadius: 8, padding: "10px 14px" }}><span style={{ fontSize: 12, fontWeight: 600, color: COLORS.success, textTransform: "uppercase" }}>💊 Receta: </span><span style={{ fontSize: 14, color: COLORS.text }}>{r.prescription}</span></div>}
                  </div>
                </div>
              ))
            )}
          </div>
        )}
      </div>

      {modal && (
        <Modal title="Nueva Entrada Clínica" onClose={() => setModal(false)} wide>
          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "0 16px" }}>
            <Input label="Tratamiento realizado *" value={form.treatment || ""} onChange={e => setForm({ ...form, treatment: e.target.value })} />
            <Input label="Fecha" type="date" value={form.date || ""} onChange={e => setForm({ ...form, date: e.target.value })} />
            <Input label="Dentista" value={form.dentist || ""} onChange={e => setForm({ ...form, dentist: e.target.value })} />
          </div>
          <Input label="Diagnóstico *" value={form.diagnosis || ""} onChange={e => setForm({ ...form, diagnosis: e.target.value })} />
          <Textarea label="Observaciones" value={form.observations || ""} onChange={e => setForm({ ...form, observations: e.target.value })} />
          <Textarea label="Receta médica" value={form.prescription || ""} onChange={e => setForm({ ...form, prescription: e.target.value })} />
          <div style={{ display: "flex", gap: 12, justifyContent: "flex-end" }}>
            <Btn variant="ghost" onClick={() => setModal(false)}>Cancelar</Btn>
            <Btn onClick={save}>Guardar Entrada</Btn>
          </div>
        </Modal>
      )}
    </div>
  );
}

// ─── IMAGING MODULE ────────────────────────────────────────────────────────────
function ImagingModule({ images, setImages, patients }) {
  const [selectedPat, setSelectedPat] = useState(null);
  const [search, setSearch] = useState("");
  const [modal, setModal] = useState(false);
  const [form, setForm] = useState({});
  const [viewImg, setViewImg] = useState(null);
  const fileRef = useRef();

  const filtered = patients.filter(p => p.name.toLowerCase().includes(search.toLowerCase()));
  const patImages = selectedPat ? images.filter(i => i.patientId === selectedPat.id).sort((a, b) => b.date.localeCompare(a.date)) : [];

  function handleFile(e) {
    const file = e.target.files[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = ev => setForm(prev => ({ ...prev, dataUrl: ev.target.result, fileName: file.name }));
    reader.readAsDataURL(file);
  }

  function save() {
    if (!form.dataUrl && !form.description) return alert("Adjunta una imagen o agrega descripción.");
    setImages(prev => [...prev, { ...form, id: uid(), patientId: selectedPat.id, date: today }]);
    setModal(false);
    setForm({});
  }

  return (
    <div style={{ display: "grid", gridTemplateColumns: "300px 1fr", gap: 20, minHeight: 500 }}>
      <div style={{ background: "#fff", border: `1px solid ${COLORS.border}`, borderRadius: 14, overflow: "hidden" }}>
        <div style={{ padding: 16, borderBottom: `1px solid ${COLORS.border}` }}>
          <h3 style={{ margin: "0 0 12px", fontSize: 15, fontWeight: 700 }}>Imagenología</h3>
          <Input placeholder="🔍 Buscar paciente..." value={search} onChange={e => setSearch(e.target.value)} label="" />
        </div>
        {filtered.map(p => (
          <div key={p.id} onClick={() => setSelectedPat(p)}
            style={{ padding: "14px 16px", cursor: "pointer", background: selectedPat?.id === p.id ? COLORS.primaryLight : "transparent", borderBottom: `1px solid ${COLORS.border}` }}>
            <div style={{ fontWeight: 600, fontSize: 14, color: selectedPat?.id === p.id ? COLORS.primaryDark : COLORS.text }}>{p.name}</div>
            <div style={{ fontSize: 12, color: COLORS.textLight }}>{images.filter(i => i.patientId === p.id).length} imágenes</div>
          </div>
        ))}
      </div>

      <div>
        {!selectedPat ? (
          <div style={{ background: "#fff", border: `1px solid ${COLORS.border}`, borderRadius: 14, padding: 48, textAlign: "center" }}>
            <div style={{ fontSize: 48 }}>🔬</div>
            <p style={{ color: COLORS.textMuted }}>Selecciona un paciente</p>
          </div>
        ) : (
          <div>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 16 }}>
              <h3 style={{ margin: 0, fontSize: 17, fontWeight: 700 }}>{selectedPat.name} — Imágenes</h3>
              <Btn onClick={() => { setForm({ description: "", type: "Radiografía" }); setModal(true); }}>+ Subir Imagen</Btn>
            </div>
            {patImages.length === 0 ? (
              <div style={{ background: "#fff", border: `1px solid ${COLORS.border}`, borderRadius: 14, padding: 32, textAlign: "center", color: COLORS.textMuted }}>Sin imágenes registradas</div>
            ) : (
              <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(200px, 1fr))", gap: 16 }}>
                {patImages.map(img => (
                  <div key={img.id} onClick={() => setViewImg(img)} style={{ background: "#fff", border: `1px solid ${COLORS.border}`, borderRadius: 12, overflow: "hidden", cursor: "pointer", transition: "box-shadow 0.2s" }}>
                    {img.dataUrl ? (
                      <img src={img.dataUrl} alt={img.description} style={{ width: "100%", height: 160, objectFit: "cover" }} />
                    ) : (
                      <div style={{ height: 160, background: "#F1F5F9", display: "flex", alignItems: "center", justifyContent: "center", fontSize: 48 }}>🦷</div>
                    )}
                    <div style={{ padding: "10px 12px" }}>
                      <div style={{ fontWeight: 600, fontSize: 13, color: COLORS.text }}>{img.type}</div>
                      <div style={{ fontSize: 12, color: COLORS.textMuted }}>{img.description}</div>
                      <div style={{ fontSize: 11, color: COLORS.textLight, marginTop: 4 }}>{fmtDate(img.date)}</div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}
      </div>

      {modal && (
        <Modal title="Subir Imagen Dental" onClose={() => setModal(false)}>
          <Select label="Tipo de imagen" value={form.type || "Radiografía"} onChange={e => setForm({ ...form, type: e.target.value })} options={["Radiografía", "Foto intraoral", "Foto extraoral", "Panorámica", "Cefalometría"].map(v => ({ value: v, label: v }))} />
          <Input label="Descripción" value={form.description || ""} onChange={e => setForm({ ...form, description: e.target.value })} placeholder="Ej: Radiografía periapical pieza 26" />
          <div style={{ marginBottom: 16 }}>
            <label style={{ display: "block", fontSize: 13, fontWeight: 600, color: COLORS.textMuted, marginBottom: 6 }}>Archivo de imagen</label>
            <input ref={fileRef} type="file" accept="image/*,.dcm" onChange={handleFile} style={{ fontSize: 14, color: COLORS.text }} />
          </div>
          {form.dataUrl && <img src={form.dataUrl} alt="preview" style={{ width: "100%", borderRadius: 8, marginBottom: 12, maxHeight: 200, objectFit: "cover" }} />}
          <div style={{ display: "flex", gap: 12, justifyContent: "flex-end" }}>
            <Btn variant="ghost" onClick={() => setModal(false)}>Cancelar</Btn>
            <Btn onClick={save}>Guardar</Btn>
          </div>
        </Modal>
      )}

      {viewImg && (
        <Modal title={`${viewImg.type} — ${fmtDate(viewImg.date)}`} onClose={() => setViewImg(null)} wide>
          {viewImg.dataUrl ? <img src={viewImg.dataUrl} alt={viewImg.description} style={{ width: "100%", borderRadius: 8, marginBottom: 12 }} /> : <div style={{ background: "#F1F5F9", borderRadius: 8, height: 300, display: "flex", alignItems: "center", justifyContent: "center", fontSize: 64 }}>🦷</div>}
          <p style={{ color: COLORS.text }}>{viewImg.description}</p>
          <Btn variant="danger" onClick={() => { setImages(prev => prev.filter(i => i.id !== viewImg.id)); setViewImg(null); }}>🗑️ Eliminar</Btn>
        </Modal>
      )}
    </div>
  );
}

// ─── FINANCE ───────────────────────────────────────────────────────────────────
function FinanceModule({ payments, setPayments, patients, treatments }) {
  const [modal, setModal] = useState(false);
  const [form, setForm] = useState({});
  const [period, setPeriod] = useState("today");
  const [receiptModal, setReceiptModal] = useState(null);

  const now = new Date();
  const weekAgo = new Date(now.getTime() - 7 * 86400000).toISOString().split("T")[0];
  const monthStart = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, "0")}-01`;

  const filtered = payments.filter(p => {
    if (period === "today") return p.date === today;
    if (period === "week") return p.date >= weekAgo;
    if (period === "month") return p.date >= monthStart;
    return true;
  });
  const total = filtered.reduce((s, p) => s + p.amount, 0);

  const byMethod = { Efectivo: 0, Tarjeta: 0, Transferencia: 0 };
  filtered.forEach(p => { byMethod[p.method] = (byMethod[p.method] || 0) + p.amount; });

  function save() {
    if (!form.patientId || !form.amount || !form.treatmentName) return alert("Completa los campos obligatorios.");
    setPayments(prev => [...prev, { ...form, id: uid(), date: today, status: "Pagado", amount: Number(form.amount) }]);
    setModal(false);
  }

  const patOpts = [{ value: "", label: "Seleccionar paciente..." }, ...patients.map(p => ({ value: p.id, label: p.name }))];
  const methodOpts = ["Efectivo", "Tarjeta", "Transferencia", "Cheque"].map(v => ({ value: v, label: v }));

  return (
    <div>
      <SectionHeader title="Control Financiero" action={<Btn onClick={() => { setForm({ method: "Efectivo" }); setModal(true); }}>+ Registrar Pago</Btn>} />

      <div style={{ display: "flex", gap: 8, marginBottom: 20 }}>
        {[["today", "Hoy"], ["week", "Esta Semana"], ["month", "Este Mes"], ["all", "Todo"]].map(([v, l]) => (
          <button key={v} onClick={() => setPeriod(v)}
            style={{ padding: "8px 16px", border: `1px solid ${period === v ? COLORS.primary : COLORS.border}`, background: period === v ? COLORS.primaryLight : "#fff", color: period === v ? COLORS.primaryDark : COLORS.textMuted, borderRadius: 8, cursor: "pointer", fontWeight: period === v ? 700 : 500, fontSize: 14 }}>
            {l}
          </button>
        ))}
      </div>

      <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(200px, 1fr))", gap: 16, marginBottom: 24 }}>
        <StatCard label="Total del Período" value={fmt(total)} icon="💰" color={COLORS.success} />
        <StatCard label="Num. de Cobros" value={filtered.length} icon="🧾" color={COLORS.primary} />
        <StatCard label="Efectivo" value={fmt(byMethod.Efectivo)} icon="💵" color={COLORS.warning} />
        <StatCard label="Tarjeta / Transfer." value={fmt(byMethod.Tarjeta + byMethod.Transferencia)} icon="💳" color={COLORS.secondary} />
      </div>

      <div style={{ background: "#fff", border: `1px solid ${COLORS.border}`, borderRadius: 14, padding: 24 }}>
        <table style={{ width: "100%", borderCollapse: "collapse" }}>
          <thead>
            <tr>{["Paciente", "Tratamiento", "Monto", "Método", "Fecha", "Estado", "Acciones"].map(h => (
              <th key={h} style={{ textAlign: "left", padding: "8px 12px", fontSize: 12, fontWeight: 600, color: COLORS.textMuted, borderBottom: `1px solid ${COLORS.border}`, textTransform: "uppercase" }}>{h}</th>
            ))}</tr>
          </thead>
          <tbody>
            {filtered.length === 0 && <tr><td colSpan={7} style={{ padding: 32, textAlign: "center", color: COLORS.textMuted }}>Sin pagos en este período</td></tr>}
            {[...filtered].reverse().map(pay => {
              const p = patients.find(x => x.id === pay.patientId);
              return (
                <tr key={pay.id} style={{ borderBottom: `1px solid ${COLORS.border}` }}>
                  <td style={{ padding: "12px", fontWeight: 600, fontSize: 14, color: COLORS.text }}>{p?.name || "—"}</td>
                  <td style={{ padding: "12px", fontSize: 14, color: COLORS.textMuted }}>{pay.treatmentName}</td>
                  <td style={{ padding: "12px", fontWeight: 700, color: COLORS.success }}>{fmt(pay.amount)}</td>
                  <td style={{ padding: "12px" }}><Badge label={pay.method} bg="#F0FDF4" color="#065F46" /></td>
                  <td style={{ padding: "12px", fontSize: 13 }}>{fmtDate(pay.date)}</td>
                  <td style={{ padding: "12px" }}><Badge label={pay.status} /></td>
                  <td style={{ padding: "12px" }}><Btn small variant="ghost" onClick={() => setReceiptModal(pay)}>🧾 Recibo</Btn></td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>

      {modal && (
        <Modal title="Registrar Pago" onClose={() => setModal(false)}>
          <Select label="Paciente *" value={form.patientId || ""} onChange={e => setForm({ ...form, patientId: e.target.value })} options={patOpts} />
          <Input label="Concepto / Tratamiento *" value={form.treatmentName || ""} onChange={e => setForm({ ...form, treatmentName: e.target.value })} placeholder="Ej: Limpieza Dental" />
          <Input label="Monto (MX$) *" type="number" value={form.amount || ""} onChange={e => setForm({ ...form, amount: e.target.value })} />
          <Select label="Método de Pago" value={form.method || "Efectivo"} onChange={e => setForm({ ...form, method: e.target.value })} options={methodOpts} />
          <div style={{ display: "flex", gap: 12, justifyContent: "flex-end" }}>
            <Btn variant="ghost" onClick={() => setModal(false)}>Cancelar</Btn>
            <Btn onClick={save}>Registrar</Btn>
          </div>
        </Modal>
      )}

      {receiptModal && (
        <Modal title="Recibo de Pago" onClose={() => setReceiptModal(null)}>
          <div style={{ border: `2px dashed ${COLORS.border}`, borderRadius: 12, padding: 24 }}>
            <div style={{ textAlign: "center", marginBottom: 20 }}>
              <div style={{ fontSize: 32 }}>🦷</div>
              <h3 style={{ margin: "4px 0", color: COLORS.primary }}>DentaCare Pro</h3>
              <p style={{ color: COLORS.textMuted, fontSize: 12, margin: 0 }}>Recibo Oficial de Pago</p>
            </div>
            <div style={{ display: "grid", gap: 10 }}>
              {[
                ["Folio", receiptModal.id.toUpperCase()],
                ["Paciente", patients.find(p => p.id === receiptModal.patientId)?.name || "—"],
                ["Concepto", receiptModal.treatmentName],
                ["Método", receiptModal.method],
                ["Fecha", fmtDate(receiptModal.date)],
              ].map(([l, v]) => (
                <div key={l} style={{ display: "flex", justifyContent: "space-between", padding: "8px 0", borderBottom: `1px solid ${COLORS.border}` }}>
                  <span style={{ color: COLORS.textMuted, fontSize: 14 }}>{l}</span>
                  <span style={{ fontWeight: 600, color: COLORS.text, fontSize: 14 }}>{v}</span>
                </div>
              ))}
              <div style={{ display: "flex", justifyContent: "space-between", padding: "12px 0", background: COLORS.primaryLight, borderRadius: 8, paddingInline: 12 }}>
                <span style={{ fontWeight: 700, color: COLORS.primaryDark }}>TOTAL</span>
                <span style={{ fontWeight: 800, fontSize: 18, color: COLORS.primaryDark }}>{fmt(receiptModal.amount)}</span>
              </div>
            </div>
            <p style={{ textAlign: "center", color: COLORS.textLight, fontSize: 11, marginTop: 16 }}>¡Gracias por su preferencia!</p>
          </div>
        </Modal>
      )}
    </div>
  );
}

// ─── TREATMENTS CATALOG ────────────────────────────────────────────────────────
function TreatmentsModule({ treatments, setTreatments }) {
  const [modal, setModal] = useState(null);
  const [form, setForm] = useState({});
  const cats = [...new Set(treatments.map(t => t.category))];

  function openAdd() { setForm({ category: "Preventivo" }); setModal("add"); }
  function openEdit(t) { setForm({ ...t }); setModal(t); }
  function save() {
    if (!form.name || !form.price) return alert("Nombre y precio son obligatorios.");
    if (modal === "add") setTreatments(prev => [...prev, { ...form, id: uid(), price: Number(form.price), duration: Number(form.duration) }]);
    else setTreatments(prev => prev.map(t => t.id === modal.id ? { ...t, ...form, price: Number(form.price), duration: Number(form.duration) } : t));
    setModal(null);
  }
  function del(id) { if (window.confirm("¿Eliminar tratamiento?")) setTreatments(prev => prev.filter(t => t.id !== id)); }

  const catColors = { Preventivo: ["#ECFDF5", "#065F46"], Cirugía: ["#FEF2F2", "#991B1B"], Restaurativo: ["#EFF6FF", "#1E40AF"], Prostodoncia: ["#F5F3FF", "#5B21B6"], Estético: ["#FFF7ED", "#9A3412"], Ortodoncia: ["#F0FDF4", "#166534"], Implantología: ["#FDF4FF", "#7E22CE"] };

  return (
    <div>
      <SectionHeader title="Catálogo de Tratamientos" action={<Btn onClick={openAdd}>+ Nuevo Tratamiento</Btn>} />
      {cats.map(cat => {
        const catT = treatments.filter(t => t.category === cat);
        const [bg, tc] = catColors[cat] || ["#F1F5F9", "#334155"];
        return (
          <div key={cat} style={{ marginBottom: 24 }}>
            <div style={{ display: "flex", alignItems: "center", gap: 10, marginBottom: 12 }}>
              <span style={{ background: bg, color: tc, padding: "4px 14px", borderRadius: 20, fontSize: 13, fontWeight: 700 }}>{cat}</span>
              <span style={{ color: COLORS.textLight, fontSize: 13 }}>{catT.length} tratamientos</span>
            </div>
            <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(280px, 1fr))", gap: 12 }}>
              {catT.map(t => (
                <div key={t.id} style={{ background: "#fff", border: `1px solid ${COLORS.border}`, borderRadius: 12, padding: 18 }}>
                  <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", marginBottom: 8 }}>
                    <div style={{ fontWeight: 700, fontSize: 15, color: COLORS.text }}>{t.name}</div>
                    <div style={{ fontWeight: 800, color: COLORS.success, fontSize: 15 }}>{fmt(t.price)}</div>
                  </div>
                  <p style={{ color: COLORS.textMuted, fontSize: 13, margin: "0 0 12px", lineHeight: 1.5 }}>{t.description}</p>
                  <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                    <span style={{ fontSize: 12, color: COLORS.textLight }}>⏱ {t.duration} min</span>
                    <div style={{ display: "flex", gap: 8 }}>
                      <Btn small variant="secondary" onClick={() => openEdit(t)}>✏️</Btn>
                      <Btn small variant="danger" onClick={() => del(t.id)}>🗑️</Btn>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        );
      })}

      {modal && (
        <Modal title={modal === "add" ? "Nuevo Tratamiento" : "Editar Tratamiento"} onClose={() => setModal(null)}>
          <Input label="Nombre *" value={form.name || ""} onChange={e => setForm({ ...form, name: e.target.value })} />
          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "0 16px" }}>
            <Input label="Precio (MX$) *" type="number" value={form.price || ""} onChange={e => setForm({ ...form, price: e.target.value })} />
            <Input label="Duración (min)" type="number" value={form.duration || ""} onChange={e => setForm({ ...form, duration: e.target.value })} />
          </div>
          <Select label="Categoría" value={form.category || "Preventivo"} onChange={e => setForm({ ...form, category: e.target.value })} options={Object.keys(catColors).map(c => ({ value: c, label: c }))} />
          <Textarea label="Descripción" value={form.description || ""} onChange={e => setForm({ ...form, description: e.target.value })} />
          <div style={{ display: "flex", gap: 12, justifyContent: "flex-end" }}>
            <Btn variant="ghost" onClick={() => setModal(null)}>Cancelar</Btn>
            <Btn onClick={save}>Guardar</Btn>
          </div>
        </Modal>
      )}
    </div>
  );
}

// ─── PATIENT PORTAL ────────────────────────────────────────────────────────────
function PatientPortal({ user, patients, appointments, records, payments, images, treatments, setAppointments }) {
  const [section, setSection] = useState("my-dashboard");
  const [modal, setModal] = useState(false);
  const [form, setForm] = useState({});
  const [activeCall, setActiveCall] = useState(null);

  const patient = patients.find(p => p.id === user.patientId || p.email === user.email);

  useEffect(() => {
    if (!patient) return;
    const poll = async () => {
      try {
        const notifs = await api.getNotifications(patient.id);
        const pendingCall = notifs.find(n => n.type === 'call' && n.status === 'pending');
        if (pendingCall) {
          setActiveCall(pendingCall);
        }
      } catch (err) {
        console.error("Error polling notifications:", err);
      }
    };
    poll();
    const intv = setInterval(poll, 4000);
    return () => clearInterval(intv);
  }, [patient]);

  async function handleDismissCall() {
    if (!activeCall) return;
    try {
      await api.updateNotification(activeCall.id, 'read');
      setActiveCall(null);
    } catch (err) {
      console.error(err);
    }
  }

  if (!patient) return (
    <div style={{ padding: 48, textAlign: "center" }}>
      <div style={{ fontSize: 48 }}>👤</div>
      <h2>Perfil no encontrado</h2>
      <p style={{ color: COLORS.textMuted }}>Tu cuenta de paciente aún no tiene un expediente médico. Contacta a la clínica.</p>
    </div>
  );

  const myApts = appointments.filter(a => a.patientId === patient.id);
  const myRecords = records.filter(r => r.patientId === patient.id);
  const myPayments = payments.filter(p => p.patientId === patient.id);
  const myImages = images.filter(i => i.patientId === patient.id);
  const upcomingApts = myApts.filter(a => a.date >= today && a.status !== "Cancelada" && a.status !== "Finalizada").sort((a, b) => a.date.localeCompare(b.date));

  function bookApt() {
    if (!form.treatmentId || !form.date) return alert("Selecciona tratamiento y fecha.");
    setAppointments(prev => [...prev, { ...form, id: uid(), patientId: patient.id, status: "Pendiente", dentist: "Dr. González", time: form.time || "09:00" }]);
    setModal(false);
    setForm({});
    alert("¡Cita agendada exitosamente! El equipo de la clínica la confirmará pronto.");
  }

  const treatOpts = [{ value: "", label: "Seleccionar tratamiento..." }, ...treatments.map(t => ({ value: t.id, label: `${t.name} — ${fmt(t.price)}` }))];

  return (
    <div>
      <style>{`
        @keyframes ring-bounce {
          0%, 100% { transform: translateY(0); }
          50% { transform: translateY(-12px) scale(1.1); }
        }
        .animated-bell {
          display: inline-block;
          animation: ring-bounce 0.8s infinite ease-in-out;
        }
      `}</style>

      {activeCall && (
        <Modal title="🔔 ¡TURNO CONFIRMADO!" onClose={handleDismissCall}>
          <div style={{ textAlign: "center", padding: "16px 12px" }}>
            <span className="animated-bell" style={{ fontSize: 64 }}>🔔</span>
            <h3 style={{ fontSize: 20, color: COLORS.primaryDark, margin: "16px 0 8px", fontWeight: 800 }}>¡Pasa al Consultorio!</h3>
            <p style={{ fontSize: 15, color: COLORS.text, margin: "0 0 24px", lineHeight: 1.5, fontWeight: 500 }}>
              {activeCall.message}
            </p>
            <Btn wide onClick={handleDismissCall}>¡Entendido, ya voy! 🏃‍♂️🦷</Btn>
          </div>
        </Modal>
      )}

      <div style={{ display: "flex", gap: 8, marginBottom: 24, flexWrap: "wrap" }}>
        {[["my-dashboard", "🏠 Mi Panel"], ["my-appointments", "📅 Mis Citas"], ["my-clinical", "📋 Mi Historial"], ["my-images", "🔬 Mis Imágenes"], ["my-payments", "💰 Mis Pagos"]].map(([k, l]) => (
          <button key={k} onClick={() => setSection(k)}
            style={{ padding: "10px 18px", border: `1px solid ${section === k ? COLORS.primary : COLORS.border}`, background: section === k ? COLORS.primaryLight : "#fff", color: section === k ? COLORS.primaryDark : COLORS.text, borderRadius: 10, cursor: "pointer", fontWeight: section === k ? 700 : 500, fontSize: 14 }}>
            {l}
          </button>
        ))}
      </div>

      {section === "my-dashboard" && (
        <div>
          <div style={{ background: `linear-gradient(135deg, ${COLORS.sidebar}, ${COLORS.primaryDark})`, borderRadius: 16, padding: "28px 32px", marginBottom: 24, color: "#fff" }}>
            <h2 style={{ margin: "0 0 6px", fontSize: 22, fontWeight: 800 }}>¡Hola, {patient.name.split(" ")[0]}! 👋</h2>
            <p style={{ margin: 0, opacity: 0.8 }}>Bienvenido(a) a tu portal dental</p>
          </div>
          <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(180px, 1fr))", gap: 16, marginBottom: 24 }}>
            <StatCard label="Citas Totales" value={myApts.length} icon="📅" color={COLORS.primary} />
            <StatCard label="Próx. Citas" value={upcomingApts.length} icon="⏰" color={COLORS.warning} />
            <StatCard label="Entradas Clínicas" value={myRecords.length} icon="📋" color={COLORS.secondary} />
            <StatCard label="Total Pagado" value={fmt(myPayments.reduce((s, p) => s + p.amount, 0))} icon="💰" color={COLORS.success} />
          </div>
          {upcomingApts.length > 0 && (
            <div style={{ background: "#fff", border: `1px solid ${COLORS.border}`, borderRadius: 14, padding: 24 }}>
              <h3 style={{ margin: "0 0 16px", fontSize: 16, fontWeight: 700 }}>Próximas Citas</h3>
              {upcomingApts.slice(0, 3).map(a => {
                const t = treatments.find(x => x.id === a.treatmentId);
                return (
                  <div key={a.id} style={{ display: "flex", justifyContent: "space-between", alignItems: "center", padding: "14px 0", borderBottom: `1px solid ${COLORS.border}` }}>
                    <div>
                      <div style={{ fontWeight: 600, color: COLORS.text }}>{t?.name || "Consulta"}</div>
                      <div style={{ fontSize: 13, color: COLORS.textMuted }}>{a.dentist} · {a.time}</div>
                    </div>
                    <div style={{ textAlign: "right" }}>
                      <div style={{ fontWeight: 700, color: COLORS.primary }}>{fmtDate(a.date)}</div>
                      <Badge label={a.status} />
                    </div>
                  </div>
                );
              })}
            </div>
          )}
          <div style={{ marginTop: 20, textAlign: "center" }}>
            <Btn onClick={() => setModal(true)}>📅 Agendar Nueva Cita</Btn>
          </div>
        </div>
      )}

      {section === "my-appointments" && (
        <div>
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 20 }}>
            <h2 style={{ margin: 0, fontSize: 20, fontWeight: 800 }}>Mis Citas</h2>
            <Btn onClick={() => setModal(true)}>+ Agendar Cita</Btn>
          </div>
          <div style={{ background: "#fff", border: `1px solid ${COLORS.border}`, borderRadius: 14, padding: 24 }}>
            {myApts.length === 0 ? <p style={{ textAlign: "center", color: COLORS.textMuted }}>Sin citas registradas</p> : (
              [...myApts].sort((a, b) => b.date.localeCompare(a.date)).map(a => {
                const t = treatments.find(x => x.id === a.treatmentId);
                return (
                  <div key={a.id} style={{ display: "flex", justifyContent: "space-between", alignItems: "center", padding: "16px 0", borderBottom: `1px solid ${COLORS.border}` }}>
                    <div>
                      <div style={{ fontWeight: 700, color: COLORS.text, fontSize: 15 }}>{t?.name || "Consulta"}</div>
                      <div style={{ fontSize: 13, color: COLORS.textMuted }}>{a.dentist} · {a.time} hrs</div>
                      {a.notes && <div style={{ fontSize: 12, color: COLORS.textLight }}>{a.notes}</div>}
                    </div>
                    <div style={{ textAlign: "right" }}>
                      <div style={{ fontWeight: 600, color: COLORS.text }}>{fmtDate(a.date)}</div>
                      <div style={{ marginTop: 4 }}><Badge label={a.status} /></div>
                      {t && <div style={{ fontSize: 12, color: COLORS.textLight, marginTop: 4 }}>{fmt(t.price)}</div>}
                    </div>
                  </div>
                );
              })
            )}
          </div>
        </div>
      )}

      {section === "my-clinical" && (
        <div>
          <h2 style={{ margin: "0 0 20px", fontSize: 20, fontWeight: 800 }}>Mi Historial Clínico</h2>
          {myRecords.length === 0 ? (
            <div style={{ background: "#fff", border: `1px solid ${COLORS.border}`, borderRadius: 14, padding: 48, textAlign: "center", color: COLORS.textMuted }}>Sin registros clínicos aún</div>
          ) : (
            [...myRecords].sort((a, b) => b.date.localeCompare(a.date)).map(r => (
              <div key={r.id} style={{ background: "#fff", border: `1px solid ${COLORS.border}`, borderRadius: 14, padding: 20, marginBottom: 12, borderLeft: `4px solid ${COLORS.primary}` }}>
                <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 10, alignItems: "center" }}>
                  <span style={{ fontWeight: 700, fontSize: 15, color: COLORS.text }}>{r.treatment}</span>
                  <div style={{ display: "flex", gap: 8, alignItems: "center" }}>
                    <Btn small variant="ghost" onClick={() => exportPrescriptionToPDF(r, patient)}>📄 PDF Receta</Btn>
                    <Badge label={fmtDate(r.date)} bg={COLORS.primaryLight} color={COLORS.primaryDark} />
                  </div>
                </div>
                <div style={{ fontSize: 14, color: COLORS.text, marginBottom: 6 }}><strong>Diagnóstico:</strong> {r.diagnosis}</div>
                {r.observations && <div style={{ fontSize: 14, color: COLORS.textMuted, marginBottom: 6 }}><strong>Observaciones:</strong> {r.observations}</div>}
                {r.prescription && <div style={{ background: "#F0FDF4", borderRadius: 8, padding: "10px 14px", fontSize: 13 }}><strong style={{ color: COLORS.success }}>💊 Receta:</strong> {r.prescription}</div>}
                <div style={{ fontSize: 12, color: COLORS.textLight, marginTop: 8 }}>Dentista: {r.dentist}</div>
              </div>
            ))
          )}
        </div>
      )}

      {section === "my-images" && (
        <div>
          <h2 style={{ margin: "0 0 20px", fontSize: 20, fontWeight: 800 }}>Mis Imágenes Dentales</h2>
          {myImages.length === 0 ? (
            <div style={{ background: "#fff", border: `1px solid ${COLORS.border}`, borderRadius: 14, padding: 48, textAlign: "center", color: COLORS.textMuted }}>Sin imágenes registradas</div>
          ) : (
            <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(200px, 1fr))", gap: 16 }}>
              {myImages.map(img => (
                <div key={img.id} style={{ background: "#fff", border: `1px solid ${COLORS.border}`, borderRadius: 12, overflow: "hidden" }}>
                  {img.dataUrl ? <img src={img.dataUrl} alt={img.description} style={{ width: "100%", height: 160, objectFit: "cover" }} /> : <div style={{ height: 160, background: "#F1F5F9", display: "flex", alignItems: "center", justifyContent: "center", fontSize: 48 }}>🦷</div>}
                  <div style={{ padding: "10px 12px" }}>
                    <div style={{ fontWeight: 600, fontSize: 13 }}>{img.type}</div>
                    <div style={{ fontSize: 12, color: COLORS.textMuted }}>{img.description}</div>
                    <div style={{ fontSize: 11, color: COLORS.textLight }}>{fmtDate(img.date)}</div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {section === "my-payments" && (
        <div>
          <h2 style={{ margin: "0 0 20px", fontSize: 20, fontWeight: 800 }}>Mis Pagos</h2>
          <div style={{ background: "#fff", border: `1px solid ${COLORS.border}`, borderRadius: 14, padding: 24 }}>
            {myPayments.length === 0 ? <p style={{ textAlign: "center", color: COLORS.textMuted }}>Sin pagos registrados</p> : (
              <table style={{ width: "100%", borderCollapse: "collapse" }}>
                <thead>
                  <tr>{["Concepto", "Método", "Monto", "Fecha"].map(h => (
                    <th key={h} style={{ textAlign: "left", padding: "8px 12px", fontSize: 12, fontWeight: 600, color: COLORS.textMuted, borderBottom: `1px solid ${COLORS.border}`, textTransform: "uppercase" }}>{h}</th>
                  ))}</tr>
                </thead>
                <tbody>
                  {[...myPayments].reverse().map(p => (
                    <tr key={p.id} style={{ borderBottom: `1px solid ${COLORS.border}` }}>
                      <td style={{ padding: "12px", fontSize: 14, fontWeight: 600 }}>{p.treatmentName}</td>
                      <td style={{ padding: "12px" }}><Badge label={p.method} bg="#F0FDF4" color="#065F46" /></td>
                      <td style={{ padding: "12px", fontWeight: 700, color: COLORS.success }}>{fmt(p.amount)}</td>
                      <td style={{ padding: "12px", fontSize: 13 }}>{fmtDate(p.date)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            )}
            <div style={{ marginTop: 16, padding: 16, background: COLORS.surfaceAlt, borderRadius: 10, textAlign: "right" }}>
              <strong style={{ color: COLORS.text }}>Total pagado: </strong>
              <strong style={{ fontSize: 18, color: COLORS.success }}>{fmt(myPayments.reduce((s, p) => s + p.amount, 0))}</strong>
            </div>
          </div>
        </div>
      )}

      {modal && (
        <Modal title="Agendar Cita" onClose={() => setModal(false)}>
          <Select label="Tratamiento *" value={form.treatmentId || ""} onChange={e => setForm({ ...form, treatmentId: e.target.value })} options={treatOpts} />
          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "0 16px" }}>
            <Input label="Fecha preferida *" type="date" value={form.date || ""} min={today} onChange={e => setForm({ ...form, date: e.target.value })} />
            <Input label="Hora preferida" type="time" value={form.time || ""} onChange={e => setForm({ ...form, time: e.target.value })} />
          </div>
          <Textarea label="Notas o síntomas" value={form.notes || ""} onChange={e => setForm({ ...form, notes: e.target.value })} placeholder="Describe brevemente el motivo de tu cita..." />
          <div style={{ display: "flex", gap: 12, justifyContent: "flex-end" }}>
            <Btn variant="ghost" onClick={() => setModal(false)}>Cancelar</Btn>
            <Btn onClick={bookApt}>Solicitar Cita</Btn>
          </div>
        </Modal>
      )}
    </div>
  );
}

// ─── MAIN APP ──────────────────────────────────────────────────────────────────
// ─── MAIN APP ──────────────────────────────────────────────────────────────────
export default function DentalApp() {
  const [user, setUser] = useState(() => {
    const stored = sessionStorage.getItem("denta_user");
    return stored ? JSON.parse(stored) : null;
  });
  const [activeSection, setActiveSection] = useState("dashboard");
  const [patients, setPatients] = useState([]);
  const [appointments, setAppointments] = useState([]);
  const [records, setRecords] = useState([]);
  const [payments, setPayments] = useState([]);
  const [treatments, setTreatments] = useState([]);
  const [images, setImages] = useState([]);
  const [selectedClinicalPatient, setSelectedClinicalPatient] = useState(null);

  // Load Chart.js
  useEffect(() => {
    if (!window.Chart) {
      const s = document.createElement("script");
      s.src = "https://cdnjs.cloudflare.com/ajax/libs/Chart.js/4.4.1/chart.umd.js";
      document.head.appendChild(s);
    }
  }, []);

  const fetchData = useCallback(async () => {
    if (!user) return;
    try {
      const [pts, apts, recs, pays, tms, imgs] = await Promise.all([
        api.getPatients(),
        api.getAppointments(),
        api.getClinicalRecords(),
        api.getPayments(),
        api.getTreatments(),
        api.getImages()
      ]);
      setPatients(pts);
      setAppointments(apts);
      setRecords(recs);
      setPayments(pays);
      setTreatments(tms);
      setImages(imgs);
    } catch (e) {
      console.error("Error al cargar datos del backend:", e);
    }
  }, [user]);

  useEffect(() => {
    fetchData();
  }, [fetchData]);

  const handlePatientsChange = async (action) => {
    if (typeof action === 'function') {
      const nextPatients = action(patients);
      if (nextPatients.length > patients.length) {
        const added = nextPatients.find(p => !patients.some(x => x.id === p.id));
        if (added) await api.createPatient(added);
      } else if (nextPatients.length < patients.length) {
        const removed = patients.find(p => !nextPatients.some(x => x.id === p.id));
        if (removed) await api.deletePatient(removed.id);
      } else {
        const updated = nextPatients.find(p => {
          const orig = patients.find(x => x.id === p.id);
          return orig && JSON.stringify(orig) !== JSON.stringify(p);
        });
        if (updated) await api.updatePatient(updated.id, updated);
      }
    }
    fetchData();
  };

  const handleAppointmentsChange = async (action) => {
    if (typeof action === 'function') {
      const nextApts = action(appointments);
      if (nextApts.length > appointments.length) {
        const added = nextApts.find(a => !appointments.some(x => x.id === a.id));
        if (added) await api.createAppointment(added);
      } else {
        const updated = nextApts.find(a => {
          const orig = appointments.find(x => x.id === a.id);
          return orig && JSON.stringify(orig) !== JSON.stringify(a);
        });
        if (updated) await api.updateAppointment(updated.id, updated);
      }
    }
    fetchData();
  };

  const handleRecordsChange = async (action) => {
    if (typeof action === 'function') {
      const nextRecords = action(records);
      if (nextRecords.length > records.length) {
        const added = nextRecords.find(r => !records.some(x => x.id === r.id));
        if (added) await api.createClinicalRecord(added);
      }
    }
    fetchData();
  };

  const handlePaymentsChange = async (action) => {
    if (typeof action === 'function') {
      const nextPays = action(payments);
      if (nextPays.length > payments.length) {
        const added = nextPays.find(p => !payments.some(x => x.id === p.id));
        if (added) await api.createPayment(added);
      }
    }
    fetchData();
  };

  const handleTreatmentsChange = async (action) => {
    if (typeof action === 'function') {
      const nextTreats = action(treatments);
      if (nextTreats.length > treatments.length) {
        const added = nextTreats.find(t => !treatments.some(x => x.id === t.id));
        if (added) await api.createTreatment(added);
      } else if (nextTreats.length < treatments.length) {
        const removed = treatments.find(t => !nextTreats.some(x => x.id === t.id));
        if (removed) await api.deleteTreatment(removed.id);
      } else {
        const updated = nextTreats.find(t => {
          const orig = treatments.find(x => x.id === t.id);
          return orig && JSON.stringify(orig) !== JSON.stringify(t);
        });
        if (updated) await api.updateTreatment(updated.id, updated);
      }
    }
    fetchData();
  };

  const handleImagesChange = async (action) => {
    if (typeof action === 'function') {
      const nextImgs = action(images);
      if (nextImgs.length > images.length) {
        const added = nextImgs.find(i => !images.some(x => x.id === i.id));
        if (added) await api.createImage(added);
      } else if (nextImgs.length < images.length) {
        const removed = images.find(i => !nextImgs.some(x => x.id === i.id));
        if (removed) await api.deleteImage(removed.id);
      }
    }
    fetchData();
  };

  const handleUpdatePatientOdontogram = async (updatedPatient) => {
    await api.updatePatient(updatedPatient.id, updatedPatient);
    fetchData();
    if (selectedClinicalPatient && selectedClinicalPatient.id === updatedPatient.id) {
      setSelectedClinicalPatient(updatedPatient);
    }
  };

  function handleNav(key) {
    setActiveSection(key);
    if (key !== "clinical") setSelectedClinicalPatient(null);
  }

  function viewClinical(patient) {
    setSelectedClinicalPatient(patient);
    setActiveSection("clinical");
  }

  function handleLogout() {
    api.logout();
    setUser(null);
  }

  if (!user) return <LoginScreen onLogin={u => { setUser(u); setActiveSection(u.role === "admin" ? "dashboard" : "my-dashboard"); }} />;

  const mainStyle = {
    flex: 1, padding: "32px 36px", background: COLORS.bg, minHeight: "100vh", overflowY: "auto", boxSizing: "border-box"
  };

  if (user.role === "patient") {
    return (
      <div style={{ display: "flex", fontFamily: "'Segoe UI', system-ui, sans-serif", background: COLORS.bg, minHeight: "100vh" }}>
        <Sidebar user={user} active={activeSection} onNav={setActiveSection} onLogout={handleLogout} />
        <div style={mainStyle}>
          <PatientPortal user={user} patients={patients} appointments={appointments} records={records} payments={payments} images={images} treatments={treatments} setAppointments={handleAppointmentsChange} />
        </div>
      </div>
    );
  }

  return (
    <div style={{ display: "flex", fontFamily: "'Segoe UI', system-ui, sans-serif", background: COLORS.bg, minHeight: "100vh" }}>
      <Sidebar user={user} active={activeSection} onNav={handleNav} onLogout={handleLogout} />
      <div style={mainStyle}>
        {activeSection === "dashboard" && <Dashboard patients={patients} appointments={appointments} payments={payments} treatments={treatments} onNav={handleNav} setAppointments={handleAppointmentsChange} setPayments={handlePaymentsChange} />}
        {activeSection === "patients" && <PatientsModule patients={patients} setPatients={handlePatientsChange} onViewClinical={viewClinical} />}
        {activeSection === "appointments" && <AppointmentsModule appointments={appointments} setAppointments={handleAppointmentsChange} patients={patients} treatments={treatments} payments={payments} setPayments={handlePaymentsChange} />}
        {activeSection === "clinical" && <ClinicalModule records={records} setRecords={handleRecordsChange} patients={patients} selectedPatient={selectedClinicalPatient} onSelectPatient={setSelectedClinicalPatient} onUpdatePatient={handleUpdatePatientOdontogram} />}
        {activeSection === "imaging" && <ImagingModule images={images} setImages={handleImagesChange} patients={patients} />}
        {activeSection === "finance" && <FinanceModule payments={payments} setPayments={handlePaymentsChange} patients={patients} treatments={treatments} />}
        {activeSection === "treatments" && <TreatmentsModule treatments={treatments} setTreatments={handleTreatmentsChange} />}
      </div>
    </div>
  );
}
