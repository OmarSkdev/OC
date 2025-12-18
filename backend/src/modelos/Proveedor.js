import mongoose from "mongoose";

const ProveedorSchema = new mongoose.Schema(
    {
        razonSocial: { type: String, required: true, index: true },
        rut: { type: String, required: true, unique: true },
        giro: String,
        email: String,
        telefono: String,
        direccion: String,
        activo: { type: Boolean, default: true },
        creadoPor: { type: mongoose.Schema.Types.ObjectId, ref: "User", index: true }
    },
    { timestamps: true }
);

    // Índice único por usuario + RUT (evita duplicados por empresa)
ProveedorSchema.index({ rut: 1, creadoPor: 1 }, { unique: true });

export default mongoose.model("Proveedor", ProveedorSchema);
