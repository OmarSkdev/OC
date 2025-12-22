import express from "express";
import Orden from "../modelos/Orden.js";
import Proveedor from "../modelos/Proveedor.js";

const router = express.Router();

router.post("/orden", async (req, res) => {
    try {
        const { proveedor, items, poNumero } = req.body;

        // 1️⃣ Validar proveedor
        const existeProveedor = await Proveedor.findById(proveedor);
        if (!existeProveedor) {
            return res.status(404).json({
                message: "Proveedor no existe"
            });
        }
        //2️⃣ Crear orden

        const orden = await Orden.create({
            ...req.body
        });

        res.json(orden);
        
    } catch (error) {
        console.error(error);
        res.status(500).json({ message: "Error al crear orden" });
    }
});

router.get("/orden", async (req, res) => {
    try {
        const ordenes = await Orden.find()
            .populate("proveedor", "razonSocial rut email")
            .sort({ creadoPor: -1 });
        res.json(ordenes);
            
    } catch (error) {
       res.status(500).json({ message: "Error listando órdenes"}) 
    }
});

export default router;