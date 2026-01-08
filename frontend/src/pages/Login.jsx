import { useContext, useEffect, useState } from "react"
import { useNavigate } from "react-router-dom"
import { AuthContext } from "../context/AuthContext";
import { Button, Field, Input, Label } from "@headlessui/react";
import { Lock, Mail, User } from "lucide-react"
import Swal from "sweetalert2";

const Login = () => {
    const [name, setName] = useState('');
    const [email, setEmail] = useState('');

    // 1. Cargando LOCAL: Para el botón del formulario
    const [cargandoBtn, setCargandoBtn] = useState(false);
    const { login, auth, cargando: cargandoAuth } = useContext(AuthContext);

    const navigate = useNavigate()

    // ✅ Tu fragmento: Redirigir si ya hay una sesión activa
    useEffect(() => {
        if (!cargandoAuth && auth.conectado) {
            navigate
            ('/proveedores');
        }
    }, [auth, cargandoAuth, navigate]);

    const handleSubmit = async (e) => {
        e.preventDefault();
        setCargandoBtn(true);

        const resultado = await login({ name, email});

        if(resultado.error) {
            Swal.fire('Error', resultado.msg, 'error');
            setCargandoBtn(false);
        } else {
            navigate('/proveedores');
        }
    };

    return (
        <div className="min-h-screen flex items-center justify-center bg-gray-50 px-4">
            <div className="max-w-md w-full space-y-8 bg-white p-10 rounded-2xl shadow-xl border border-gray-100">
                {/* Encabezado */}
                <div className="text-center">
                    <div className="mx-auto h-12 w-12 bg-blue-600 rounded-lg flex items-center justify-center shadow-lg shadow-blue-200">
                        <Lock className="text-white" size={24} />
                    </div>
                    <h2 className="mt-6 text-3xl font-extrabold text-gray-900">Bienvenido</h2>
                    <p className="mt-2 text-sm text-gray-500">Ingresa tus credenciales para continuar</p>
                </div>
                <form onSubmit={handleSubmit} className="mt-8 space-y-6">
                    <div className="space-y-4">
                        {/* Campo Nombre */}
                        <Field>
                            <Label className="block text-sm font-medium text-gray-700 mb-1">
                                Nombre de Usuario
                            </Label>
                            <div className="relative">
                                <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-gray-400">
                                    <User size={24} />
                                </div>
                                <Input 
                                    type="text"
                                    required
                                    className="block w-full pl-10 pr-3 py-2.5 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 bg-gray-50 transition-all outline-none"
                                    placeholder="Ej: Juan Perez"
                                    value={name}
                                    onChange={e => setName(e.target.value)}
                                />
                            </div>
                        </Field>
                        {/* Campo Email */}
                        <Field>                            
                            <Label className="block text-sm font-medium text-gray-700 mb-1">
                                Email
                            </Label>    
                            <div className="relative">
                                <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-gray-400">
                                    <Mail size={24} />
                                </div>
                                <Input
                                    type="email"
                                    required
                                    className="block w-full pl-10 pr-3 py-2.5 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 bg-gray-50 transition-all outline-none"
                                    placeholder="correo@ejemplo.com"
                                    value={email}
                                    onChange={e => setEmail(e.target.value)}
                                />
                            </div>                             
                        </Field>
                    </div>
                    <Button
                        type="submit"
                        disabled={cargandoBtn}
                        className={`w-full flex justify-center py-3 px-4 border 
                            border-transparent rounded-lg shadow-sm text-sm 
                            font-semibold text-white bg-blue-600
                            hover:bg-blue-700 focus:outline-none 
                            focus:ring-2 focus:ring-offset-2 
                            focus:ring-blue-500 transition-colors ${cargandoBtn ? 'opacity-70 cursor-not-allowed' : ''}`}
                    >
                        {cargandoBtn ? 'Iniciando sesión...' : 'Entrar al Sistema'}
                    </Button>
                </form>
            </div>
        </div>
    );
};

export default Login;