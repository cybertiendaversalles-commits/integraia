// exportUtilsPDF.js
// Utilidad para exportar registros a PDF
import jsPDF from 'jspdf';
import autoTable from 'jspdf-autotable';

export function exportToPDF(registros) {
  const doc = new jsPDF();
  doc.text('Registros Integraia', 14, 16);
  const columns = [
    { header: 'Fecha', dataKey: 'fecha' },
    { header: 'Ánimo', dataKey: 'animo' },
    { header: 'Ansiedad', dataKey: 'ansiedad' },
    { header: 'Energía', dataKey: 'energia' },
    { header: 'Sueño', dataKey: 'sueño' },
    { header: 'Síntoma', dataKey: 'sintoma' },
    { header: 'Nota', dataKey: 'nota' },
  ];
  autoTable(doc, { columns, body: registros, startY: 22 });
  doc.save('registros_integraia.pdf');
}
