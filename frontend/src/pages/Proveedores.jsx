import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Plus, Search, Building2, Mail, Phone, Edit3, Trash2 } from 'lucide-react';
import clienteAxios from '../api/axios';
import Swal from 'sweetalert2';

const Proveedores = () => {
    const [ proveedores, setProveedores ] = useState([]);
    const [busqueda, setBusqueda] = useState("");

    const obtenerProveedores = async () => {
            try {
                // Esta petición ya incluye el token gracias al interceptor de axios
                const {data} = await clienteAxios.get('/proveedores');
                setProveedores(data);
                
            } catch (error) {
                console.error("Error al cargar el Proveedores", error);
            }
    };

    useEffect(() => {
            obtenerProveedores();
    }, []);
    
    const eliminarProveedor = async (id, razonSocial) => {
        const resultado = await Swal.fire({
            title: '¿Eliminar Proveedor',
            text: `Vas a borrar a: ${razonSocial}`,
            icon: 'warning',
            showCancelButton: true,
            confirmButtonColor: '#ef4444',
            cancelButtonColor: '#6b7280',
            confirmButtonText: 'Sí, eliminar',
            cancelButtonText: 'Cancelar'
        });

        if (resultado.isConfirmed) {
            try {
                await clienteAxios.delete(`/proveedor/${id}`);
                setProveedores(proveedores.filter(p => p._id !== id));
                Swal.fire('¡Eliminado!', 'El registro fue borrado.', 'success');
            } catch (error) {
                Swal.fire('Error', 'No se pudo eliminar.', 'error');
            }
        }
    };

    const filtrados = proveedores.filter(p => {
        return p.razonSocial.toLowerCase().includes(busqueda.toLowerCase()) || p.rut.includes(busqueda)
    });

    return (
        <div className='w-full max-w-(--breakpoint-2xl) mx-auto px-20 py-6 space-y-6 bg-gray-50 min-h-screen'>
            {/* Cabecera*/}
            <div className="flex justify-between items-center bg-white p-6 rounded-2xl shadow-sm border border-gray-100">
                <div>
                    <h1 className="text-2xl font-bold text-gray-900">Directorio</h1>
                    <p className="text-gray-500 text-sm">Gestiona la información de tus aliados comerciales</p>
                </div>
                <Link
                    to='/nuevo-proveedor'
                    className='flex items-center gap-2 px-5 py-2.5 bg-blue-600 text-white rounded-xl font-semibold hover:bg-blue-700 transition-all shadow-lg shadow-blue-100'
                >
                    <Plus size={20} />Nuevo Proveedor
                </Link>                
            </div>

            {/*Buscador */}
            <div className="relative max-w-md">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" size={18} />
                <input 
                    type="text"
                    placeholder="Buscar por nombre o RUT..."
                    className="w-full pl-10 pr-4 py-3 bg-white border border-gray-200 rounded-xl focus:ring-2 focus:ring-blue-500 outline-none transition-all shadow-sm"
                    value={busqueda}
                    onChange={(e) => setBusqueda(e.target.value)}
                />
            </div>
            {/* Tabla */}
            <div className="bg-white rounded-2xl shadow-xl border border-gray-100 overflow-hidden">
                <table className="w-full text-left">
                    <thead className="bg-gray-50 border-b border-gray-100">
                        <tr>
                            <th className="px-6 py-4 text-xs font-bold text-gray-400 uppercase">Empresa</th>
                            <th className="px-6 py-4 text-xs font-bold text-gray-400 uppercase">Contacto</th>
                            <th className="px-6 py-4 text-xs font-bold text-gray-400 uppercase text-right">Acciones</th>
                        </tr>
                    </thead>
                    <tbody className="divide-y divide-gray-50">
                        {filtrados.map(p => (
                            <tr key={p._id} className="hover:bg-blue-50/50 transition-colors group">
                                <td className="px-6 py-4">
                                    <div className="flex items-center gap-4">
                                        <div className="h-10 w-10 bg-blue-100 text-blue-600 rounded-lg flex items-center justify-center font-bold">
                                            {p.razonSocial.charAt(0)}
                                        </div>
                                        <div>
                                            <p className="font-bold text-gray-900">{p.razonSocial}</p>
                                            <p className="text-xs text-gray-500 font-mono">{p.rut}</p>
                                        </div>
                                    </div>
                                </td>
                                <td className="px-6 py-4">
                                    <div className="text-sm text-gray-600 space-y-1">
                                        <div className="flex items-center gap-2"><Mail size={14}/> {p.email}</div>
                                        <div className="flex items-center gap-2"><Phone size={14}/> {p.telefono}</div>
                                    </div>
                                </td>
                                <td className="px-6 py-4 text-right space-x-2">
                                    <Link 
                                        to={`/editar-proveedor/${p._id}`}
                                        className="inline-flex p-2 text-blue-600 hover:bg-blue-100 rounded-lg transition-colors"
                                    >
                                        <Edit3 size={18} />
                                    </Link>
                                    <button 
                                        onClick={() => eliminarProveedor(p._id, p.razonSocial)}
                                        className="inline-flex p-2 text-red-600 hover:bg-red-100 rounded-lg transition-colors"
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
                        <Building2 size={48} className="mx-auto mb-2 opacity-20" />
                        <p>No se encontraron proveedores</p>
                    </div>
                )}
            </div>
        </div>
        
    )
}

export default Proveedores;
