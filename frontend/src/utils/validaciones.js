/**
 * Valida un RUT chileno (algoritmo Módulo 11)
 * @param {string} rut - RUT con o sin puntos/guion
 * @returns {boolean}
 */
export const validarRut = (rut) => {
    if (!rut) return false;
    
    // Limpiar el RUT de puntos y guiones, convertir a Mayúsculas
    const valor = rut.replace(/\./g, '').replace(/-/g, '').trim().toUpperCase();
    
    // Validar largo mínimo (7 dígitos + DV)
    if (valor.length < 8) return false;

    const cuerpo = valor.slice(0, -1);
    const dv = valor.slice(-1);

    // Calcular Dígito Verificador
    let suma = 0;
    let multiplo = 2;

    for (let i = 1; i <= cuerpo.length; i++) {
        suma = suma + (multiplo * cuerpo.charAt(cuerpo.length - i));
        if (multiplo < 7) { 
            multiplo = multiplo + 1; 
        } else { 
            multiplo = 2; 
        }
    }

    const dvEsperado = 11 - (suma % 11);
    let dvFinal = dvEsperado === 11 ? "0" : dvEsperado === 10 ? "K" : dvEsperado.toString();

    return dvFinal === dv;
};

/**
 * Formatea un string como RUT chileno (XX.XXX.XXX-X)
 */
export const formatearRut = (valor) => {
    if (!valor) return "";
    let tmp = valor.replace(/\./g, '').replace(/-/g, '');
    if (tmp.length <= 1) return tmp;
    
    let cuerpo = tmp.slice(0, -1);
    let dv = tmp.slice(-1).toUpperCase();
    
    return cuerpo.replace(/\B(?=(\d{3})+(?!\d))/g, ".") + "-" + dv;
};