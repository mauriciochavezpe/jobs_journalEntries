import { readExcelInChunks } from '../excel/excel-reader.js';
// import { validateRow } from '../validation/schema.js';
// import { openDB, createJob, insertBatchValidated, countByValidity } from '../store/staging.store.js';


// export async function runValidationJob({ jobId, file, sheet, chunkSize }) {
// //   openDB();
// //   createJob({ id: jobId, file, sheet });

//   let processed = 0;

//   for await (const chunk of readExcelInChunks(file, { sheetName: sheet, chunkSize })) {
//     // valida cada fila del chunk
//     const validated = chunk.map(({ rowNumber, data }) => {
//     //   const res = validateRow(data);
//       return {
//         rowNumber,
//         // data: res.ok ? res.value : data,
//         data:  data,
//         // valid: res.ok,
//         // errors: res.ok ? null : res.errors,
//       };
//     });

//     // persiste el tramo
//     // insertBatchValidated(jobId, validated);
//     processed += validated.length;

//     // Puedes hacer logging/metricas aquí
//     console.log(`[job ${jobId}] +${validated.length} filas (total: ${processed})`);
//   }

// //   const stats = countByValidity(jobId);
// //   console.log(`[job ${jobId}] FIN. Validas: , Inválidas: ${stats.invalid}, Total: ${processed}`);
//   console.log(`[job ${jobId}] FIN. Validas: `);

//   return { processed };
// }


import { readSheetInChunks } from '../excel/excel-reader.js';
// import { validateRow } from '../validation/schema.js';

export async function runValidationJob({ jobId, file, sheet, chunkSize }) {
  openDB();
  createJob({ id: jobId, file, sheet });

  let processed = 0;

  for await (const chunk of readSheetInChunks(file, { sheetName: sheet, chunkSize })) {
    // valida cada fila del chunk
    const validated = chunk.map(({ rowNumber, data }) => {
      const res = validateRow(data);
      return {
        rowNumber,
        data: res.ok ? res.value : data,
        valid: res.ok,
        errors: res.ok ? null : res.errors,
      };
    });

    // persiste el tramo
    insertBatchValidated(jobId, validated);
    processed += validated.length;

    // Puedes hacer logging/metricas aquí
    console.log(`[job ${jobId}] +${validated.length} filas (total: ${processed})`);
  }

  const stats = countByValidity(jobId);
  console.log(`[job ${jobId}] FIN. Validas: ${stats.valid}, Inválidas: ${stats.invalid}, Total: ${processed}`);

  return { processed, ...stats };
}
