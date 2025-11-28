import express from "express"
import session from "express-session"
import 'dotenv/config'
import rutas from "./routes/rutas.js"
import conectarBD from "./bd/db.js"

const app = express()

async function conexion(){
	await conectarBD()
}
conexion()

// Middlewares
app.use(express.urlencoded({extended:true}))
app.use(express.json()) // <--- ESTA ES LA LÍNEA NUEVA NECESARIA PARA JSON
app.set("view engine", "ejs")
app.set('views', './views')

app.use(express.static('public')) 

// Configuración de Sesión
app.use(session({
	secret: process.env.SECRET_SESSION,
	name: "solUTion_session",
	resave: false,
	saveUninitialized: false,
	cookie: {
		secure: false,
		maxAge: 1000 * 60 * 60 * 24 
	}
}))

app.use("/", rutas)

const PORT = process.env.PORT || 3000
app.listen(PORT, function (){
	console.log("Aplicación SolUTion App en http://localhost:"+PORT)
})