import { useEffect, useState } from "react"
import clienteAxios from "../api/axios";
import { DollarSign, FileText, Users, Clock, AlertCircle, ChevronRight } from "lucide-react";
import { Link } from "react-router-dom";

const Inicio = () => {
    const [stats, setStats] = useState({
        totalDinero: 0,
        cantidadOrdenes: 0,
        totalProveedores: 0,
        ultimasOrdenes: []
    });
    const [cargando, setCargando] = useState(true);
    const [error, setError] = useState(false);

    useEffect(() => {
        const obtenerDatos = async () => {
            try {
                const token = localStorage.getItem('token');
                const config = { headers: { "x-auth-token": token } };
                const [resOrdenes, resProv] = await Promise.all([
                    clienteAxios.get('/ordenes', config),
                    clienteAxios.get('/proveedores', config)
                ]);

                const ordenes = Array.isArray(resOrdenes.data) ? resOrdenes.data : [];
                const proveedores = Array.isArray(resProv.data) ? resProv.data : [];

                setStats({
                    totalDinero: ordenes.reduce((acc, o) => acc + (o.total || 0), 0),
                    cantidadOrdenes: ordenes.length,
                    totalProveedores: proveedores.length,
                    ultimasOrdenes: ordenes.slice(-5).reverse()
                });
            } catch (err) {
                setError(true);
            } finally {
                setCargando(false);
            }
        };
        obtenerDatos();
    }, []);

    if (error) return <ErrorState />;

    return (
        <div className="w-full max-w-7xl mx-auto px-6 py-10 space-y-10 animate-in fade-in duration-500">
            {/* Header con Contexto */}
            <div className="flex justify-between items-end">
                <div>
                    <h1 className="text-4xl font-black text-slate-900 tracking-tight">Panel Principal</h1>
                    <p className="text-slate-500 font-medium mt-1">Bienvenido al sistema de gestión de adquisiciones</p>
                </div>
                <div className="text-right hidden md:block">
                    <p className="text-sm font-bold text-slate-400 uppercase tracking-widest">Hoy</p>
                    <p className="text-lg font-bold text-slate-700">{new Date().toLocaleDateString('es-CL', { day: 'numeric', month: 'long' })}</p>
                </div>
            </div>

            {/* Grid de Tarjetas KPI */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                {cargando ? (
                    <SkeletonCards />
                ) : (
                    <>
                        <StatCard title="Inversión Total" value={`$${stats.totalDinero.toLocaleString('es-CL')}`} icon={DollarSign} color="text-emerald-600" bg="bg-emerald-50" />
                        <StatCard title="Órdenes Emitidas" value={stats.cantidadOrdenes} icon={FileText} color="text-blue-600" bg="bg-blue-50" />
                        <StatCard title="Proveedores" value={stats.totalProveedores} icon={Users} color="text-indigo-600" bg="bg-indigo-50" />
                    </>
                )}
            </div>

            {/* Últimas Órdenes con diseño de lista moderna */}
            <div className="bg-white rounded-[2.5rem] shadow-sm border border-slate-100 p-8">
                <div className="flex justify-between items-center mb-8">
                    <h3 className="text-xl font-bold text-slate-800 flex items-center gap-3">
                        <Clock className="text-blue-600" size={24} /> Actividad Reciente
                    </h3>
                    <Link to="/ordenes" className="text-sm font-bold text-blue-600 hover:underline flex items-center">
                        Ver todo <ChevronRight size={16} />
                    </Link>
                </div>
                
                {cargando ? <SkeletonTable /> : (
                    <div className="overflow-x-auto">
                        <table className="w-full">
                            <thead>
                                <tr className="text-slate-400 text-xs uppercase font-black tracking-widest border-b border-slate-50">
                                    <th className="pb-4 text-left">N° Orden</th>
                                    <th className="pb-4 text-left">Proveedor</th>
                                    <th className="pb-4 text-right">Total</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-slate-50">
                                {stats.ultimasOrdenes.map((orden) => (
                                    <tr key={orden._id} className="group hover:bg-slate-50/50 transition-all">
                                        <td className="py-5 font-bold text-slate-700">#{orden.numeroOrden || '---'}</td>
                                        <td className="py-5 text-slate-600 font-medium">{orden.proveedor?.razonSocial || 'Particular'}</td>
                                        <td className="py-5 text-right font-black text-slate-900">${orden.total?.toLocaleString('es-CL')}</td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                )}
            </div>
        </div>
    );
};

// Sub-componentes para Limpieza de Código
const StatCard = ({ title, value, icon: Icon, color, bg }) => (
    <div className="bg-white p-8 rounded-4xl shadow-sm border border-slate-100 flex items-center gap-6 hover:shadow-xl hover:shadow-slate-200/50 transition-all duration-300">
        <div className={`${bg} ${color} p-5 rounded-2xl`}>
            <Icon size={28} strokeWidth={2.5} />
        </div>
        <div>
            <p className="text-xs font-black text-slate-400 uppercase tracking-widest mb-1">{title}</p>
            <h3 className="text-3xl font-black text-slate-900">{value}</h3>
        </div>
    </div>
);

const SkeletonCards = () => [1,2,3].map(i => (
    <div key={i} className="h-32 bg-slate-100 animate-pulse rounded-[2rem]"></div>
));

const SkeletonTable = () => (
    <div className="space-y-4">
        {[1,2,3,4].map(i => <div key={i} className="h-12 bg-slate-50 animate-pulse rounded-xl"></div>)}
    </div>
);

const ErrorState = () => (
    <div className="flex flex-col items-center justify-center min-h-[60vh] text-center">
        <AlertCircle size={64} className="text-red-500 mb-4 opacity-20" />
        <h2 className="text-2xl font-bold text-slate-800">Ups, algo salió mal</h2>
        <p className="text-slate-500">No pudimos conectar con el servidor.</p>
    </div>
);

export default Inicio;