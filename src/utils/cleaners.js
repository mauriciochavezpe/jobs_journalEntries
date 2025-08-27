export const cleanSingleLine = (val) => {
  if (val === null || val === undefined) return undefined;
  return (
    String(val)
      .replace(/[\r\n\t]+/g, " ")
      .trim() || undefined
  );
};

// valudaciones entre otros
// src/validation/overall.js

// ————————— helpers comunes —————————
export function stripDiacritics(s) {
  return s.normalize("NFD").replace(/[\u0300-\u036f]/g, "");
}

export function normalizeString(
  val,
  {
    trim = true,
    collapseSpaces = true,
    removeDiacritics = true,
    toUpper = false,
    toLower = false,
    singleLine = true,
  } = {}
) {
  if (val === null || val === undefined) return undefined;
  let s = String(val);
  if (singleLine) s = s.replace(/[\r\n\t]+/g, " ");
  if (trim) s = s.trim();
  if (collapseSpaces) s = s.replace(/\s+/g, " ");
  if (removeDiacritics) s = stripDiacritics(s);
  if (toUpper) s = s.toUpperCase();
  if (toLower) s = s.toLowerCase();
  return s || undefined;
}

// ————————— fechas —————————
function isLeap(y) {
  return (y % 4 === 0 && y % 100 !== 0) || y % 400 === 0;
}
function daysInMonth(y, m) {
  return [31, isLeap(y) ? 29 : 28, 31, 30, 31, 30, 31, 31, 30, 31, 30, 31][
    m - 1
  ];
}

function fromExcelSerial(n) {
  // Excel "1900 date system": día 1 = 1899-12-31 (con bug del 29/02/1900)
  // Usamos 1899-12-30 como base para cuadrar fechas modernas
  const base = new Date(Date.UTC(1899, 11, 30));
  const ms = Math.round((Number(n) || 0) * 86400000);
  const d = new Date(base.getTime() + ms);
  return isNaN(d.getTime()) ? null : d;
}

function pad2(x) {
  return x < 10 ? `0${x}` : String(x);
}

export function parseDateAny(
  value,
  { allowExcelSerial = true, formatter } = {}
) {
  if (value == null || value === "") return { ok: false, error: "vacía" };
  // validamos fecha de 8 digitos
  if (/^\d{8}$/.test(value)) {
    let y = parseInt(value.slice(0, 4), 10);
    let m = parseInt(value.slice(4, 6), 10) - 1; // meses en JS son 0-11
    let d = parseInt(value.slice(6, 8), 10);

    let date = new Date(y, m, d);

    // validación estricta (que el date coincida con lo que pedimos)
    if (
      date.getFullYear() === y &&
      date.getMonth() === m &&
      date.getDate() === d &&
      formatter == "YYYYMMDD"
    ) {
      return { ok: true, iso: value };
    } else {
      return { ok: false, error: "fecha inválida" };
    }
  }

  // Date nativo
  if (value instanceof Date && !isNaN(value.getTime())) {
    const y = value.getUTCFullYear();
    const m = value.getUTCMonth() + 1;
    const d = value.getUTCDate();
    return { ok: true, iso: `${y}-${pad2(m)}-${pad2(d)}` };
  }

  // Serial de Excel (entero razonable)
  if (
    allowExcelSerial &&
    typeof Number(value) === "number" &&
    value > 59 &&
    value < 60000
  ) {
    const d = fromExcelSerial(value);
    if (d) {
      const y = d.getUTCFullYear();
      const m = d.getUTCMonth() + 1;
      const dd = d.getUTCDate();
      return { ok: true, iso: `${y}-${pad2(m)}-${pad2(dd)}` };
    }
  }

  // Texto
  const s = normalizeString(value, {
    singleLine: true,
    removeDiacritics: false,
    toUpper: false,
    toLower: false,
  });
  if (!s) return { ok: false, error: "vacía" };

  // YYYY-MM-DD
  let m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(s);
  if (m) {
    const y = +m[1],
      mo = +m[2],
      d = +m[3];
    if (mo >= 1 && mo <= 12 && d >= 1 && d <= daysInMonth(y, mo)) {
      return { ok: true, iso: `${y}-${pad2(mo)}-${pad2(d)}` };
    }
    return { ok: false, error: "fecha inválida (yyyy-mm-dd fuera de rango)" };
  }

  // DD/MM/YYYY o DD-MM-YYYY
  m = /^(\d{2})[\/-](\d{2})[\/-](\d{4})$/.exec(s);
  if (m) {
    const d = +m[1],
      mo = +m[2],
      y = +m[3];
    if (mo >= 1 && mo <= 12 && d >= 1 && d <= daysInMonth(y, mo)) {
      return { ok: true, iso: `${y}-${pad2(mo)}-${pad2(d)}` };
    }
    return { ok: false, error: "fecha inválida (dd/mm/yyyy fuera de rango)" };
  }

  // MM/DD/YYYY (solo si claramente mes > 12 descartado por el caso anterior)
  m = /^(\d{2})\/(\d{2})\/(\d{4})$/.exec(s);
  if (m) {
    const mo = +m[1],
      d = +m[2],
      y = +m[3];
    if (mo >= 1 && mo <= 12 && d >= 1 && d <= daysInMonth(y, mo)) {
      return { ok: true, iso: `${y}-${pad2(mo)}-${pad2(d)}` };
    }
    return { ok: false, error: "fecha inválida (mm/dd/yyyy fuera de rango)" };
  }

  return { ok: false, error: "formato no reconocido" };
}

