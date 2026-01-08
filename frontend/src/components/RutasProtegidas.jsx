import { useContext } from 'react';
import { Navigate, Outlet } from 'react-router-dom';
import { AuthContext } from '../context/AuthContext';

const RutaProtegida = () => {
    const { auth, cargando } = useContext(AuthContext);

    if (cargando) return 'Cargando...'; // Esperamos a que verifique el token
    // Si no está conectado, redirige al Login
    return auth.conectado ? <Outlet /> : <Navigate to="/" />;
};

export default RutaProtegida;