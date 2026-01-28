import express from "express";
import Orden from "../modelos/Orden.js";
import Proveedor from "../modelos/Proveedor.js";
import checkAuth from "../middleware/authMiddleware.js"

const router = express.Router();

router.post("/orden", checkAuth, async (req, res) => {
    try {
        const { proveedor, items } = req.body;

        // Siempre calculamos el último aquí para evitar duplicados si dos personas guardan a la vez
        const ultimaOrden = await Orden.findOne().sort({ poNumero: -1 });

        const ultimoNumeroValido = ultimaOrden ? Number(ultimaOrden.poNumero) : 0;
        const nuevoNumero = ultimoNumeroValido + 1;

        // 1️⃣ Validar proveedor
        const existeProveedor = await Proveedor.findById(proveedor);
        if (!existeProveedor) {
            return res.status(404).json({
                message: "Proveedor no existe"
            });
        }

        

        // Calcular Total
        // La fórmula aplicada es: $Total = \sum (cantidad \times precio)$
        const totalCalculado = items.reduce((acc, item) => {
            const precio = Number(item.precio) || 0;
            const cantidad = Number(item.cantidad) || 0;
            return acc + (precio * cantidad);
        }, 0)
        //2️⃣ Crear orden

        const nuevaOrden = new Orden({
            proveedor,
            items,
            poNumero: nuevoNumero,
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

router.get("/ordenes", async (req, res) => {
    try {
        const ordenes = await Orden.find()
            .populate("proveedor", "razonSocial rut email")
            .sort({ creadoPor: -1 }); // Ordenar por fecha de creación
        res.json(ordenes);
            
    } catch (error) {
       res.status(500).json({ message: "Error listando órdenes"}) 
    }
});

router.put("/orden/:id", checkAuth, async (req, res) => {
    try {
        const { proveedor, items, poNumero } = req.body;

        // Recalcular Total en el servidor por seguridad
        const calcularTotal = items.reduce((acc, item) => {
            return acc + (Number(item.precio) * Number(item.cantidad));
        }, 0);

        const ordenActualizada = await Orden.findByIdAndUpdate(req.params.id, 
            { proveedor, items, poNumero, total: calcularTotal },
            { new: true }
        );

        res.json({ message: 'Orden actualizada', orden: ordenActualizada });
    } catch (error) {
        res.status(500).json({ message: "Error al actualizar" });
    }
});

// Ruta para obtener UNA sola orden por ID (necesaria para el formulario de edición)
router.get("/orden/:id", checkAuth, async (req, res) => {
    try {
        const orden = await Orden.findById(req.params.id).populate("proveedor");
        res.json(orden)
    } catch (error) {
        res.status(404).json({ message: "Orden no encontrada" });
    }
})

//Obtener el correlativo sugerido
router.get("/siguiente-numero", checkAuth, async (req, res) => {
    try {
        //  Buscar la última orden para obtener el número más alto
        const ultimaOrden = await Orden.findOne().sort({ poNumero: -1 });

        // Definir el nuevo número (si no hay órdenes, empezamos en 1)
        const actual = ultimaOrden ? Number(ultimaOrden.poNumero) : 0;
        res.json({siguiente: actual + 1 });
    } catch (error) {
        res.status(500).json({ message: "Error al calcular el correlativo" });
    }
})

export default router;