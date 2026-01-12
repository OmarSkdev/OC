import { useContext } from "react"
import { AuthContext } from "../context/AuthContext"
import { Link, useNavigate } from "react-router-dom"
import { Building2, LogOut } from "lucide-react"

const Navbar = () => {
    const { auth, cerrarSesion } = useContext(AuthContext);
    const navigate = useNavigate();

    const handleLogout = () => {
        cerrarSesion();
        navigate('/');
    };

    // Si no está conectado, no mostramos la barra (o mostramos una versión simple)
    if (!auth.conectado) return null;

    return (
        <nav className="bg-white border-b border-gray-100 sticky top-0 z-50">
            <div className="w-full max-w-(--breakpoint-2xl) mx-auto px-8">
                {/* 1. Un solo contenedor flex con justify-between para separar extremos */}
                <div className="flex justify-between items-center h-20">

                    {/* Lado Izquierdo: Logo y Navegación */}
                    <div className="flex items-center gap-10">
                        <Link to="/proveedores" className="flex items-center gap-2 group">
                            <div className="bg-blue-600 p-2 rounded-lg group-hover:rotate-12 transition-transform">
                                <Building2 className="text-white" size={20} />
                            </div>
                            <span className="font-black text-xl tracking-tighter text-gray-900">
                                COMPRAS<span className="text-blue-600">PRO</span>
                            </span>
                        </Link>

                        {/* Enlaces de navegación al lado del logo */}
                        <div className="hidden md:flex items-center gap-6 border-l pl-8 border-gray-100">
                            <Link to="/proveedores" className="text-sm font-bold text-gray-500 hover:text-blue-600 transition-colors">Proveedores</Link>
                            <Link to="/ordenes" className="text-sm font-bold text-gray-500 hover:text-blue-600 transition-colors">Órdenes</Link>
                        </div>
                    </div>

                    {/* Lado Derecho: Usuario y Salir */}
                    <div className="flex items-center gap-6">
                        <div className="text-right hidden sm:block">
                            <p className="text-xs font-black text-blue-600 uppercase">Conectado como</p>
                            <p className="text-sm font-bold text-gray-900">{auth.name || 'Administrador'}</p>
                        </div>

                        <button 
                            onClick={handleLogout}
                            className="flex items-center gap-2 bg-red-50 text-red-600 px-4 py-2.5 rounded-xl font-bold hover:bg-red-100 transition-all active:scale-95 shadow-sm shadow-red-100"
                        >
                            <LogOut size={18} />
                            <span className="hidden sm:inline">Cerrar Sesión</span>
                        </button>
                    </div>

                </div>
            </div>
        </nav>
    )
}

export default Navbar;