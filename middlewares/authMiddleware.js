// middlewares/authMiddleware.js
// 💡 Función: Contiene middlewares para proteger rutas y verificar el rol del usuario.

// Middleware para verificar si hay una sesión activa
export function requiereLogin(req, res, next) {
    if (req.session.usuario || req.session.mantenimiento) {
        // La sesión está activa, continúa
        next()
    } else {
        // No hay sesión, redirige al inicio
        res.redirect("/")
    }
}

// Middleware para verificar si el usuario tiene el rol 'usuario'
export function requiereRolUsuario(req, res, next) {
    // Si la sesión existe Y el rol es 'usuario'
    if (req.session.usuario && req.session.rol === 'usuario') {
        next()
    } else {
        // No es usuario o no está logeado, redirige al login de usuario
        res.redirect("/login-usuario")
    }
}

// Middleware para verificar si el usuario tiene el rol 'mantenimiento'
export function requiereRolMantenimiento(req, res, next) {
    // Si la sesión existe Y el rol es 'mantenimiento'
    if (req.session.mantenimiento && req.session.rol === 'mantenimiento') {
        next()
    } else {
        // No es mantenimiento o no está logeado, redirige al login de mantenimiento
        res.redirect("/login-mantenimiento")
    }
}