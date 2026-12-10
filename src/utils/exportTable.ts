function escapeCsv(value: string): string {
  return /[",\n\r]/.test(value) ? `"${value.replace(/"/g, '""')}"` : value;
}

// Valores numéricos con formato ("$1,234.50", "12.30 m³") -> "1234.50" para poder operar en Excel.
const NUMERIC_CELL = /^\$?\s*-?\d[\d,]*(\.\d+)?\s*(m³)?$/;

function cleanCell(text: string): string {
  const t = text.replace(/\s*[\r\n]+\s*/g, ' ').trim();
  return NUMERIC_CELL.test(t) ? t.replace(/[$,\s]|m³/g, '') : t;
}

/**
 * Exports a rendered HTML table to a CSV file (UTF-8 with BOM so Excel opens it correctly).
 * Returns false if there is nothing to export.
 */
export function exportTableToCsv(table: HTMLTableElement | null, filename: string): boolean {
  if (!table) return false;

  const rows = Array.from(table.querySelectorAll('tr')).map((tr) =>
    Array.from(tr.querySelectorAll('th, td'))
      .map((cell) => escapeCsv(cleanCell((cell as HTMLElement).innerText)))
      .join(','),
  );
  if (rows.length === 0) return false;

  const blob = new Blob(['\uFEFF' + rows.join('\r\n')], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename.endsWith('.csv') ? filename : `${filename}.csv`;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
  return true;
}
