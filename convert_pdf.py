import os
import re
from fpdf import FPDF

class PDF(FPDF):
    def header(self):
        # Draw a top decorative banner
        self.set_fill_color(14, 165, 233) # #0EA5E9 primary color
        self.rect(0, 0, 210, 8, 'F')
        
        # Header text
        self.set_font('Helvetica', 'I', 8)
        self.set_text_color(100, 116, 139) # slate-500
        self.cell(0, 10, 'DentaCare Pro - Documento Formal de Entrega', 0, 0, 'R')
        self.ln(15)

    def footer(self):
        # Position at 1.5 cm from bottom
        self.set_y(-15)
        self.set_font('Helvetica', 'I', 8)
        self.set_text_color(148, 163, 184) # slate-400
        # Page number
        self.cell(0, 10, f'Página {self.page_no()}/{{nb}}', 0, 0, 'C')

def create_delivery_pdf():
    pdf = PDF()
    pdf.alias_nb_pages()
    pdf.set_margins(20, 20, 20)
    pdf.add_page()
    
    # Enable UTF-8 encoding/latin1 replacement or configure standard fonts
    # Since fpdf2 supports standard core fonts, we will use latin1 compatibility or unicode replacement
    # to avoid encoding issues with accents (á, é, í, ó, ú, ñ).
    
    # Title
    pdf.set_font('Helvetica', 'B', 22)
    pdf.set_text_color(15, 23, 42) # Slate-900
    pdf.multi_cell(0, 10, 'Documento Formal de Entrega del Proyecto: DentaCare Pro', 0, 'C')
    pdf.ln(8)
    
    # Horizontal Divider Line
    pdf.set_draw_color(14, 165, 233)
    pdf.set_line_width(0.8)
    pdf.line(20, pdf.get_y(), 190, pdf.get_y())
    pdf.ln(8)
    
    def add_section_header(text):
        pdf.ln(5)
        pdf.set_font('Helvetica', 'B', 14)
        pdf.set_text_color(14, 165, 233) # Primary sky-blue
        pdf.cell(0, 8, text.encode('latin-1', 'replace').decode('latin-1'), 0, 1, 'L')
        pdf.ln(2)
        
    def add_subsection_header(text):
        pdf.set_font('Helvetica', 'B', 11)
        pdf.set_text_color(15, 23, 42)
        pdf.cell(0, 6, text.encode('latin-1', 'replace').decode('latin-1'), 0, 1, 'L')
        pdf.ln(1)

    def add_body_text(text, bold=False):
        pdf.set_font('Helvetica', 'B' if bold else '', 10)
        pdf.set_text_color(51, 65, 85) # Slate-700
        pdf.multi_cell(0, 5.5, text.encode('latin-1', 'replace').decode('latin-1'))
        
    def add_bullet_point(title, desc):
        pdf.set_font('Helvetica', 'B', 10)
        pdf.set_text_color(15, 23, 42)
        pdf.write(5.5, f"  * {title}: ".encode('latin-1', 'replace').decode('latin-1'))
        pdf.set_font('Helvetica', '', 10)
        pdf.set_text_color(51, 65, 85)
        pdf.write(5.5, f"{desc}\n".encode('latin-1', 'replace').decode('latin-1'))
        
    # --- Section 1 ---
    add_section_header("1. Información General del Proyecto")
    add_bullet_point("Nombre del Proyecto", "DentaCare Pro")
    add_bullet_point("Descripción", "Sistema Integral de Gestión Dental y Registro Online PWA.")
    add_bullet_point("Fecha de Entrega", "18 de Mayo de 2026")
    add_bullet_point("Cliente / Propietario", "Clínicas Odontológicas (Uso General)")
    
    # --- Section 2 ---
    add_section_header("2. Arquitectura y Tecnologías")
    add_body_text("El sistema fue construido utilizando una arquitectura Cliente-Servidor moderna, dividida en dos componentes principales:")
    pdf.ln(2)
    add_bullet_point("Frontend (Interfaz de Usuario)", "Desarrollado en React.js con Vite para velocidad óptima, diseño modular/responsivo (UI/UX) y soporte PWA (instalable con Service Workers y Manifest) para celulares y PC. Incluye librerías como jsPDF para recetas y Chart.js para analíticas.")
    add_bullet_point("Backend (Servidor)", "Construido en Node.js con Express.js. Utiliza SQLite3 como base de datos relacional integrada. La seguridad se gestiona mediante JWT (JSON Web Tokens) y encriptación de claves con bcrypt.")
    
    # --- Section 3 ---
    add_section_header("3. Módulos y Funcionalidades Entregadas")
    
    add_subsection_header("3.1. Portal Administrativo (Dentista/Admin)")
    add_bullet_point("Dashboard Interactivo", "KPIs clave en tiempo real (Citas de hoy, En espera, Pacientes totales, Ingresos), gráficos financieros interactivos y flujo de pacientes.")
    add_bullet_point("Flujo de Sala de Espera", "Visualización en tiempo real de la cola de pacientes (En espera, En consulta, Atendidos), sistema de notificaciones in-app y comunicación integrada de aviso por WhatsApp.")
    add_bullet_point("Gestión de Pacientes", "Expediente completo (CRUD) con antecedentes de salud, tipo de sangre, alergias e historial de tratamientos.")
    add_bullet_point("Historial y Odontograma", "Odontograma interactivo visual para control por pieza dental, evolución y generación de recetas firmadas exportables a PDF.")
    add_bullet_point("Imagenología e Ingresos", "Módulo para adjuntar radiografías/fotos y registro de cobros integrados por consulta.")
    pdf.ln(2)
    
    add_subsection_header("3.2. Portal del Paciente (Registro Online PWA)")
    add_bullet_point("Auto-registro QR", "Registro remoto mediante teléfonos móviles con asignación automática de primera cita de evaluación.")
    add_bullet_point("Mi Historial y Citas", "Visualización del estado de citas, recetas de medicamentos prescritos y perfil del paciente.")
    pdf.ln(2)
    
    add_subsection_header("3.3. Automatizaciones y Comunicaciones")
    add_bullet_point("Recordatorios por WhatsApp", "Cronjob en segundo plano que detecta citas próximas y emite recordatorios automáticos de confirmación a las 24 horas y 5 horas previas a la cita.")
    add_bullet_point("Aislamiento de Sesiones", "Soporte completo para multi-sesión concurrentes de dentista y paciente mediante almacenamiento sessionStorage seguro.")
    
    # --- Section 4 ---
    add_section_header("4. Estructura de Directorios del Código Fuente")
    add_bullet_point("/dental-clinic", "Código del Frontend (React + Vite). Contiene /src (componentes, servicios, assets) y /public (SW de PWA, manifest).")
    add_bullet_point("/backend", "Código del Servidor (Node.js + Express). Contiene server.js (controladores, API) y base de datos relacional SQLite3.")
    
    # --- Section 5 ---
    add_section_header("5. Instrucciones de Despliegue y Ejecución")
    add_body_text("Para iniciar el sistema de manera local:")
    pdf.ln(1)
    pdf.set_font('Courier', 'B', 9)
    pdf.set_text_color(30, 41, 59)
    pdf.set_fill_color(241, 245, 249) # Light grey background
    code_text = "  1. Levantar el Backend:\n  cd backend && npm install && npm run dev (Corriendo en puerto 3001)\n\n  2. Levantar el Frontend:\n  cd dental-clinic && npm install && npm run dev (Corriendo en puerto 5173)"
    pdf.multi_cell(0, 5, code_text, 1, 'L', True)
    
    # --- Section 6 ---
    pdf.ln(4)
    add_section_header("6. Firmas de Conformidad")
    add_body_text("Se hace entrega formal del código fuente, dependencias y base de datos inicializada del sistema DentaCare Pro cumpliendo con todos los requerimientos acordados.")
    pdf.ln(10)
    
    # 2x2 grid for signatures to fit beautifully on the page
    # Let's check Y position to avoid signatures getting cut across pages
    if pdf.get_y() > 210:
        pdf.add_page()
        
    start_y = pdf.get_y()
    
    # Dr. Lorenzo (Left, Row 1)
    pdf.set_y(start_y)
    pdf.set_x(20)
    pdf.set_draw_color(148, 163, 184)
    pdf.line(20, start_y + 15, 90, start_y + 15)
    pdf.set_y(start_y + 17)
    pdf.set_x(20)
    pdf.set_font('Helvetica', 'B', 10)
    pdf.set_text_color(15, 23, 42)
    pdf.cell(70, 5, 'Dr. Lorenzo', 0, 1, 'L')
    pdf.set_x(20)
    pdf.set_font('Helvetica', 'I', 9)
    pdf.set_text_color(100, 116, 139)
    pdf.cell(70, 5, 'Cliente / Receptor', 0, 1, 'L')
    
    # Jean Carlos (Right, Row 1)
    pdf.set_y(start_y)
    pdf.set_x(120)
    pdf.line(120, start_y + 15, 190, start_y + 15)
    pdf.set_y(start_y + 17)
    pdf.set_x(120)
    pdf.set_font('Helvetica', 'B', 10)
    pdf.set_text_color(15, 23, 42)
    pdf.cell(70, 5, 'Jean Carlos', 0, 1, 'L')
    pdf.set_x(120)
    pdf.set_font('Helvetica', 'I', 9)
    pdf.set_text_color(100, 116, 139)
    pdf.cell(70, 5, 'Desarrollador', 0, 1, 'L')
    
    row2_y = start_y + 35
    
    # Rodrigo Criollo (Left, Row 2)
    pdf.set_y(row2_y)
    pdf.set_x(20)
    pdf.line(20, row2_y + 15, 90, row2_y + 15)
    pdf.set_y(row2_y + 17)
    pdf.set_x(20)
    pdf.set_font('Helvetica', 'B', 10)
    pdf.set_text_color(15, 23, 42)
    pdf.cell(70, 5, 'Rodrigo Criollo', 0, 1, 'L')
    pdf.set_x(20)
    pdf.set_font('Helvetica', 'I', 9)
    pdf.set_text_color(100, 116, 139)
    pdf.cell(70, 5, 'Desarrollador', 0, 1, 'L')
    
    # Juan Aguilar (Right, Row 2)
    pdf.set_y(row2_y)
    pdf.set_x(120)
    pdf.line(120, row2_y + 15, 190, row2_y + 15)
    pdf.set_y(row2_y + 17)
    pdf.set_x(120)
    pdf.set_font('Helvetica', 'B', 10)
    pdf.set_text_color(15, 23, 42)
    pdf.cell(70, 5, 'Juan Aguilar', 0, 1, 'L')
    pdf.set_x(120)
    pdf.set_font('Helvetica', 'I', 9)
    pdf.set_text_color(100, 116, 139)
    pdf.cell(70, 5, 'Desarrollador', 0, 1, 'L')

    # Save PDF
    pdf.output("Documento_Entrega_Proyecto.pdf")
    print("PDF creado exitosamente: Documento_Entrega_Proyecto.pdf")

if __name__ == "__main__":
    create_delivery_pdf()
