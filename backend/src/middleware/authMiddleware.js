import jwt from 'jsonwebtoken';
import User from '../modelos/User.js';

const checkAuth = async (req, res, next) => {
    let token;

    // Verificar si viene el token en los headers (Bearer Token)
    if (req.headers.authorization && req.headers.authorization.startsWith("Bearer")) {
        try {
            token = req.headers.authorization.split(" ")[1];
            const decoded = jwt.verify(token, process.env.JWT_SECRET || "RadioAM194");
            // Buscar al usuario y añadirlo al objeto 'req' (excluyendo el password si existiera)
            req.usuario = await User.findById(decoded.id).select("-__v");

            return next(); // Continuar a la ruta
        } catch (error) {
            return res.status(401).json({ message: "Token no válido o expirado" });
        }
    }

    if (!token) {
        return res.status(401).json({ message: "No hay token, autorización denegada" });
    }
};

export default checkAuth;