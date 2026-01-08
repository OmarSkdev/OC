import express from "express";
import User from "../modelos/User.js";
import { body, validationResult } from "express-validator";
import jwt from "jsonwebtoken";

const router = express.Router();

const validarLogin = [
    body('name')
        .trim()
        .notEmpty().withMessage('El nombre es obligatorio'),
    body('email')
        .trim()
        .notEmpty().withMessage('El email es obligatorio')
        .isEmail().withMessage('Debe ser un formato de email válido'),

    // Función para capturar y devolver errores de validación
    (req, res, next) => {
        const errors = validationResult(req);
        if (!errors.isEmpty()) {
            return res.status(400).json({ errors: errors.array() });
        }
        next();
    }
]

// Registro de Usuarios
router.post("/registro", validarLogin, async (req ,res) => {
    try {
        const { name, email } = req.body;
        const existe = await User.findOne({ email });
        if (existe) return res.status(404).json({ message: "el usuario ya existe"});

        const nuevoUsuario = new User({ name, email});
        await nuevoUsuario.save();
        res.status(201).json({ message: "Usuario registrado", usuario: nuevoUsuario });
    } catch (error) {
        res.status(500).json({ mensaje: "Error en el registro" });
    }
})



router.post("/login",
    validarLogin,
    async (req, res) => {
    try {
        const { name, email } = req.body;
        // 1. Validar si el usuario existe (coincidencia de name Y email)
        const user = await User.findOne({ name, email });

        if (!user) {
            return res.status(401).json({message: "Credenciales incorrectas"})
        }

        // GENERAR TOKEN
        const token = jwt.sign(
            { id: user._id, email: user._email },
            process.env.JWT_SECRET || 'RadioAM194',
            { expiresIn: "8h"} // Expiracion
        );

        res.json({
            message: "Login exitoso",
            token, //enviamos el Token al cliente
            user: { id: user._id, name: user.name, email: user.email}
        });
        
    } catch (error) {
        res.status(500).json({ message: "Error en el servidor" });
    }   
});



export default router;

