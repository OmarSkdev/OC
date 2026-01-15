import { useState } from "react";
import { X, Save, Building2 } from "lucide-react"
import clienteAxios from "../api/axios";
import Swal from 'sweetalert2';
import { formatearRut, validarRut } from '../utils/validaciones';


const ModalProveedor = ({ isOpen, onClose, onProveedorCreado, proveedoresExistentes }) => {
    const [nuevoProv, setNuevoProv] = useState({
        razonSocial: '',
        rut: '',
        direccion: '',
        email: '',
        telefono: ''
    });

    

    if (!isOpen) return null;

    const handleSubmit = async (e) => {
        e.preventDefault();

        if (!validarRut(nuevoProv.rut)) {
            return Swal.fire('Error', 'El RUT ingresado no es válido (dígito verificador incorrecto)', 'error');
        }

        // Limpiamos espacios en blanco extra
        const nombreLimpio = nuevoProv.razonSocial.trim();
        const rutLimpio = nuevoProv.rut.trim();

        // Validaciones básicas
        if ([nombreLimpio, rutLimpio].includes('')) {
            return Swal.fire('Error', 'Razón Social y RUT son obligatorios', 'error');
        }

        // 2. Validación de Razón Social Duplicada (Local)
        const existe = proveedoresExistentes.some(p => 
            p.razonSocial.toLowerCase() === nombreLimpio.toLowerCase()
        );

        if (existe) {
            return Swal.fire({
                title: 'Proveedor ya existe',
                text: `La Razón Social "${nombreLimpio}" ya está registrada.`,
                icon: 'warning'
            });
        }

        try {
            const token = localStorage.getItem('token');
            const config = { headers: { "x-auth-token": token } };

            const { data } = await clienteAxios.post('/proveedor', {
                ...nuevoProv,
                razonSocial: nombreLimpio,
                rut: rutLimpio,
                direccion: nuevoProv.direccion.trim()
            }, config);

            Swal.fire('¡Éxito!', 'Proveedor creado correctamente', 'success');
            onProveedorCreado(data); // Pasamos el nuevo proveedor al padre
            onClose(); //cerramos el Modal
            setNuevoProv({ razonSocial: '', rut: '', direccion: '', email: '', telefono: '' }); // Limpiamos
        } catch (error) {
            Swal.fire('Error', error.response?.data?.message || 'No se pudo crear', 'error');
        }
    };

    return (
        <div className="fixed inset-0 bg-black/50 backdrop-blur-sm z-100 flex items-center justify-center p-4">
            <div className="bg-white rounded-3xl w-full max-w-md shadow-2xl overflow-hidden animate-in fade-in zoom-in duration-200">
                <div className="bg-blue-600 p-6 text-white flex justify-between items-center">
                    <div className="flex items-center gap-3">
                        <Building2 size={24} />
                        <h3 className="text-xl font-bold">Nuevo Proveedor</h3>
                    </div>
                    <button 
                        type="button"
                        onClick={onClose} className="hover:bg-blue-700 p-1 rounded-full">
                        <X size={24} />
                    </button>
                </div>

                <form onSubmit={handleSubmit} className="p-6 space-y-4">
                    <div>
                        <label className="block text-sm font-bold text-gray-700 mb-1">Razón Social *</label>
                        <input 
                            type="text"
                            className="w-full px-4 py-2 border rounded-xl focus:ring-2 focus:ring-blue-500 outline-none"
                            value={nuevoProv.razonSocial}
                            onChange={e => setNuevoProv({...nuevoProv, razonSocial: e.target.value})}
                        />
                    </div>
                    <div>
                        <label className="block text-sm font-bold text-gray-700 mb-1">RUT *</label>
                        <input 
                            type="text"
                            placeholder="12.345.678-9"
                            className="w-full px-4 py-2 border rounded-xl focus:ring-2 focus:ring-blue-500 outline-none"
                            value={nuevoProv.rut}
                            onChange={e => setNuevoProv({...nuevoProv, rut: e.target.value})}
                        />
                    </div>
                    <div>
                        <label className="block text-sm font-bold text-gray-700 mb-1">Email</label>
                        <input 
                            type="email"
                            className="w-full px-4 py-2 border rounded-xl focus:ring-2 focus:ring-blue-500 outline-none"
                            value={nuevoProv.email}
                            onChange={e => setNuevoProv({...nuevoProv, email: e.target.value})}
                        />
                    </div>
                    <div>
                        <label className="block text-sm font-bold text-gray-700 mb-1">Dirección *</label>
                        <input 
                            type="text"
                            className="w-full px-4 py-2 border rounded-xl focus:ring-2 focus:ring-blue-500 outline-none"
                            value={nuevoProv.direccion}
                            onChange={e => setNuevoProv({...nuevoProv, direccion: e.target.value})}
                        />
                    </div>
                    <button type="submit" className="w-full bg-blue-600 text-white py-3 rounded-xl font-bold hover:bg-blue-700 flex items-center justify-center gap-2 mt-4">
                        <Save size={20} /> Guardar Proveedor
                    </button>
                </form>
            </div>
        </div>
    );
};

export default ModalProveedor;
