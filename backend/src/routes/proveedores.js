import express from "express";
import Proveedor from "../modelos/Proveedor.js";
import { body, validationResult } from "express-validator";

const router = express.Router();


const validarProveedor = [
    body("razonSocial").trim().notEmpty().withMessage('El nombre es obligatorio'),
    body("direccion").notEmpty().withMessage('Dirección requerida'),

    // Función para capturar y devolver errores de validación
    (req, res, next) => {
        const errors = validationResult(req);
        if (!errors.isEmpty()) {
            return res.status(400).json({ errors: errors.array() });
        }
        next();
    }
]


router.post("/proveedor", validarProveedor,
    async(req, res) => {
        try {

            const { razonSocial } = req.body;
            const proveedor = await Proveedor.findOne({ razonSocial });

            if (!proveedor) {
                return res.status(401).json({message: "Proveedor No Existe"});
            }

            res.json({ message: "Proveedor encontrado",
                proveedor
            });
            
        } catch (error) {
            console.error(error);
            res.status(500).json({ message: "Error del servidor" });            
        }
    }
);

export default router;
