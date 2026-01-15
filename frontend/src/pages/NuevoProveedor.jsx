import { ArrowLeft, Briefcase, Building2, Hash, Mail, MapPin, Phone, Save } from "lucide-react";
import { useState } from "react";
import { Link, useNavigate } from "react-router-dom"
import clienteAxios from "../api/axios";
import Swal from "sweetalert2";
import { validarRut, formatearRut } from "../utils/validaciones";

const NuevoProveedor = () => {
    const navigate = useNavigate();
    const [proveedor, setProveedor] = useState({
        razonSocial: '',
        rut: '',
        giro: '',
        email: '',
        telefono: '',
        direccion: ''
    });

    const handleChange = (e) => {
        const { name, value } = e.target;

        // Si el campo es 'rut', aplicamos el formato automáticamente
        if (name === 'rut') {
            setProveedor({ ...proveedor, [name]: formatearRut(value) });
        } else {
            setProveedor({ ...proveedor, [name]: value });
        }
        
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        // VALIDACIÓN DE DATOS MINIMOS
        if ([proveedor.razonSocial, proveedor.rut, proveedor.email, proveedor.direccion].includes('')) {
            Swal.fire({
                icon: 'error',
                title: 'Campos Obligatorios',
                text: 'La Razón Social, el RUT y el Email son requeridos.'
            });
            return;
        }

        // 2. VALIDACIÓN LÓGICA DEL RUT
        if (!validarRut(proveedor.rut)) {
                Swal.fire({
                icon: 'error',
                title: 'RUT Inválido',
                text: 'El RUT ingresado no es válido. Por favor revise el número y el dígito verificador.'
                });
            return;
        }
        // VALIDACIÓN DE formato EMAIL
        const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
        if (!emailRegex.test(proveedor.email)) {
            Swal.fire('Error', 'El formato del email no es válido', 'error');
            return;
        }


        try {
            const token = localStorage.getItem('token');
            const config = {
                headers: {
                    "Content-Type": "application/json",
                    "x-auth-token": token // Asegúrate de enviar el token
                }
            };
            await clienteAxios.post('/proveedor', proveedor, config)
            Swal.fire('Guardado', 'Proveedor creado correctamente', 'success');
            // Limpiar el formulario o redirigir
            setProveedor({ razonSocial: '', rut: '', email: '', telefono: '', direccion: '' });
            navigate('/proveedores');
        } catch (error) {
            if (error.response?.data?.error?.code === 11000) {
                Swal.fire({
                    icon: 'warning',
                    title: 'Proveedor Duplicado',
                    text: `El Rut ${error.response.data.error.keyValue.rut} ya se encuentra registrado.`
                });
            } else {
                Swal.fire('Error', error.response?.data?.msg || 'Error al guardar', 'error');
            }
        }
    };

return (
    /* ✅ px-8 para los 32px laterales y centrado con mx-auto */
    <div className='w-full max-w-(--breakpoint-2xl) mx-auto px-8 py-10 space-y-8 bg-gray-50 min-h-screen'>
        {/* Cabecera con Botón Volver */}
        <div className="flex items-center gap-4">
            <Link to='/proveedores' className="p-2 hover:bg-white rounded-full transition-colors 
            text-gray-500">
                <ArrowLeft size={24} />
            </Link>
            <div>
                <h3 className="text-3xl font-bold text-gray-900">Registrar Nuevo Proveedor</h3>
                <p className="text-gray-500 mt-4">Completa la ficha técnica para dar de alta al aliado comercial</p>
            </div>
        </div>
            {/* Formulario Estilo Card */}
            <form onSubmit={handleSubmit} className="bg-white p-8 md:p-12 rounded-3xl shadow-xl shadow-gray-200/50 border border-gray-100">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                    {/* Razón Social */}
                    <div className="space-y-2">
                        <label className="text-sm font-bold text-gray-700 flex items-center gap-2">
                            <Building2 size={16} className="text-blue-600" /> Razón Social
                        </label>
                        <input 
                            name="razonSocial"
                            value={proveedor.razonSocial}
                            required
                            className="w-full px-4 py-3 bg-gray-50 border border-gray-200 rounded-xl focus:ring-2 focus:ring-blue-500 outline-none transition-all"
                            placeholder="Nombre de la empresa"
                            onChange={handleChange}
                        />
                    </div>
                    {/* RUT */}
                    <div className="space-y-2">
                        <label className="text-sm font-bold text-gray-700 flex items-center gap-2">
                            <Hash size={16} className="text-blue-600" /> RUT
                        </label>
                        <input 
                            name="rut"
                            value={proveedor.rut}
                            required
                            className="w-full px-4 py-3 bg-gray-50 border border-gray-200 rounded-xl focus:ring-2 focus:ring-blue-500 outline-none transition-all"
                            placeholder="12.345.678-9"
                            onChange={handleChange}
                        />
                    </div>
                    {/* Giro */}
                    <div className="space-y-2">
                        <label className="text-sm font-bold text-gray-700 flex items-center gap-2">
                            <Briefcase size={16} className="text-blue-600" /> Giro Comercial
                        </label>
                        <input 
                            name="giro"
                            value={proveedor.giro}
                            className="w-full px-4 py-3 bg-gray-50 border border-gray-200 rounded-xl focus:ring-2 focus:ring-blue-500 outline-none transition-all"
                            onChange={handleChange}
                        />
                    </div>
                    {/* Email */}
                    <div className="space-y-2">
                        <label className="text-sm font-bold text-gray-700 flex items-center gap-2">
                            <Mail size={16} className="text-blue-600" /> Email de Contacto
                        </label>
                        <input 
                            name="email"
                            value={proveedor.email}
                            type="email"
                            className="w-full px-4 py-3 bg-gray-50 border border-gray-200 rounded-xl focus:ring-2 focus:ring-blue-500 outline-none transition-all"
                            placeholder="ejemplo@empresa.com"
                            onChange={handleChange}
                            required
                        />
                    </div>
                    {/* Teléfono */}
                    <div className="space-y-2">
                        <label className="text-sm font-bold text-gray-700 flex items-center gap-2">
                            <Phone size={16} className="text-blue-600" /> Teléfono
                        </label>
                        <input 
                            name="telefono"
                            value={proveedor.telefono}
                            className="w-full px-4 py-3 bg-gray-50 border border-gray-200 rounded-xl focus:ring-2 focus:ring-blue-500 outline-none transition-all"
                            onChange={handleChange}
                        />
                    </div>

                    {/* Dirección */}
                    <div className="space-y-2 md:col-span-2">
                        <label className="text-sm font-bold text-gray-700 flex items-center gap-2">
                            <MapPin size={16} className="text-blue-600" /> Dirección de Casa Matriz
                        </label>
                        <input 
                            name="direccion"
                            value={proveedor.direccion}
                            className="w-full px-4 py-3 bg-gray-50 border border-gray-200 rounded-xl focus:ring-2 focus:ring-blue-500 outline-none transition-all"
                            onChange={handleChange}
                        />
                    </div>
                </div>
                <div className="mt-10 pt-8 border-t border-gray-100 flex justify-center">
                    <button 
                        type="submit"
                        className="flex items-center gap-2 px-10 py-4 bg-blue-600 text-white rounded-2xl font-bold hover:bg-blue-700 transition-all shadow-xl shadow-blue-200 active:scale-95"
                    >
                        <Save size={20} /> Guardar Proveedor
                    </button>
                </div>
            </form>
    </div>
)
}

export default NuevoProveedor;