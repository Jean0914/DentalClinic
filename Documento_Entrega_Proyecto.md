# Documento Formal de Entrega del Proyecto: DentaCare Pro

## 1. Información General del Proyecto
- **Nombre del Proyecto:** DentaCare Pro
- **Descripción:** Sistema Integral de Gestión Dental y Registro Online PWA.
- **Fecha de Entrega:** 18 de Mayo de 2026
- **Cliente / Propietario:** Clínicas Odontológicas (Uso General)

## 2. Arquitectura y Tecnologías
El sistema fue construido utilizando una arquitectura Cliente-Servidor moderna, dividida en dos componentes principales:
- **Frontend (Interfaz de Usuario):**
  - **Framework:** React.js con Vite para una compilación ultrarrápida.
  - **Estilos:** Diseño modular y responsivo, interfaz gráfica moderna (UI/UX) con paleta de colores profesional.
  - **PWA (Progressive Web App):** Soporte para instalación como aplicación nativa en dispositivos móviles y de escritorio (Service Workers, Manifest).
  - **Librerías Adicionales:** `jspdf` para generación de recetas y reportes, `Chart.js` para analíticas.
- **Backend (Servidor):**
  - **Entorno:** Node.js con Express.js.
  - **Base de Datos:** SQLite3 (Base de datos relacional embebida para facilitar el despliegue).
  - **Seguridad:** Autenticación mediante JSON Web Tokens (JWT) y encriptación de contraseñas con `bcrypt`.

## 3. Módulos y Funcionalidades Entregadas

### 3.1. Portal Administrativo (Dentista/Admin)
- **Dashboard Interactivo:** Vista general con tarjetas de KPIs (Citas de hoy, En espera, Pacientes totales, Ingresos), gráficos de ingresos mensuales, y flujo de pacientes en tiempo real.
- **Flujo de Cola en Tiempo Real:** Gestión visual de la sala de espera (En espera, En consulta, Atendidos) con notificaciones In-App y enlace directo a WhatsApp.
- **Gestión de Pacientes:** CRUD completo de pacientes (Datos personales, antecedentes, alergias, tipo de sangre).
- **Agenda y Citas:** Creación, edición y cambio de estados de citas médicas.
- **Historial Clínico:** Registro de consultas previas, diagnósticos, evolución y generación de recetas médicas en formato PDF.
- **Odontograma Interactivo:** Registro visual del estado dental del paciente.
- **Imagenología:** Subida y almacenamiento de radiografías y fotografías clínicas del paciente.
- **Control Financiero:** Registro de pagos de consultas y tratamientos.
- **Catálogo de Tratamientos:** Administración de los tratamientos ofrecidos por la clínica y sus precios.

### 3.2. Portal del Paciente (Registro Online PWA)
- **Auto-registro PWA:** Los pacientes pueden registrarse remotamente y solicitar su primera cita desde su dispositivo móvil.
- **Mi Panel y Mis Citas:** Acceso al estado de sus citas futuras y pasadas.
- **Mi Historial:** Visualización de sus recetas y tratamientos recibidos.
- **Mi Perfil:** Actualización de datos de contacto.

### 3.3. Automatizaciones y Comunicaciones
- **Notificaciones In-App:** Alertas en tiempo real dentro del portal.
- **Llamado por WhatsApp:** Botón directo para avisar al paciente que puede pasar a consulta usando la API de WhatsApp (`wa.me`).
- **Recordatorios Automáticos:** El servidor incluye un proceso en segundo plano que envía recordatorios a los pacientes 24 horas y 5 horas antes de su cita agendada.
- **Aislamiento de Sesiones:** Corrección y soporte completo para sesiones concurrentes (Dentista y Paciente) usando `sessionStorage` para evitar fugas de información.

## 4. Estructura de Directorios del Código Fuente
- `/dental-clinic` -> Código del Frontend (React + Vite). Incluye `src/` (componentes, vistas, servicios de API) y `public/` (imágenes, SW, manifest).
- `/backend` -> Código del Servidor (Node.js + SQLite). Incluye `server.js` (rutas y lógica) y lógica de base de datos.

## 5. Instrucciones de Despliegue y Ejecución
Para iniciar el sistema de manera local:

**1. Levantar el Backend:**
```bash
cd backend
npm install
npm run dev
```
*(El servidor correrá en `http://localhost:3001` y generará la BD SQLite automáticamente).*

**2. Levantar el Frontend:**
```bash
cd dental-clinic
npm install
npm run dev
```
*(La aplicación estará disponible en `http://localhost:5173`).*

## 6. Firmas de Conformidad
Se hace entrega formal del código fuente, dependencias y base de datos inicializada del sistema **DentaCare Pro** cumpliendo con todos los requerimientos solicitados.

<br><br><br>

___________________________  
**Dr. Lorenzo**  
*Cliente / Receptor*

<br><br><br>

___________________________  
**Jean Carlos**  
*Desarrollador*

<br><br><br>

___________________________  
**Rodrigo Criollo**  
*Desarrollador*

<br><br><br>

___________________________  
**Juan Aguilar**  
*Desarrollador*
