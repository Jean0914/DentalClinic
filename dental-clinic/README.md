# 🦷 DentaCare Pro

Sistema de Gestión Dental completo, moderno y 100% funcional.

## 🚀 Instalación y uso

### Requisitos
- Node.js 18 o superior
- npm o yarn

### Pasos

```bash
# 1. Instalar dependencias
npm install

# 2. Iniciar servidor de desarrollo
npm run dev

# 3. Abrir en el navegador
# http://localhost:5173
```

### Compilar para producción

```bash
npm run build
npm run preview
```

---

## 🔐 Credenciales Demo

| Rol | Correo | Contraseña |
|-----|--------|------------|
| 🩺 Dentista/Admin | dentista@clinica.mx | 1234 |
| 👤 Paciente 1 | maria.garcia@email.com | 1234 |
| 👤 Paciente 2 | carlos.h@email.com | 1234 |

---

## 📋 Módulos incluidos

### Panel Dentista/Administrador
- **Dashboard** — Estadísticas del día, gráfica de ingresos, citas de hoy
- **Gestión de Pacientes** — CRUD completo con datos médicos
- **Gestión de Citas** — Agenda, reprogramación, estados, finalización con cobro automático
- **Historial Clínico** — Entradas cronológicas por paciente, diagnósticos, recetas
- **Imagenología** — Subida y visualización de radiografías e imágenes dentales
- **Control Financiero** — Ingresos, reportes, métodos de pago, generación de recibos
- **Catálogo de Tratamientos** — Precios, duración, categorías

### Portal del Paciente
- **Mi Panel** — Resumen de citas, historial y pagos
- **Mis Citas** — Ver y solicitar citas
- **Mi Historial** — Diagnósticos y recetas
- **Mis Imágenes** — Radiografías subidas por el dentista
- **Mis Pagos** — Historial de pagos

---

## 🗄️ Datos

Todos los datos se persisten en **localStorage** del navegador. Los datos semilla se cargan automáticamente la primera vez que se abre la app.

Para resetear los datos: abre las DevTools del navegador → Application → Local Storage → borrar las claves `dental_*`.

---

## 🛠️ Tecnologías

- **React 18** — Interfaz de usuario
- **Vite** — Bundler y servidor de desarrollo
- **Chart.js** — Gráficas de ingresos
- **localStorage** — Persistencia de datos sin backend

---

## 📦 Estructura del proyecto

```
dental-clinic/
├── index.html
├── package.json
├── vite.config.js
├── README.md
└── src/
    ├── main.jsx
    └── App.jsx        ← Toda la aplicación
```
