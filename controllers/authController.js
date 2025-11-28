// controllers/authController.js
// 💡 Función: Lógica de autenticación (Login y Logout) para ambos roles usando Mongoose.

import { buscarUsuarioPorEmailYRol } from '../bd/reportesBD.js'
import bcrypt from 'bcrypt'

// Muestra el formulario de login (Usuario)
export function mostrarLoginUsuario(req, res) {
    res.render("loginUsuario", { mensaje: null })
}

// Maneja el POST del login (Usuario)
export async function loginUsuario(req, res) {
    const { email, password } = req.body
    const usuario = await buscarUsuarioPorEmailYRol({ email, rol: 'usuario' })

    if (usuario && await bcrypt.compare(password, usuario.password)) {
        // Sesión exitosa
        req.session.usuario = { 
            id: usuario._id, 
            nombre: usuario.nombre, 
            email: usuario.email,
            foto: usuario.foto  // 👈 AGREGA ESTA LÍNEA AQUÍ
        }
        
        req.session.rol = 'usuario'
        res.redirect("/formulario-reporte") 
        
    } else {
        res.render("loginUsuario", { mensaje: "Credenciales de Usuario incorrectas" })
    }
}

// Muestra el formulario de login (Mantenimiento)
export function mostrarLoginMantenimiento(req, res) {
    res.render("loginMantenimiento", { mensaje: null })
}

// Maneja el POST del login (Mantenimiento)
export async function loginMantenimiento(req, res) {
    const { email, password } = req.body
    const personal = await buscarUsuarioPorEmailYRol({ email, rol: 'mantenimiento' })

    // Validamos la contraseña
    if (personal && await bcrypt.compare(password, personal.password)) {
        // Sesión exitosa
        req.session.mantenimiento = { 
            id: personal._id, 
            nombre: personal.nombre, 
            email: personal.email,
            foto: personal.foto // 👈 ¡CLAVE AÑADIDA!
        }
        req.session.rol = 'mantenimiento'
        res.redirect("/reportes-recibidos") // Redirige a la zona de mantenimiento
    } else {
        res.render("loginMantenimiento", { mensaje: "Credenciales de Mantenimiento incorrectas" })
    }
}

// Cierra la sesión (para ambos roles)
export function cerrarSesion(req, res) {
    req.session.destroy(err => {
        if (err) {
            console.error("Error al cerrar sesión:", err)
        }
        res.clearCookie("solUTion_session")
        res.redirect("/")
    })
}