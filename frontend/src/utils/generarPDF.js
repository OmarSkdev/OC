import jsPDF from "jspdf";
import autoTable from 'jspdf-autotable'

export const generarPDF = (orden) => {
    const doc = new jsPDF;
    const fecha = new Date(orden.createdAt).toLocaleDateString('es-CL');

    // --- ENCABEZADO ---
    doc.setFontSize(20);
    doc.setTextColor(40);
    doc.text("ORDEN DE COMPRA", 105, 20, { align: "center" });

    doc.setFontSize(10);
    doc.text(`Número OC: ${orden.poNumero || orden.numeroOC}`, 150, 35);
    doc.text(`Fecha: ${fecha}`, 150, 40);

    // --- DATOS PROVEEDOR ---
    doc.setFontSize(12);
    doc.setFont("helvetica", "bold");
    doc.text("DATOS DEL PROVEEDOR", 14, 55);
    doc.setFont("helvetica", "normal");
    doc.setFontSize(10);
    doc.text(`Razón Social: ${orden.proveedor?.razonSocial || 'N/A'}`, 14, 62);
    doc.text(`RUT: ${orden.proveedor?.rut || 'N/A'}`, 14, 67);
    doc.text(`Email: ${orden.proveedor?.email || 'N/A'}`, 14, 72);

    // --- TABLA DE ÍTEMS ---
    const tableColumn = ["Descripción", "Cantidad", "Precio Unit.", "Subtotal"];
    const tableRows = orden.items.map(item => [
        item.descripcion,
        item.cantidad,
        `$${item.precio.toLocaleString('es-CL')}`,
        `$${(item.cantidad * item.precio).toLocaleString('es-CL')}`
    ]);

    // CAMBIO CLAVE: Usa la función autoTable directamente pasando el objeto doc
    autoTable(doc, {
        startY: 85,
        head: [tableColumn],
        body: tableRows,
        theme: 'striped',
        headStyles: { fillColor: [37, 99, 235] },
        styles: { fontSize: 9 }
    });

    // --- TOTALES ---
    const finalY = doc.lastAutoTable.finalY + 10;
    doc.setFont("helvetica", "bold");
    doc.text(`TOTAL: $${orden.total?.toLocaleString('es-CL')}`, 196, finalY, { align: "right" });

    // Guardar el archivo
    doc.save(`OC_${orden.poNumero || 'sin-numero'}.pdf`);

};