// bd/reportesBD.js
// 💡 Función: Implementa las funciones CRUD para Usuarios y Reportes usando Mongoose.
// Actualizado para manejar todos los campos detallados del formulario de reporte.

import Reporte from "../models/modelReporte.js"
import Usuario from "../models/modelUsuario.js"

// --- Funciones de Reportes ---

// 📝 Crea un nuevo reporte (Actualizado para recibir los nuevos campos)
export async function crearReporte({ 
    titulo, 
    descripcion, 
    edificio, 
    salon_lab, 
    fecha_hora_falla, 
    afectados, 
    ruta_foto, // Ruta del archivo subido por Multer
    id_usuario 
}) {
	const nuevoReporte = new Reporte({ 
        titulo, 
        descripcion, 
        edificio, 
        salon_lab, 
        fecha_hora_falla, 
        afectados, 
        ruta_foto, // Se guarda la ruta para mostrar la foto después
        id_usuario 
    })
	const respuestaMongo = await nuevoReporte.save()
	return respuestaMongo
}

// 📚 Muestra todos los reportes, poblando el nombre del usuario
export async function mostrarReportes() {
    // .populate('id_usuario', 'nombre') trae solo el campo 'nombre' del modelo 'Usuario' relacionado.
	const reportes = await Reporte.find().populate('id_usuario', 'nombre').sort({ fecha_creacion: -1 })
	return reportes
}

// 👤 Muestra los reportes de un usuario específico
export async function misReportes(id_usuario) {
	const reportes = await Reporte.find({ id_usuario }).sort({ fecha_creacion: -1 })
	return reportes
}

// ✏️ Actualiza el estado de un reporte (por ID de reporte)
export async function actualizarEstadoReporte({ id_reporte, estado }) {
	const respuestaMongo = await Reporte.findByIdAndUpdate(id_reporte, { estado }, { new: true })
	return respuestaMongo
}


// --- Funciones de Autenticación ---

// 🔍 Busca un usuario por email y rol (para ambos logins)
export async function buscarUsuarioPorEmailYRol({ email, rol }) {
	// Busca en la colección de Usuario usando email Y el rol
    const usuario = await Usuario.findOne({ email, rol })
	return usuario
}