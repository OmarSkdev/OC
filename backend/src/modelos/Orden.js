import mongoose from "mongoose";



const ItemSchema = new mongoose.Schema({
    descripcion: String,
    sku: String,
    cantidad: Number,
    precio: Number
});

const OrdenSchema = new mongoose.Schema(
    {
        proveedor: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "Proveedor",
            required: true,
            index: true
        },
        poNumero: { type: String, unique: true },
        fechaOrden: Date,
        fechaExp: Date,
        direccion: String,
        items: [ItemSchema],
        descuento: Number,
        applyIVA: Boolean,
        total: { type: Number, required: true }, // ¡FALTABA ESTE CAMPO!
        creadoPor: { type: mongoose.Schema.Types.ObjectId, ref: "User" }
        },
        { timestamps: true }    
);

// PO única por usuario
OrdenSchema.index({ poNumero: 1, creadoPor: 1 }, { unique: true });


export default mongoose.model("Orden", OrdenSchema);


