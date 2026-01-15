import { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom"
import { ArrowLeft, Save } from "lucide-react"
import clienteAxios from "../api/axios";
import Swal from "sweetalert2";
import { formatearRut, validarRut } from "../utils/validaciones";


const EditarProveedor = () => {
    const { id } = useParams(); // Obtenemos el ID de la URL 
    const navigate = useNavigate();

    const [proveedor, setProveedor] = useState({
        razonSocial: '',
        rut: '',
        giro: '',
        email: '',
        telefono: '',
        direccion: ''
    });

    // 1. Cargar datos del proveedor al iniciar
    useEffect(() => {
        const obtenerProveedor = async () => {
            try {
                const token = localStorage.getItem('token');
                const config = { headers: { "x-auth-token": token } };

                const { data } = await clienteAxios.get(`/proveedor/${id}`, config);
                setProveedor(data);
            } catch (error) {
                Swal.fire('Error', 'No se pudo obtener la información del proveedor', 'error');
                navigate('/proveedores');
            }
        };
        obtenerProveedor();
    }, [id]);

    const handleChange = (e) => {
        const { name, value} = e.target;
        if (name === 'rut') {
            setProveedor({...proveedor, [name]: formatearRut(value) });
        } else {
            setProveedor({ ...proveedor, [name]: value });
        }
    };  


    const handleSubmit = async (e) => {
        e.preventDefault();
        // 1. Validar campos mínimos (incluyendo dirección requerida por backend)
        if([proveedor.razonSocial, proveedor.rut, proveedor.direccion].includes('')) {
            return Swal.fire('Error', 'Razón Social, RUT y Dirección son campos obligatorios', 'error');
        }

        // 2. Validar algoritmo del RUT
        if (!validarRut(proveedor.rut)) {
            return Swal.fire({
                icon: 'error',
                title: 'RUT Inválido',
                text: 'El RUT ingresado no es correcto. Por favor verifique el número y el dígito verificador.'
            });
        }
        
        try {
            const token = localStorage.getItem('token');
            const config = { headers: { "x-auth-token": token } };

            // 2. Usamos PUT para actualizar
            await clienteAxios.put(`/proveedor/${id}`, proveedor, config);

            await Swal.fire('Actualizado', 'Proveedor actualizado correctamente', 'success');
            navigate('/proveedores');           
        } catch (error) {
            Swal.fire('Error', error.response?.data?.msg || 'Error al actualizar', 'error');
        }
    };

    return (
        <div className='w-full max-w-(--breakpoint-2xl) mx-auto px-8 py-10'>
            <button onClick={() => navigate(-1)} className="flex items-center gap-2 text-gray-500 mb-4">
                <ArrowLeft size={20} /> Volver
            </button>

            <form onSubmit={handleSubmit} className="bg-white p-8 rounded-3xl shadow-lg border border-gray-100">
                <h3 className="text-2xl font-bold mb-6">Editar Proveedor: {proveedor.razonSocial}</h3>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    {/* IMPORTANTE: Vincular el VALUE como en NuevoProveedor */}
                    <div className="space-y-2">
                        <label className="font-bold text-gray-700">Razón Social</label>
                        <input 
                            name="razonSocial"
                            value={proveedor.razonSocial}
                            onChange={handleChange}
                            required
                            className="w-full px-4 py-3 bg-gray-50 border rounded-xl outline-none focus:ring-2 focus:ring-blue-500"
                        />
                    </div>
                    <div className="space-y-2">
                        <label className="font-bold text-gray-700">RUT</label>
                        <input 
                            name="rut"
                            value={proveedor.rut}
                            onChange={handleChange}
                            required
                            className="w-full px-4 py-3 bg-gray-50 border rounded-xl outline-none focus:ring-2 focus:ring-blue-500"
                        />
                    </div>
                    <div className="space-y-2">
                        <label className="font-bold text-gray-700">Giro:</label>
                        <input 
                            name="giro"
                            value={proveedor.giro}
                            onChange={handleChange}                            
                            className="w-full px-4 py-3 bg-gray-50 border rounded-xl outline-none focus:ring-2 focus:ring-blue-500"
                        />
                    </div>
                    <div className="space-y-2">
                        <label className="font-bold text-gray-700">Email</label>
                        <input 
                            name="email"
                            value={proveedor.email}
                            onChange={handleChange}
                            required
                            className="w-full px-4 py-3 bg-gray-50 border rounded-xl outline-none focus:ring-2 focus:ring-blue-500"
                        />
                    </div>
                    <div className="space-y-2">
                        <label className="font-bold text-gray-700">Dirección:</label>
                        <input 
                            name="direccion"
                            value={proveedor.direccion}
                            onChange={handleChange}
                            className="w-full px-4 py-3 bg-gray-50 border rounded-xl outline-none focus:ring-2 focus:ring-blue-500"
                        />
                    </div>
                    <div className="space-y-2">
                        <label className="font-bold text-gray-700">Teléfono</label>
                        <input 
                            name="telefono"
                            value={proveedor.telefono}
                            onChange={handleChange}
                            className="w-full px-4 py-3 bg-gray-50 border rounded-xl outline-none focus:ring-2 focus:ring-blue-500"
                        />
                    </div>

                    <div className="mt-8 flex justify-end">
                        <button type="submit" className="flex items-center gap-2 px-8 py-3 bg-blue-600 text-white rounded-xl font-bold hover:bg-blue-700 transition-all">
                            <Save size={20} /> Guardar Cambios
                        </button>
                    </div>
                </div>
            </form>
        </div>
    );
};

export default EditarProveedor;