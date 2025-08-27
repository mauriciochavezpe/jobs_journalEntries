import { validateRowCross, validateRowGeneric } from "./cleaners.js";

// ——— función auxiliar para validar un batch ———
export function validateBatch(batch, rules) {
    const out = [];
    const errs = [];

    for (const item of batch) {
        const row = item.data;
        const single = validateRowGeneric(row, rules);
        let cross = { ok: true, errors: [] };
        const ok = single.ok //&& cross.ok;
        out.push({ rowNumber: item.rowNumber, ok, data: single.data, errors: { ...single.errors, _cross: cross.errors } });

        if (!ok) {
            errs.push({
                rowNumber: item.rowNumber,
                errors: { ...single.errors, _cross: cross.errors?.length ? cross.errors : undefined },
            });
        }
    }

    return { validated: out, errors: errs };
}