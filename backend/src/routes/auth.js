import express from "express";
import User from "../modelos/User.js";
import { body, validationResult } from "express-validator";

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


const router = express.Router();

router.post("/login",
    validarLogin,
    async (req, res) => {  
    const { name, email } = req.body;
    // 1. Validar si el usuario existe (coincidencia de name Y email)
    const user = await User.findOne({ name, email });

    if (!user) {
        return res.status(401).json({message: "Credenciales incorrectas"})
    }
})


export default router;

