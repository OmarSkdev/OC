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


router.post("/proveedor", validarProveedor,
    async(req, res) => {
        try {

            const { razonSocial, rut } = req.body;
            const proveedor = await Proveedor.findOne({ 
                $or: [
                    { razonSocial },
                    { rut }
                ]
            });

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
router.put("/proveedor/:id", validarProveedor, async(req, res) => {
    try {
        const proveedorActualizado = await Proveedor.findByIdAndUpdate(
            req.params.id,
            { $set: req.body },
            { new: true }
        );
        if (!proveedorActualizado) return res.status(404).json({ message: "Proveedor no encontrada" });
        res.json(proveedorActualizado);
    } catch (error) {
        res.status(500).json({ message: "Error al actualizar la orden" });
    }
});

// 5. DELETE: Eliminar una orden
router.delete("/proveedor/:id", async (req, res) => {
    try {
        const proveedorEliminado = await Proveedor.findByIdAndDelete(req.params.id);
        if (!proveedorEliminado) return res.status(404).json({ mensaje: "Proveedor no encontrado"});
        res.json({ mensaje: "Orden eliminada con éxito" })
    } catch (error) {
        res.status(500).json({ message: "Error al eliminar el Proveedor" });
    }
});

export default router;
