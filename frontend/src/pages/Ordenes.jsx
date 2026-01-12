import { useEffect, useState } from "react"
import clienteAxios from "../api/axios";
import Swal from 'sweetalert2'
import { Link } from 'react-router-dom';
import { Plus, Search, FileText, Calendar, Trash2, Eye, Filter, Printer } from "lucide-react";
import { generarPDF } from "../utils/generarPDF";

const Ordenes = () => {
    const [ordenes, setOrdenes] = useState([]);
    const [busqueda, setBusqueda] = useState("");

    //  ESTADOS PARA EL RANGO DE FECHAS
    const [fechaInicio, setFechaInicio] = useState("");
    const [fechaFin, setFechaFin] = useState("");

    const obtenerOrdenes = async () => {
        try {
            const { data } = await clienteAxios.get('/ordenes');
            setOrdenes(data);
        } catch (error) {
            console.error("Error al cargar las órdenes", error);
        }
    };

    useEffect(() => {
        obtenerOrdenes();
    }, []);

    const eliminarOrden = async (id, numero) => {
        const resultado = await Swal.fire({
            title: '¿Eliminar Orden?',
            text: `Vas a borrar la OC N°: ${numero}`,
            icon: 'warning',
            showCancelButton: true,
            confirmButtonColor: '#ef4444',
            confirmButtonText: 'Sí, eliminar',
            cancelButtonText: 'Cancelar'
        });

        if (resultado.isConfirmed) {
            try {
                await clienteAxios.delete(`/ordenes/${id}`);
                setOrdenes(ordenes.filter(o => o._id !== id));
                Swal.fire('¡Eliminado!', 'La orden fue borrada.', 'success');
            } catch (error) {
                Swal.fire('Error', 'No se pudo eliminar.', 'error');
            }
        }
    };

    const formatearMiles = (n) => n ? new Intl.NumberFormat("es-CL").format(n) : "0";

    // LÓGICA DE FILTRADO COMBINADA
    const filtrados = ordenes.filter(o => {
        
        const valorOC = (o.poNumero || o.numeroOC || "").toString().toLowerCase();
        const valorProveedor = (o.proveedor?.razonSocial || "").toLowerCase();
        const terminoBusqueda = busqueda.toLowerCase();
        
        const fechaOrden = new Date(o.createdAt).toISOString().split('T')[0];
        
        const coincideBusqueda = 
            valorOC.includes(terminoBusqueda) || valorProveedor.includes(terminoBusqueda);

        const coincideFecha = 
            (!fechaInicio || fechaOrden >= fechaInicio) && 
            (!fechaFin || fechaOrden <= fechaFin);

        return coincideBusqueda && coincideFecha;
    });

    return (
        <div className='w-full max-w-(--breakpoint-2xl) mx-auto px-8 py-6 space-y-6 bg-gray-50 min-h-screen'>
            {/* Cabecera */}
            <div className="flex justify-between items-center bg-white p-6 rounded-2xl shadow-sm border border-gray-100">
                <div>
                    <h1 className="text-2xl font-bold text-gray-900">Ordenes de Compra</h1>
                    <p className="text-gray-500 text-sm">Historial y seguimiento de adquisiciones</p>
                </div>
                <Link
                    to='/nueva-orden'
                    className='flex items-center gap-2 px-5 py-2.5 bg-blue-600 text-white rounded-xl font-semibold hover:bg-blue-700 transition-all shadow-lg'
                >
                    <Plus size={20} /> Generar OC
                </Link>                
            </div>

            {/* Buscador */}
            <div className="relative max-w-md">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" size={18} />
                <input 
                    type="text"
                    placeholder="Buscar por N° OC o Proveedor..."
                    className="w-full pl-10 pr-4 py-3 bg-white border border-gray-200 rounded-xl focus:ring-2 focus:ring-blue-500 outline-none shadow-sm"
                    value={busqueda}
                    onChange={(e) => setBusqueda(e.target.value)}
                />
            </div>
            <div className="md:col-span-3 flex items-center gap-2">
                <span className="text-xs font-bold text-gray-400 uppercase">Desde</span>
                <input 
                    type="date" 
                    className="w-full px-3 py-2 bg-gray-50 border border-gray-200 rounded-xl text-sm"
                    value={fechaInicio}
                    onChange={(e) => setFechaInicio(e.target.value)}
                />
            </div>
            <div className="md:col-span-3 flex items-center gap-2">
                    <span className="text-xs font-bold text-gray-400 uppercase">Hasta</span>
                    <input 
                        type="date" 
                        className="w-full px-3 py-2 bg-gray-50 border border-gray-200 rounded-xl text-sm"
                        value={fechaFin}
                        onChange={(e) => setFechaFin(e.target.value)}
                    />
            </div>
            <div className="md:col-span-1 flex items-center justify-end">
                    <button 
                        onClick={() => {setFechaInicio(""); setFechaFin(""); setBusqueda("");}}
                        className="p-2 text-gray-400 hover:text-blue-600 transition-colors"
                        title="Limpiar filtros"
                    >
                        <Filter size={20} />
                    </button>
            </div>
            
            {/* Tabla de Ordenes */}
            <div className="bg-white rounded-2xl shadow-xl border border-gray-100 overflow-hidden">
                <table className="w-full text-left">
                    <thead className="bg-gray-50 border-b border-gray-100">
                        <tr>
                            <th className="px-6 py-4 text-xs font-bold text-gray-400 uppercase">Documento</th>
                            <th className="px-6 py-4 text-xs font-bold text-gray-400 uppercase">Proveedor</th>
                            <th className="px-6 py-4 text-xs font-bold text-gray-400 uppercase">Fecha</th>
                            <th className="px-6 py-4 text-xs font-bold text-gray-400 uppercase text-right">Total</th>
                            <th className="px-6 py-4 text-xs font-bold text-gray-400 uppercase text-right">Acciones</th>
                        </tr>
                    </thead>
                    <tbody className="divide-y divide-gray-50">
                        {filtrados.map(o => (
                            <tr key={o._id} className="hover:bg-blue-50/50 transition-colors">
                                <td className="px-6 py-4">
                                    <div className="flex items-center gap-3">
                                        <div className="p-2 bg-blue-100 text-blue-600 rounded-lg">
                                            <FileText size={18} />
                                        </div>
                                        <span className="font-bold text-gray-900">OC-{o.poNumero || o.numeroOC}</span>
                                    </div>
                                </td>
                                <td className="px-6 py-4">
                                    <span className="text-sm font-medium text-gray-700">
                                        {o.proveedor?.razonSocial || 'N/A'}
                                    </span>
                                </td>
                                <td className="px-6 py-4 text-sm text-gray-500">
                                    <div className="flex items-center gap-2">
                                        <Calendar size={14}/> 
                                        {new Date(o.createdAt).toLocaleDateString('es-CL')}
                                    </div>
                                </td>
                                <td className="px-6 py-4 text-right">
                                    <div className="flex flex-col">
                                        <span className="font-bold text-blue-600">${formatearMiles(o.total)}</span>
                                        <span className="text-[10px] text-gray-400 uppercase font-bold">
                                            {o.esExenta ? 'Exenta' : 'Afecta'}
                                        </span>
                                    </div>
                                </td>
                                <td className="px-6 py-4 text-right space-x-2">
                                    <Link
                                        to={`/editar-orden/${o._id}`} // Ruta dinámica con el ID de la orden
                                        className="p-2 text-gray-400 hover:text-blue-600 inline-block hover:bg-blue-50 rounded-lg transition-all"
                                    >
                                        <Eye />
                                    </Link>

                                    <button
                                        onClick={() => generarPDF(o)}
                                        className="-2 text-gray-400 hover:text-green-600 hover:bg-green-50 rounded-lg transition-all"
                                        title="Imprimir PDF"       
                                    >
                                        <Printer size={18} />
                                    </button>

                                    <button 
                                        onClick={() => eliminarOrden(o._id, o.numeroOC)}
                                        className="p-2 text-gray-400 hover:text-red-600 hover:bg-red-50 rounded-lg transition-all"
                                    >
                                        <Trash2 size={18} />
                                    </button>
                                </td>
                            </tr>
                        ))}
                    </tbody>
                </table>
                {filtrados.length === 0 && (
                    <div className="py-20 text-center text-gray-400">
                        <FileText size={48} className="mx-auto mb-2 opacity-20" />
                        <p>No se encontraron órdenes de compra</p>
                    </div>
                )}
            </div>
        </div>
    );
};

export default Ordenes;