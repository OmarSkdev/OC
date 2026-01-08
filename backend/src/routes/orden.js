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

        // Calcular Total
        // La fórmula aplicada es: $Total = \sum (cantidad \times precio)$
        const totalCalculado = items.reduce((acu, item) => {
            const precio = Number(item.precio) || 0;
            const cantidad = Number(item.cantidad) || 0;
            return acc + (precio * cantidad);
        }, 0)
        //2️⃣ Crear orden

        const nuevaOrden = new Orden({
            proveedor,
            items,
            poNumero,
            total: totalCalculado,
            creadoPor: req.usuario._id // ID extraído del token JWT
        });

        await nuevaOrden.save();

        res.status(201).json({
            message: 'Orden creada con éxito',
            orden: nuevaOrden
        });        
        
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