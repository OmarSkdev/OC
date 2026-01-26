import { ArrowLeft, Building2, Hash, Icon, Mail, MapPin, Phone, Save } from "lucide-react";
import { useState } from "react";
import { Link, useNavigate } from "react-router-dom"
import clienteAxios from "../api/axios";
import Swal from "sweetalert2";
import { validarRut, formatearRut } from "../utils/validaciones";

const InputGroup = ({ label, name, icon: Icon, value, onChange, placeholder, type = "text", isFullWidth }) => (
    <div className={`space-y-3 ${isFullWidth ? 'md:col-span-2' : ''}`}>
        <label className="text-xs font-black text-slate-400 uppercase tracking-widest flex items-center gap-2 px-1">
            {/* Solo intenta renderizar si Icon existe y es válido */}
            {Icon && typeof Icon === 'function' && <Icon size={14} className="text-blue-500" />} 
            {label}
        </label>
        <input 
            name={name}
            type={type}
            value={value}
            onChange={onChange}
            placeholder={placeholder}
            className="w-full px-5 py-4 bg-slate-50/50 border border-slate-100 rounded-2xl focus:bg-white focus:ring-4 focus:ring-blue-500/10 focus:border-blue-500 outline-none transition-all font-medium text-slate-700 placeholder:text-slate-300"
        />
    </div>
)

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
                <div className="grid grid-cols-1 md:grid-cols-2 gap-x-10 gap-y-8">
                    {/* Razón Social */}
                    <InputGroup label="Razón Social" name="razonSocial" icon={Building2} value={proveedor.razonSocial} 
                        onChange={handleChange} placeholder="Ej: Transportes S.A." />
                    {/* RUT */}
                    <InputGroup label="RUT" name="rut" icon={Hash} value={proveedor.rut} 
                        onChange={(e) => setProveedor({... proveedor, rut: formatearRut(e.target.value)})} 
                        placeholder="12.345.678-9" />
                    {/* Giro */}
                    <InputGroup />
                    {/* Email */}
                    <InputGroup label="Email Corporativo" name="email" icon={Mail} 
                        value={proveedor.email} onChange={handleChange} type="email" />
                    {/* Teléfono */}                    
                    <InputGroup label="Teléfono" name="telefono" icon={Phone} 
                        value={proveedor.telefono} onChange={handleChange} />
                    {/* Dirección */}
                    <InputGroup label="Dirección Matriz" name="direccion" 
                        icon={MapPin} value={proveedor.direccion} onChange={handleChange} isFullWidth />
                </div>
                <div className="mt-12 pt-10 border-t border-slate-50 flex justify-end">
                    <button 
                        type="submit"
                        className="group flex items-center gap-3 px-12 py-4 bg-blue-600 text-white 
                            rounded-2xl font-black hover:bg-blue-700 transition-all shadow-lg shadow-blue-200 
                            active:scale-95"                        
                    >
                        <Save size={20} className="group-hover:rotate-12 transition-transform" /> 
                            Guardar Proveedor
                    </button>
                </div>
            </form>
    </div>
);
};

export default NuevoProveedor;