import { createContext, useEffect, useState } from "react";
import clienteAxios from "../api/axios";

// Aquí manejaremos el inicio de sesión basado en tu backend que requiere name y email.
export const AuthContext = createContext();

export const AuthProvider = ({ children }) => {
    const [ auth, setAuth ] = useState({});
    const [ cargando, setCargando ] = useState(true);

    useEffect(() => {
        const autenticarUsuario = async () => {
            const token = localStorage.getItem('token');
            if (!token) {
                setCargando(false);
                return;
            }

            try {
                // Aquí podrías tener una ruta /perfil en el backend para validar el token
                // Por ahora, asumimos que el token es válido si existe
                setAuth({ conectado: true});
            } catch (error) {
                setAuth({});
            };
            setCargando(false);
        };
        autenticarUsuario();
    }, []);

    const login = async (datos) => {
        try {
            const {data} = await clienteAxios.post('/auth/login', datos);
            localStorage.setItem('token', data.token); //guardamos el token generado
            setAuth({
                    ...data.user,
                    conectado: true
                });
            return {error: false};
        } catch (error) {
            return { error: true, msg: error.response?.data?.message || 'Error al conectar' };
        }
    };

    const cerrarSesion = () => {
        localStorage.removeItem('token');
        setAuth({});
        // Opcional: puedes usar window.location.href = '/' para un reset total
    }

    return (
        <AuthContext.Provider value={{ auth, setAuth, login, cargando, cerrarSesion}}>
            {children}
        </AuthContext.Provider>
    );
}