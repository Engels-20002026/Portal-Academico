
const express = require("express");
const bcrypt = require("bcrypt");
const conexion = require("../config/database");

const router = express.Router();

// Registrar un usuario
router.post("/registro", async (req, res) => {
    try {
        const { nombre, usuario, password } = req.body;

        if (!nombre || !usuario || !password) {
            return res.status(400).json({
                mensaje: "Todos los campos son obligatorios."
            });
        }

        if (password.length < 8) {
            return res.status(400).json({
                mensaje: "La contraseña debe tener al menos 8 caracteres."
            });
        }

        const [existentes] = await conexion.execute(
            "SELECT id FROM usuarios WHERE usuario = ?",
            [usuario]
        );

        if (existentes.length > 0) {
            return res.status(409).json({
                mensaje: "Ese nombre de usuario ya está registrado."
            });
        }

        const passwordHash = await bcrypt.hash(password, 10);

        await conexion.execute(
            `INSERT INTO usuarios (nombre, usuario, password)
             VALUES (?, ?, ?)`,
            [nombre, usuario, passwordHash]
        );

        res.status(201).json({
            mensaje: "Usuario registrado correctamente."
        });

    } catch (error) {
        console.error("Error en registro:", error);
        res.status(500).json({
            mensaje: "Error interno del servidor."
        });
    }
});

// Iniciar sesión
router.post("/login", async (req, res) => {
    try {
        const { usuario, password } = req.body;

        if (!usuario || !password) {
            return res.status(400).json({
                mensaje: "Introduce tu usuario y contraseña."
            });
        }

        const [usuarios] = await conexion.execute(
            "SELECT id, nombre, usuario, password, rol FROM usuarios WHERE usuario = ?",
            [usuario]
        );

        if (usuarios.length === 0) {
            return res.status(401).json({
                mensaje: "Credenciales incorrectas."
            });
        }

        const encontrado = usuarios[0];

        const passwordValida = await bcrypt.compare(
            password,
            encontrado.password
        );

        if (!passwordValida) {
            return res.status(401).json({
                mensaje: "Credenciales incorrectas."
            });
        }

        req.session.usuario = {
            id: encontrado.id,
            nombre: encontrado.nombre,
            usuario: encontrado.usuario,
            rol: encontrado.rol
        };

        res.json({
            mensaje: "Inicio de sesión exitoso.",
            usuario: req.session.usuario
        });

    } catch (error) {
        console.error("Error en login:", error);
        res.status(500).json({
            mensaje: "Error interno del servidor."
        });
    }
});

// Consultar sesión actual
router.get("/me", (req, res) => {
    if (!req.session.usuario) {
        return res.status(401).json({
            mensaje: "No hay una sesión activa."
        });
    }

    res.json({
        usuario: req.session.usuario
    });
});

// Cerrar sesión
router.post("/logout", (req, res) => {
    req.session.destroy((error) => {
        if (error) {
            return res.status(500).json({
                mensaje: "No se pudo cerrar la sesión."
            });
        }

        res.clearCookie("connect.sid");

        res.json({
            mensaje: "Sesión cerrada correctamente."
        });
    });
});

module.exports = router;
