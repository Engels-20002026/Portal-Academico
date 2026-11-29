
const express = require("express");
const conexion = require("../config/database");

const router = express.Router();

// Verificar que el usuario haya iniciado sesión
function verificarSesion(req, res, next) {
    if (!req.session.usuario) {
        return res.status(401).json({
            mensaje: "Debes iniciar sesión para realizar esta operación."
        });
    }

    next();
}

// Registrar una solicitud
router.post("/", verificarSesion, async (req, res) => {
    try {
        const {
            nombre_completo,
            correo,
            telefono,
            matricula,
            carrera,
            motivo
        } = req.body;

        if (
            !nombre_completo ||
            !correo ||
            !matricula ||
            !carrera ||
            !motivo
        ) {
            return res.status(400).json({
                mensaje: "Completa todos los campos obligatorios."
            });
        }

        const correoValido = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(correo);

        if (!correoValido) {
            return res.status(400).json({
                mensaje: "Introduce un correo electrónico válido."
            });
        }

        const [resultado] = await conexion.execute(
            `INSERT INTO solicitudes
            (usuario_id, nombre_completo, correo, telefono, matricula, carrera, motivo)
            VALUES (?, ?, ?, ?, ?, ?, ?)`,
            [
                req.session.usuario.id,
                nombre_completo.trim(),
                correo.trim(),
                telefono || null,
                matricula.trim(),
                carrera.trim(),
                motivo.trim()
            ]
        );

        res.status(201).json({
            mensaje: "Solicitud registrada correctamente.",
            solicitudId: resultado.insertId
        });

    } catch (error) {
        console.error("Error al registrar solicitud:", error);

        res.status(500).json({
            mensaje: "No fue posible registrar la solicitud."
        });
    }
});

// Consultar las solicitudes del usuario autenticado
router.get("/", verificarSesion, async (req, res) => {
    try {
        const [solicitudes] = await conexion.execute(
            `SELECT id, nombre_completo, correo, telefono,
                    matricula, carrera, motivo, fecha_registro
             FROM solicitudes
             WHERE usuario_id = ?
             ORDER BY fecha_registro DESC`,
            [req.session.usuario.id]
        );

        res.json(solicitudes);

    } catch (error) {
        console.error("Error al consultar solicitudes:", error);

        res.status(500).json({
            mensaje: "No fue posible consultar las solicitudes."
        });
    }
});

module.exports = router;
