import Papa from 'papaparse';
import * as XLSX from 'xlsx';

export interface Participant {
  name: string;
  [key: string]: string;
}

export interface ParsedData {
  data: Participant[];
  headers: string[];
}

export function parseCSV(file: File): Promise<ParsedData> {
  return new Promise((resolve, reject) => {
    Papa.parse(file, {
      header: true,
      skipEmptyLines: true,
      complete: (results) => {
        if (results.errors.length > 0) {
          reject(new Error(results.errors[0].message));
          return;
        }

        const data = results.data as Record<string, string>[];
        const headers = Object.keys(data[0] || {});

        if (!headers.includes('name') && !headers.includes('Name')) {
          reject(new Error('CSV must contain a "name" or "Name" column'));
          return;
        }

        const participants: Participant[] = data.map((row) => {
          const participant: Participant = {
            name: row.name || row.Name || '',
          };

          // Add other columns
          Object.keys(row).forEach((key) => {
            if (key !== 'name' && key !== 'Name') {
              participant[key] = row[key];
            }
          });

          return participant;
        }).filter(p => p.name.trim() !== '');

        resolve({ data: participants, headers });
      },
      error: (error) => {
        reject(error);
      }
    });
  });
}

export function exportToCSV(data: any[], filename: string) {
  const csv = Papa.unparse(data);
  const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
  const link = document.createElement('a');
  const url = URL.createObjectURL(blob);
  link.setAttribute('href', url);
  link.setAttribute('download', filename);
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
}

export function exportToExcel(data: any[], filename: string) {
  const ws = XLSX.utils.json_to_sheet(data);
  const wb = XLSX.utils.book_new();
  XLSX.utils.book_append_sheet(wb, ws, 'Results');
  XLSX.writeFile(wb, filename);
}
