import { useState, useEffect } from "react";
import { useNavigate, useParams, Link } from "react-router-dom"
import clienteAxios from "../api/axios";
import Swal from "sweetalert2";
import { ArrowLeft, Building2, List, Save, ShieldCheck, Plus, Trash2} from "lucide-react"

const EditarOrden = () => {
    const { id } = useParams();
    const navigate = useNavigate();
    const [proveedores, setProveedores] = useState([]);
    const [orden, setOrden] = useState({
        numeroOC: '',
        proveedor: '',
        items: []
    });
    const [itemActual, setItemActual] = useState({ descripcion: '', cantidad: 1, precio: 0 });

    useEffect(() => {
        const cargarDatos = async () => {
            try {
                const token = localStorage.getItem('token');
                const config = { headers: { "x-auth-token": token } };

                // Cargar proveedores y datos de la orden simultáneamente
                const [resProv, resOrden] = await Promise.all([
                    clienteAxios.get('/proveedores', config),
                    clienteAxios.get(`/orden/${id}`, config)
                ]);

                setProveedores(resProv.data);
                // Mapear poNumero del backend a numeroOC del frontend
                setOrden({
                    numeroOC: resOrden.data.poNumero,
                    proveedor: resOrden.data.proveedor._id,
                    items: resOrden.data.items
                });
            } catch (error) {
                Swal.fire('Error', 'No se pudo cargar la orden', 'error');
            }
        };
        cargarDatos();
    }, [id]);

    const agregarItem = () => {
        if (!itemActual.descripcion || itemActual.precio <= 0) return;
        setOrden({ ...orden, items: [...orden.items, { ...itemActual, id: Date.now() }] });
        setItemActual({ descripcion: '', cantidad: 1, precio: 0 });
    };

    // Convierte un número en string con puntos (ej: 10000 -> 10.000)
    const formatearMiles = (valor) => {
        if (valor === null || valor === undefined || isNaN(valor)) return "";
        return new Intl.NumberFormat("es-CL").format(valor);        
    };

    // Limpia el input para que solo acepte números y actualice el estado
    const handleSoloDigito = (valor, callback) => {
    // Elimina todo lo que no sea número
        const soloNumeros = valor.replace(/\D/g, "");
        callback(Number(soloNumeros));
    };

    const calcularTotal = () => {
        const subTotal = orden.items.reduce((acc, item) => acc + (item.cantidad * item.precio), 0);
        const neto = subTotal - (Number(orden.descuento) || 0);
        const iva = orden.esExenta ? 0 : Math.round(neto * 0.19);
        const total = neto + iva;
        return { subTotal, neto, iva, total };
    }

    // Llamamos a la función para obtener las variables que usará el HTML
    const { subTotal, neto, iva, total } = calcularTotal();

    const handleSubmit = async (e) => {
        e.preventDefault()
        // Obtenemos los valores finales para el envío
        const valoresFinales = calcularTotal();
        
        try {
            const token = localStorage.getItem('token');
            const config = { headers: {"x-auth-token": token } };

            //MAPEAMOS los datos con la BD
            const datosEnviar = {
                proveedor: orden.proveedor,
                items: orden.items,
                poNumero: orden.numeroOC,
                // Enviamos los cálculos al backend
                total: total.valoresFinales,
                neto: valoresFinales.neto,
                iva: valoresFinales.iva,
                descuento: orden.descuento
            };

            await clienteAxios.put(`/orden/${id}`, datosEnviar, config);
            Swal.fire('Actualizado', 'La orden se modificó con éxito', 'success');
            navigate("/ordenes");            
        } catch (error) {
            Swal.fire('Error', 'No se pudo actualizar', 'error');
        }
    };

    return (
        <div className='w-full max-w-(--breakpoint-2xl) mx-auto px-8 py-10 bg-gray-50 min-h-screen'>
            <div className="flex items-center gap-4 mb-8">
                <Link to='/ordenes' className="p-2 hover:bg-white rounded-full transition-colors text-gray-500">
                    <ArrowLeft size={24} />    
                </Link>
                <h3 className="text-3xl font-bold text-gray-900">Editar Orden de Compra</h3>
            </div>

            <form onSubmit={handleSubmit} className="space-y-6">
                    {/* Datos Cabecera */}
                <div className="bg-white p-8 rounded-3xl shadow-xl border border-gray-100 grid grid-cols-1 md:grid-cols-2 gap-6">
                    <div className="space-y-2">
                        <label className="text-sm font-bold text-gray-700 flex items-center gap-2">
                            <Building2 size={16} className="text-blue-600" /> Proveedor
                        </label>
                        <select 
                            className="w-full px-4 py-3 bg-gray-50 border border-gray-200 rounded-xl outline-none focus:ring-2 focus:ring-blue-500"
                            value={orden.proveedor}
                            onChange={e => setOrden({...orden, proveedor: e.target.value})}
                            required
                        >
                            <option value="">--Seleccione Opción--</option>
                            {proveedores.map(p => (
                                <option key={p._id} value={p._id}>{p.razonSocial}</option>
                            ))}                            
                        </select>
                    </div>
                    <div className="space-y-2">
                        <label className="text-sm font-bold text-gray-700 flex items-center gap-2">
                            <List size={16} className="text-blue-600" /> N° OC
                        </label>
                        <input
                            className="w-full px-4 py-3 bg-gray-50 border border-gray-200 rounded-xl outline-none focus:ring-2 focus:ring-blue-500"
                            value={orden.numeroOC}
                            onChange={e => setOrden({...orden, numeroOC: e.target.value})}
                            required
                        />
                    </div>
                </div>

                {/* Detalle de Ítems */}
                <div className="bg-white p-8 rounded-3xl shadow-xl border border-gray-100 space-y-6">
                    <div className="grid grid-cols-1 md:grid-cols-12 gap-4 items-end">
                        <div className="md:col-span-6 space-y-1">
                            <span className="text-xs font-bold text-gray-500">Descripción</span>
                            <input 
                                className="w-full px-4 py-2 bg-gray-50 border rounded-lg"
                                value={itemActual.descripcion}
                                onChange={e => setItemActual({...itemActual, descripcion: e.target.value})}
                            />
                        </div>
                        <div className="md:col-span-2 space-y-1">
                            <span className="text-xs font-bold text-gray-500">Cant.</span>
                            <input 
                                type="number"
                                min="1"
                                className="w-full px-4 py-2 bg-gray-50 border rounded-lg outline-none"
                                value={itemActual.cantidad}
                                onChange={e => setItemActual({...itemActual, cantidad: Number(e.target.value)})}
                            />
                        </div>
                        <div className="md:col-span-2 space-y-1">
                            <span className="text-xs font-bold text-gray-500">Precio</span>
                            <input 
                                type="text"
                                className="w-full px-4 py-2 bg-gray-50 border rounded-lg"
                                value={formatearMiles(itemActual.precio)}
                                onChange={e => handleSoloDigito(e.target.value, (v) => setItemActual({...itemActual, precio: v}))}
                            />
                        </div>
                        <button 
                            type="button"
                            onClick={agregarItem}
                            className="md:col-span-2 bg-blue-600 text-white py-2 rounded-lg font-bold hover:bg-blue-700 transition-all flex items-center justify-center gap-2"
                        >
                            <Plus size={18} /> Añadir
                        </button>
                    </div>

                    <table className="w-full text-left mt-4">
                        <thead className="bg-gray-50 text-gray-400 text-xs uppercase font-bold">
                            <tr>
                                <th className="px-4 py-3">Descripción</th>
                                <th className="px-4 py-3 text-right">Cantidad</th>
                                <th className="px-4 py-3 text-right">Precio</th>
                                <th className="px-4 py-3 text-right">Subtotal</th>
                                <th className="px-4 py-3 text-center"></th>
                            </tr>
                        </thead>
                        <tbody className="divide-y">
                            {orden.items.map(item => (
                                <tr key={item.id} className="text-sm">
                                    <td className="px-4 py-3 font-medium">{item.descripcion}</td>
                                    <td className="px-4 py-3 text-right">{item.cantidad}</td>
                                    <td className="px-4 py-3 text-right">${item.precio.toLocaleString('es-CL')}</td>
                                    <td className="px-4 py-3 text-right font-bold">${(item.cantidad * item.precio).toLocaleString('es-CL')}</td>
                                    <td className="px-4 py-3 text-center">
                                        <button onClick={() => eliminarItem(item.id)} className="text-red-500 hover:scale-110 transition-transform"><Trash2 size={16}/></button>
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>

                <div className="flex flex-col md:flex-row gap-8">
                    {/* Sección Notas y Switch de IVA */}
                    <div className="flex-1 bg-white p-8 rounded-3xl shadow-xl border border-gray-100 space-y-6">
                        <div className="flex items-center justify-between border-b pb-4">
                            <h4 className="font-bold text-gray-700 flex items-center gap-2">Configuración y Notas</h4>
                            
                            {/* Switch para Exento de IVA */}
                            <button
                                type="button"
                                onClick={() => setOrden({...orden, esExenta: !orden.esExenta})}
                                className={`flex items-center gap-2 px-4 py-2 rounded-xl font-bold transition-all ${
                                    orden.esExenta 
                                    ? 'bg-amber-100 text-amber-700 border border-amber-200' 
                                    : 'bg-green-100 text-green-700 border border-green-200'
                                }`}
                            >
                                {orden.esExenta ? <ShieldAlert size={18}/> : <ShieldCheck size={18}/>}
                                {orden.esExenta ? 'Orden Exenta de IVA' : 'Orden Afecta a IVA'}
                            </button>
                        </div>

                        <textarea 
                            className="w-full p-4 bg-gray-50 border border-gray-100 rounded-xl h-32 outline-none focus:ring-2 focus:ring-blue-500"
                            placeholder="Notas u observaciones adicionales..."
                            value={orden.notas}
                            onChange={e => setOrden({...orden, notas: e.target.value})}
                        />
                    </div>

                    {/* Resumen de Totales */}
                    <div className="w-full md:w-96 bg-white p-8 rounded-3xl shadow-xl border border-gray-100 space-y-4 h-fit">
                        <div className="flex justify-between text-gray-600">
                            <span>Subtotal ítems:</span>
                            <span className="font-semibold">${subTotal.toLocaleString('es-CL')}</span>
                        </div>
                        
                        <div className="space-y-1 bg-blue-50/50 p-3 rounded-xl border border-blue-100">
                            <label className="text-xs font-bold text-blue-600 uppercase">Descuento Global ($)</label>
                            <input 
                                type="text"
                                className="w-full bg-white border border-blue-200 rounded-lg px-3 py-2 text-right font-bold text-blue-700 outline-none focus:ring-2 focus:ring-blue-400"
                                value={formatearMiles(orden.descuento)}
                                onChange={e => handleSoloDigito(e.target.value, (v) => setOrden({...orden, descuento: v}))}
                            />
                        </div>

                        <div className="flex justify-between font-bold text-gray-900 border-t pt-2">
                            <span>Neto:</span>
                            <span>${neto.toLocaleString('es-CL')}</span>
                        </div>
                        
                        <div className="flex justify-between text-gray-600">
                            <span>IVA (19%):</span>
                            <span className={orden.esExenta ? 'line-through text-gray-400' : ''}>
                                ${iva.toLocaleString('es-CL')}
                            </span>
                        </div>

                        <div className={`flex justify-between text-3xl font-bold border-t pt-4 ${total < 0 ? 'text-red-600' : 'text-blue-600'}`}>
                            <span>Total:</span>
                            <span>${total.toLocaleString('es-CL')}</span>
                        </div>

                        {total < 0 && (
                            <p className="text-xs text-red-500 font-bold animate-pulse text-center">
                                El total no puede ser negativo
                            </p>
                        )}

                        <button 
                            type="submit" 
                            disabled={total < 0}
                            className={`w-full py-4 text-white rounded-2xl font-bold shadow-lg transition-all flex items-center justify-center gap-2 mt-4 ${
                                total < 0 ? 'bg-gray-300 cursor-not-allowed' : 'bg-blue-600 hover:bg-blue-700'
                            }`}
                        >
                            <Save size={20}/> Guardar Orden
                        </button>
                    </div>
                </div>
                
            </form>
        </div>
    );
};


export default EditarOrden;

