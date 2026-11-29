
require("dotenv").config();

const express = require("express");
const cors = require("cors");
const session = require("express-session");
const conexion = require("./config/database");
const authRoutes = require("./routes/auth");
const solicitudesRoutes = require("./routes/solicitudes");

const app = express();
const PORT = process.env.PORT || 3000;

// Permitir comunicación entre el frontend y el backend
app.use(cors({
    origin: [
        "http://localhost:5500",
        "http://127.0.0.1:5500"
    ],
    credentials: true
}));

// Permitir recibir información JSON
app.use(express.json());

// Configuración de sesiones
app.use(session({
    secret: process.env.SESSION_SECRET,
    resave: false,
    saveUninitialized: false,
    cookie: {
        httpOnly: true,
        secure: false,
        sameSite: "lax",
        maxAge: 1000 * 60 * 60 * 2
    }
}));

// Rutas principales
app.get("/", (req, res) => {
    res.json({
        mensaje: "Backend de Portal Académico funcionando correctamente"
    });
});

// Rutas de autenticación
app.use("/api/auth", authRoutes);
app.use("/api/solicitudes", solicitudesRoutes);

// Iniciar servidor
async function iniciarServidor() {
    try {
        const connection = await conexion.getConnection();

        console.log("MySQL conectado correctamente.");

        connection.release();

        app.listen(PORT, () => {
            console.log(`Servidor iniciado en http://localhost:${PORT}`);
        });

    } catch (error) {
        console.error("Error al conectar con MySQL:", error.message);
    }
}

iniciarServidor();
