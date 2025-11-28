// models/modelReporte.js
// 💡 Función: Define el esquema de Mongoose para los Reportes de SolUTion App, incluyendo nuevos campos de ubicación, fecha y foto.

import mongoose from "mongoose"

const reporteSchema = new mongoose.Schema({
    // --- Campos de Origen (Ya existentes) ---
    titulo: {
        type: String,
        required: true,
        trim: true
    },
    descripcion: {
        type: String,
        required: true,
        trim: true
    },
    id_usuario: { // Referencia al ID del usuario que creó el reporte
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Usuario',
        required: true
    },
    
    // --- Nuevos Campos del Formulario ---
    edificio: {
        type: String,
        required: true,
        trim: true
    },
    salon_lab: {
        type: String,
        required: true,
        trim: true
    },
    fecha_hora_falla: {
        type: Date, // Usamos tipo Date para almacenar fecha y hora
        required: true
    },
    afectados: {
        type: String,
        required: true,
        trim: true
    },
    ruta_foto: { // Almacenará la ruta del archivo subido por Multer
        type: String,
        required: false // La foto es opcional
    },

    // --- Campos de Control ---
    estado: {
        type: String,
        enum: ['Pendiente', 'En Proceso', 'Atendido'],
        default: 'Pendiente'
    },
    fecha_creacion: {
        type: Date,
        default: Date.now
    }
})

export default mongoose.model("Reporte", reporteSchema)