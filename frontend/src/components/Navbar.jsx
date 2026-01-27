import { useContext } from "react"
import { AuthContext } from "../context/AuthContext"
import { Link, useLocation, useNavigate} from "react-router-dom"
import { Building2, LogOut } from "lucide-react"

const Navbar = () => {
    const { auth, cerrarSesion } = useContext(AuthContext);
    const navigate = useNavigate();
    const location = useLocation();

    const handleLogout = () => {
        cerrarSesion();
        navigate('/');
    };

    // Si no está conectado, no mostramos la barra (o mostramos una versión simple)
    if (!auth.conectado) return null;

    const LinkEstilo = (path) => {
        `text-sm font-black transition-all px-4 py-2 rounded-lg ${
            location.pathname === path 
            ? 'text-blue-600 bg-blue-50'
            : 'text-gray-500 hover:text-blue-600 hover:bg-gray-50'
        }`;
    }

    return (
        <nav className="bg-white/80 backdrop-blur-md border-b border-slate-100 sticky top-0 z-50">
            <div className="max-w-7xl mx-auto px-6 h-20 flex justify-between items-center">
                {/* 1. Un solo contenedor */}
                <div className="flex items-center gap-12">
                    <Link to="/inicio" className="flex items-center gap-3 group">
                        <div className="bg-blue-600 p-2.5 rounded-xl shadow-lg shadow-blue-200 group-hover:scale-110 transition-all">
                            <Building2 className="text-white" size={20} />
                        </div>
                        <span className="font-black text-2xl tracking-tighter text-slate-900">
                            COMPRAS<span className="text-blue-600">PRO</span>
                        </span>
                    </Link>  

                    <div className="hidden lg:flex items-center gap-6">
                            <Link to="/proveedores" className={LinkEstilo('/proveedores')}>
                                Proveedores
                            </Link>
                            <Link to="/ordenes" className={LinkEstilo('/ordenes')}>
                                Órdenes
                            </Link>
                    </div>
                </div>

                <div className="flex items-center gap-4 bg-slate-50 p-1.5 rounded-2xl border border-slate-100">
                    <div className="px-4 py-2 hidden sm:block">
                        <p className="text-[10px] font-black text-blue-500 uppercase 
                            tracking-tighter leading-none">Usuario
                        </p>
                        <p className="text-sm font-bold text-slate-700">
                            {auth.name || 'Admin'}
                        </p>                        
                    </div>
                    <button
                        onClick={handleLogout}
                        className="bg-white text-red-500 p-3 rounded-xl shadow-sm hover:text-white 
                            hover:bg-red-500 transition-all active:scale-90 group"
                        title="Cerrar Sesión"
                    >
                        <LogOut size={20} className="group-hover:-translate-x-1 transition-transform" />
                    </button>
                </div>
            </div>
        </nav>
    );
}

const NavLink = ({ to, label }) => {
    <Link
        to={to}
        className="px-6 py-2.5 rounded-xl text-sm font-bold text-slate-500 
            hover:text-blue-600 hover:bg-blue-50 transition-all"
    >
        {label}
    </Link>
}


export default Navbar;