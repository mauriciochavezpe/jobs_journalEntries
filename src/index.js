// src/index.js
import 'dotenv/config';
import path from 'path';
import { fileURLToPath } from 'url';
import { Config } from "./config.js";
import { rule_CAB, rule_DET } from './utils/validate_rule.js';

const {
    ASSETS_DIR,
    FILE_CABECERA,
    FILE_DETALLE,
    SHEET_NAME_CABECERA,
    SHEET_NAME_DETALLE,
    SKIP_ROWS
} = Config;

import { readSheetInChunks } from './excel/excel-reader.js';
import { validateBatch } from './utils/validation.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const PROJECT_ROOT = process.cwd()
console.log(PROJECT_ROOT);

const CAB_FILE = path.join(PROJECT_ROOT, ASSETS_DIR, FILE_CABECERA);
const DET_FILE = path.join(PROJECT_ROOT, ASSETS_DIR, FILE_DETALLE);
async function readAndCount(file, sheet, label, rules, chunkSize) {
    let sampleErrors = []
    let okCount = 0;
    let badCount = 0;
    let total = 0;

    // console.log(`[init ${label}] file=${file} sheet=${sheet ?? '(primera)'} chunk=${chunkSize}`);

    for await (const batch of readSheetInChunks(file,
        {
            sheetName: sheet,       // déjalo undefined para tomar la 1ra hoja
            chunkSize,
            headerRow: 1,
            // ignoreEmptyRows: true,
            skip_rows: SKIP_ROWS
        })) {
        total += batch.length;
        console.log("batch", JSON.stringify(batch));
        const { validated, errors } = validateBatch(batch, rules); //valida las reglas que hemos seteado en _rules
        console.log(validated);

        console.log(`[${label}] tramo: ${batch.length} (acum: ${total})`);
        // Solo lectura en esta etapa; si quieres inspeccionar:
        // if (total === batch.length) console.log(`[${label}] muestra`, batch[0]);
    }

    console.log(`[summary ${label}] total filas: ${total}`);
    return total;
}

export async function main() {
    const chunkSize = Number(process.env.CHUNK_SIZE || 500);

    const cab = await readAndCount(CAB_FILE, SHEET_NAME_CABECERA, 'CAB', rule_CAB, chunkSize);
    const det = await readAndCount(DET_FILE, SHEET_NAME_DETALLE, 'DET', rule_DET, chunkSize);

    console.log('[summary global]', { CAB: "cab", DET: det, chunkSize });
}

if (process.argv[1] === __filename) {
    main().catch(err => {
        console.error('[error]', err);
        process.exit(1);
    });
}

