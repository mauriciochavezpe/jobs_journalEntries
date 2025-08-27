// src/excel/excel-reader.js
import ExcelJS from 'exceljs';

// ————————— utilidades —————————
function normalizeHeader(v) {
  if (!v) return undefined;
  const s = String(v).trim().toLowerCase();
  return s
    .normalize('NFD').replace(/[\u0300-\u036f]/g, '') // quita acentos
    .replace(/\s+/g, '_')                              // espacios -> _
    .replace(/[^a-z0-9_]/g, '')                        // solo [a-z0-9_]
    || undefined;
}

function cleanSingleLine(val) {
  if (val === null || val === undefined) return undefined;
  return String(val).replace(/[\r\n\t]+/g, ' ').trim() || undefined;
}

function normalizeCell(v) {
  if (v == null) return undefined;
  if (v instanceof Date) return v.toISOString().slice(0, 10);
  if (typeof v === 'object' && 'text' in v) return cleanSingleLine(v.text);
  return cleanSingleLine(v);
}

function isEmptyRow(obj) {
  return Object.values(obj).every(v => v === undefined || v === '');
}

// ————————— lector por archivo/hoja —————————
/**
 * Lee una hoja de un archivo .xlsx en streaming y emite lotes (chunks).
 * Si NO pasas sheetName, tomará la PRIMERA hoja que encuentre.
 *
 * Yield: Array<{ rowNumber:number, data:object }>
 */
export async function* readSheetInChunks(
  filePath,
  {
    sheetName,          // opcional: si no va, leer 1ra hoja
    chunkSize = 1000,
    headerRow = 1,
    // ignoreEmptyRows = true,
    skip_rows=2
  } = {}
) {
  const workbookReader = new ExcelJS.stream.xlsx.WorkbookReader(filePath, {
    entries: 'emit',
    worksheets: 'emit',
    sharedStrings: 'cache',
    hyperlinks: 'ignore',
    styles: 'ignore',
  });

  let consumed = false; // para cortar luego de leer la hoja objetivo

  for await (const ws of workbookReader) {
    if (consumed) { ws.skip?.(); continue; }

    // Si se especifica sheetName, salta otras hojas
    if (sheetName && ws.name !== sheetName) {
      ws.skip?.();
      continue;
    }

    let headers = null;
    let batch = [];
    let rowNumber = 0;

    for await (const row of ws) {
      // fila de encabezados
      if (row.number === headerRow) {
        const raw = row.values || []; // 1-indexed
        headers = raw.map(normalizeHeader);
        if (!headers?.length) throw new Error(`No se pudo leer encabezados en hoja ${ws.name}`);
        continue;
      }

      if (!headers) {
        throw new Error(`No se encontró fila de encabezados (headerRow=${headerRow}) en hoja ${ws.name}`);
      }
      if(skip_rows == row.number) continue;

      // construir objeto de la fila
      const values = row.values || [];
      const obj = {};
      for (let i = 1; i < headers.length; i++) {
        const key = headers[i];
        if (!key) continue;
        obj[key] = normalizeCell(values[i]);
      }

      // if (ignoreEmptyRows && isEmptyRow(obj)) continue;

      batch.push({ rowNumber: row.number, data: obj });

      if (batch.length >= chunkSize) {
        yield batch;
        batch = [];
      }
    }

    if (batch.length) yield batch;

    // si no se especificó sheetName, ya consumimos la primera hoja
    consumed = true;
  }
}
