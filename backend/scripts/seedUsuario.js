import "dotenv/config";
import conectarDB from "../src/config/db.js";

import User from "../src/modelos/User.js";

const seedUsuario = async () => {
    try {
        // Conectar BD
        await conectarDB(process.env.MONGO_URI); //

        // Limpiar colección (opcional, descomentar si deseas borrar usuarios previos)
        // await User.deleteMany();

        const usuarios = [
            {
                name: "Usuario Administrador", //
                email: "admin@correo.cl"       //
            },
            {
                name: "Soporte Técnico",
                email: "soporte@correo.cl"
            }
        ];

        // Insertar
        await User.insertMany(usuarios);

        console.log("✅ Usuarios cargados correctamente");
        process.exit(0); //

    } catch (error) {
        console.error("❌ Error en seed de usuarios:", error);
        process.exit(1); //
    }
};

seedUsuario();