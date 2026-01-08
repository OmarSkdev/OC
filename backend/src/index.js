import express from "express";
import dotenv from "dotenv";
import cors from "cors";
import conectarDB from "./config/db.js";
import authRoutes from "./routes/auth.js";
import provRoutes from "./routes/proveedores.js";
import ordenRoutes from "./routes/orden.js";

dotenv.config();

const app = express();
// Configuración para permitir que React (puerto 5173) se conecte
app.use(cors({
    origin: 'http://localhost:5173'
}));

const PORT = process.env.PORT || 5000;

// 1️⃣ Middlewares (ANTES de listen)
app.use(express.json()); // Vital para que req.body no llegue vacío

// 2️⃣ Rutas
app.use("/api/auth", authRoutes);
app.use("/api", provRoutes);
app.use("/api", ordenRoutes );

conectarDB();

app.listen(PORT, () => {
  console.log(`Servidor corriendo en el ${PORT}`);
})



