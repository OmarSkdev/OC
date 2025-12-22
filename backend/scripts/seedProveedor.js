import "dotenv/config";
import mongoose from "mongoose";
import conectarDB from "../src/config/db.js"
import Proveedor from "../src/modelos/Proveedor.js";


const seedProveedores = async () => {
    try {
        // Conectar BD
        await conectarDB(process.env.MONGO_URI);

        // Limpiar colección
        //await Proveedor.deleteMany();
        const proveedores = [
        {
            razonSocial: "Proveedor Uno SPA",
            rut: "76.123.456-7",
            giro: "Venta de insumos eléctricos",
            email: "contacto@proveedoruno.cl",
            telefono: "+56 9 1111 1111",
            direccion: "Av. Providencia 123",
            activo: true
        },
        {
            razonSocial: "Proveedor Dos Ltda",
            rut: "77.987.654-3",
            giro: "Materiales de construcción",
            email: "ventas@proveedordos.cl",
            telefono: "+56 9 2222 2222",
            direccion: "Av. Apoquindo 456",
            activo: true
        }
        ];
        // Insertar
        await Proveedor.insertMany(proveedores);

        console.log("✅ Proveedores cargados correctamente");
        process.exit(0);        

    } catch (error) {
       console.error("❌ Error en seed:", error);
         process.exit(1); 
    }
};

seedProveedores();