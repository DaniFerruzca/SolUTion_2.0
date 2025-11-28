// models/modelUsuario.js
// 💡 Función: Define el esquema de Mongoose para todos los usuarios.

import mongoose from "mongoose"

const usuarioSchema = new mongoose.Schema({
    nombre: {
        type: String,
        required: true,
        trim: true
    },
    email: { 
        type: String,
        required: true,
        trim: true,
        unique: true
    },
    password: { 
        type: String,
        required: true
    },
    rol: { 
        type: String,
        enum: ['usuario', 'mantenimiento'],
        default: 'usuario'
    },
    // ✅ AQUÍ ESTÁ EL CAMPO NUEVO INTEGRADO:
    foto: { 
        type: String, 
        default: '' 
    } 
})

export default mongoose.model("Usuario", usuarioSchema)