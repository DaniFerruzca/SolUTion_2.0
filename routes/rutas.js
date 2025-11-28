// routes/rutas.js

import { Router } from "express"
import multer from 'multer' 
import bcrypt from 'bcryptjs'
import Usuario from '../models/modelUsuario.js' 
import * as authController from "../controllers/authController.js"
import * as reportesController from "../controllers/reportesController.js"
import { requiereLogin, requiereRolUsuario, requiereRolMantenimiento } from "../middlewares/authMiddleware.js"

const router = Router()

// --- CONFIGURACIÓN DE MULTER ---
// Define dónde y cómo se guardan los archivos
const storage = multer.diskStorage({
    destination: (req, file, cb) => {
        cb(null, 'public/uploads/') 
    },
    filename: (req, file, cb) => {
        // Genera nombre único con fecha + extensión original
        const ext = file.originalname.split('.').pop()
        cb(null, Date.now() + '-' + file.fieldname + '.' + ext)
    }
})

// Filtros de archivo (solo imágenes y límite de peso)
const upload = multer({ 
    storage: storage,
    limits: { fileSize: 5 * 1024 * 1024 }, // 5MB
    fileFilter: (req, file, cb) => {
        if (file.mimetype.startsWith('image/')) {
            cb(null, true)
        } else {
            cb(new Error('Tipo de archivo no permitido. Solo se aceptan imágenes.'), false)
        }
    }
})


// --- RUTAS PÚBLICAS Y AUTENTICACIÓN ---

// Inicio (Redirección inteligente según rol)
router.get("/", function(req, res){
    if (req.session.rol === 'usuario') return res.redirect("/formulario-reporte")
    if (req.session.rol === 'mantenimiento') return res.redirect("/reportes-recibidos")

    res.render("home", { titulo: "Bienvenido a SolUTion App" })
})

// Login Usuario
router.get("/login-usuario", authController.mostrarLoginUsuario)
router.post("/login-usuario", authController.loginUsuario)

// Login Mantenimiento
router.get("/login-mantenimiento", authController.mostrarLoginMantenimiento)
router.post("/login-mantenimiento", authController.loginMantenimiento)

// Cerrar Sesión
router.get("/logout", authController.cerrarSesion)


// --- RUTAS DE USUARIO (PROTEGIDAS) ---

// Formulario de Reporte
router.get("/formulario-reporte", requiereRolUsuario, reportesController.mostrarFormularioReporte)

// Procesar Reporte (con subida de imagen)
router.post(
    "/formulario-reporte", 
    requiereRolUsuario, 
    upload.single('foto'), 
    reportesController.enviarReporte
)

// Listado de reportes del usuario
router.get("/mis-reportes", requiereRolUsuario, reportesController.mostrarMisReportes)


// --- RUTAS DE MANTENIMIENTO (PROTEGIDAS) ---

// Ver reportes asignados
router.get("/reportes-recibidos", requiereRolMantenimiento, reportesController.verReportesRecibidos)

// Cambiar estado de un reporte
router.post("/actualizar-estado", requiereRolMantenimiento, reportesController.actualizarEstado)


// --- RUTAS COMUNES (PERFIL Y CONFIGURACIÓN) ---

// Ver Perfil
router.get("/perfil", requiereLogin, reportesController.mostrarPerfil)

// Cambiar Contraseña
// routes/rutas.js (parte final)

// Cambiar Contraseña (Modo AJAX / JSON)
// routes/rutas.js

// Cambiar Contraseña (AJAX) - CORREGIDO
router.post('/cambiar-password', requiereLogin, async (req, res) => {
    try {
        const { currentPassword, newPassword, confirmPassword } = req.body;
        
        // 🔍 CORRECCIÓN AQUÍ:
        // Buscamos '.id' en lugar de '._id'
        // Y miramos tanto en 'usuario' como en 'mantenimiento' por si acaso.
        const userId = req.session.usuario?.id || req.session.mantenimiento?.id; 

        if (!userId) {
             // Si llega aquí, imprime en consola para depurar
             console.log("Sesión actual:", req.session);
             return res.json({ success: false, message: "Sesión caducada. Recarga la página." });
        }

        // 1. Validar coincidencia
        if (newPassword !== confirmPassword) {
            return res.json({ success: false, message: "Las nuevas contraseñas no coinciden." });
        }

        // 2. Buscar usuario
        // IMPORTANTE: Aquí usamos 'Usuario' porque es el modelo que importaste.
        // Si el login es de mantenimiento, deberías buscar en su propia colección si es distinta.
        // Asumiremos por ahora que es un Usuario.
        const usuario = await Usuario.findById(userId);
        
        if (!usuario) {
            return res.json({ success: false, message: "Usuario no encontrado." });
        }

        // 3. Verificar password actual
        const esCorrecta = await bcrypt.compare(currentPassword, usuario.password);
        if (!esCorrecta) {
            return res.json({ success: false, message: "La contraseña actual es incorrecta." });
        }

        // 4. Guardar nueva
        const salt = await bcrypt.genSalt(10);
        usuario.password = await bcrypt.hash(newPassword, salt);
        await usuario.save();

        // 5. Éxito
        res.json({ success: true, message: "¡Contraseña actualizada correctamente!" });

    } catch (error) {
        console.error("Error cambio pass:", error);
        res.status(500).json({ success: false, message: "Error interno del servidor." });
    }
});

// routes/rutas.js

// ... (tus otras rutas)

// routes/rutas.js (Modificación: Cambiar Foto de Perfil)

// --- CAMBIAR FOTO DE PERFIL ---
router.post('/cambiar-foto-perfil', requiereLogin, upload.single('fotoPerfil'), async (req, res) => {
    try {
        // 1. Determinar el ID del usuario logeado y si es 'usuario' o 'mantenimiento'
        const userId = req.session.usuario?.id || req.session.mantenimiento?.id;
        const rol = req.session.rol; // 'usuario' o 'mantenimiento'
        
        if (!req.file) {
             return res.send('<script>alert("Debes seleccionar una imagen"); window.history.back();</script>');
        }

        // 2. Buscar y actualizar el usuario
        // Como todos los roles usan el mismo modelo 'Usuario', solo usamos findById
        const usuario = await Usuario.findById(userId);
        
        if (usuario) {
            // Guardamos el nombre del nuevo archivo
            usuario.foto = req.file.filename; 
            await usuario.save();
            
            // 3. Actualizamos la sesión activa para que se vea reflejado al instante
            if (rol === 'usuario') {
                req.session.usuario.foto = req.file.filename;
            } else if (rol === 'mantenimiento') {
                // ESTO ES CLAVE: Actualizar la propiedad de la sesión de mantenimiento
                req.session.mantenimiento.foto = req.file.filename; 
            }
        }

        res.redirect('/perfil');

    } catch (error) {
        console.error("Error al subir foto de perfil:", error);
        res.status(500).send("Error interno al subir la imagen.");
    }
});

export default router