import express from "express";
import Proveedor from "../modelos/Proveedor.js";
import { body, validationResult } from "express-validator";
import checkAuth from "../middleware/authMiddleware.js";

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

//CREAR
router.post("/proveedor", [checkAuth, ...validarProveedor],
    async(req, res) => {
        try {

            const { razonSocial, rut } = req.body;
            // 1. Verificar si ya existe por Razón Social (ignorando mayúsculas/minúsculas)
            const existeNombre = await Proveedor.findOne({
                razonSocial: { $regex: new RegExp(`^${razonSocial}$`, "i")}
            });

            if (existeNombre) {
                return res.status(400).json({message: `El proveedor "${razonSocial}" ya está registrado.`});
            }

            // 2. Verificar también por RUT para mayor seguridad
            const existeRut = await Proveedor.findOne({ rut });
            if (existeRut) {
            return res.status(400).json({ 
                    message: "Ya existe un proveedor con este RUT." 
                });
            }

            const nuevoProveedor = new Proveedor(req.body);
            await nuevoProveedor.save();
            res.status(201).json(nuevoProveedor);            
            
        } catch (error) {
            console.error(error);
            res.status(500).json({ message: "Error del servidor" });            
        }
    }
);

// 2. READ: Listar todas las órdenes (con datos del proveedor)
router.get("/proveedores", checkAuth, async (req , res) => {
    try {
        const proveedores = await Proveedor.find();
        res.json(proveedores);
    } catch (error) {
        res.status(500).json({mensaje: "Error al listar proveedores"})
    }
})

// 3. READ: Obtener una orden por ID
router.get("/proveedor/:id", async (req ,res) => {
    try {
        const proveedor = await Proveedor.findById(req.params.id);
        if (!proveedor) return res.status(404).json({message: "Proveedor no encontrado"});
        res.json(proveedor);
    } catch (error) {
        res.status(500).json({ message: "Error al buscar el proveedor" });
    }
});

// 4. UPDATE: Actualizar estado o datos de la orden
router.put("/proveedor/:id", [checkAuth, ...validarProveedor], async(req, res) => {
    try {
        const actualizado = await Proveedor.findByIdAndUpdate(req.params.id, req.body, { new: true });
        res.json(actualizado);
    } catch (error) {
        res.status(500).json({ message: "Error al actualizar la orden" });
    }
});

// 5. DELETE: Eliminar un proveedor
router.delete("/proveedor/:id", checkAuth ,async (req, res) => {
    try {
        await Proveedor.findByIdAndDelete(req.params.id);
        res.json({ mensaje: "Proveedor eliminado con éxito" })
    } catch (error) {
        res.status(500).json({ message: "Error al eliminar el Proveedor" });
    }
});

export default router;
