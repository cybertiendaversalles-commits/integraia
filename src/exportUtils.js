// exportUtils.js
// Utilidades para exportar registros a Excel y PDF
import * as XLSX from 'xlsx';

export function exportToExcel(registros) {
  const ws = XLSX.utils.json_to_sheet(registros);
  const wb = XLSX.utils.book_new();
  XLSX.utils.book_append_sheet(wb, ws, 'Registros');
  XLSX.writeFile(wb, 'registros_integraia.xlsx');
}