export function validateDate(
  value,
  {
    required = false,
    min, // 'YYYY-MM-DD'
    max, // 'YYYY-MM-DD'
    notFuture = false,
    notPast = false,
    allowExcelSerial = true,
    formatter,
  } = {}
) {
  if ((value === undefined || value === null || value === "") && !required) {
    return { ok: true, value: undefined };
  }
  const parsed = parseDateAny(value, { allowExcelSerial, formatter });
  if (!parsed.ok) return { ok: false, errors: [parsed.error] };

  const iso = parsed.iso;
  const todayIso = new Date().toISOString().slice(0, 10);

  const errs = [];

  // if (min && iso < min) errs.push(`debe ser ≥ ${min}`);
  // if (max && iso > max) errs.push(`debe ser ≤ ${max}`);
  // if (notFuture && iso > todayIso) errs.push('no puede ser futura');
  // if (notPast && iso < todayIso) errs.push('no puede ser pasada');

  if (errs.length) return { ok: false, errors: errs };
  return { ok: true, value: iso };
}

// ————————— strings —————————
export function validateString(
  value,
  {
    required = false,
    minLength,
    maxLength,
    toUpper = false,
    toLower = false,
    removeDiacritics = true,
    singleLine = true,
    regex, // e.g. /^[A-Z0-9-]+$/
    enumSet, // e.g. new Set(['PEN','USD'])
    disallow = [], // array de RegExp (caracteres prohibidos)
  } = {}
) {
  if ((value === undefined || value === null || value === "") && !required) {
    return { ok: true, value: undefined };
  }

  let s = normalizeString(value, {
    singleLine,
    removeDiacritics,
    toUpper,
    toLower,
  });
  if (!s && required) return { ok: false, errors: ["requerido"] };
  if (!s) return { ok: true, value: undefined };

  const errs = [];
  if (minLength != null && s.length < minLength)
    errs.push(`min ${minLength} chars`);
  if (maxLength != null && s.length > maxLength)
    errs.push(`max ${maxLength} chars`);
  if (regex && !regex.test(s)) errs.push("formato inválido");
  if (enumSet && !enumSet.has(s)) errs.push("valor no permitido");
  if (disallow.some((r) => r.test(s)))
    errs.push("contiene caracteres no permitidos");

  if (errs.length) return { ok: false, errors: errs };
  return { ok: true, value: s };
}

// ————————— motor genérico por fila —————————
/**
 * rules: {
 *   campo1: { type: 'string', options: {...} },
 *   campo2: { type: 'date', options: {...} },
 * }
 */
export function x(row, rules = {}) {
  const out = {};
  const errors = {};

  for (const [field, rule] of Object.entries(rules)) {
    const val = row[field];
    let res;

    if (rule.type === "string") {
      res = validateString(val, rule.options || {});
    } else if (rule.type === "date") {
      res = validateDate(val, rule.options || {});
    } else {
      // regla desconocida → deja el valor
      out[field] = val;
      continue;
    }

    if (res.ok) {
      out[field] = res.value;
    } else {
      errors[field] = res.errors || ["inválido"];
      out[field] = val; // conserva original para auditoría
    }
  }

  return {
    ok: Object.keys(errors).length === 0,
    data: { ...row, ...out },
    errors,
  };
}

/**
 * Reglas cruzadas (p.ej., fecha_inicio <= fecha_fin)
 * crossRules: [{ type:'dateOrder', start:'fecha_inicio', end:'fecha_fin', allowEqual:true }]
 */
export function validateRowCross(row, crossRules = []) {
  const crossErrors = [];

  for (const rule of crossRules) {
    if (rule.type === "dateOrder") {
      const a = row[rule.start];
      const b = row[rule.end];
      if (!a || !b) continue;

      const pa = parseDateAny(a);
      const pb = parseDateAny(b);
      if (!(pa.ok && pb.ok)) continue;

      if (rule.allowEqual) {
        if (pa.iso > pb.iso) {
          crossErrors.push(`${rule.start} debe ser ≤ ${rule.end}`);
        }
      } else {
        if (pa.iso >= pb.iso) {
          crossErrors.push(`${rule.start} debe ser < ${rule.end}`);
        }
      }
    }
  }

  return {
    ok: crossErrors.length === 0,
    errors: crossErrors,
  };
}

export function validateRowGeneric(row, rules = {}) {
  const out = {};
  const errors = {};
  const arrValidateNumber = ["credit", "debit"];
  for (const [field, rule] of Object.entries(rules)) {
    const val = row[field] || "";
    let res;

    if (rule.type === "string") {
      res = validateString(val, rule.options || {});
    } else if (rule.type === "date") {
      res = validateDate(val, rule.options || {});
      // } else if (rule.type === "number") {
    } else {
      if (arrValidateNumber.includes(field)) {
        //   // validar que almenos un campo este presente
        //   let anotherCol = arrValidateNumber.filter(e => e != field)[0];
        //   if(val || row[anotherCol]){
        //   }
      }
      // regla desconocida → deja el valor
      out[rule.name] = val;
      continue;
    }

    if (res.ok) {
      out[rule.name] = res.value || "";
    } else {
      errors[field] = res.errors || ["inválido"];
      out[rule.name] = val; // conserva original para auditoría
    }
  }

  const debit = Number(row.debit) || 0;
  const credit = Number(row.credit) || 0;

  if ((debit === 0 && credit === 0) || (debit !== 0 && credit !== 0)) {
    errors["debit_credit"] = [
      "Debe existir **solo un valor** en Débito o Crédito",
    ];
  }

  return {
    ok: Object.keys(errors).length === 0,
    // data: { ...row, ...out },
    data: { ...out },
    errors,
  };
}
