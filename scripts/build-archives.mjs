import fs from 'node:fs';
import path from 'node:path';

const ROOT_DIR = process.cwd();
const DATABASES_DIR = path.join(ROOT_DIR, 'databases');
const OUTPUT_BASE = path.join(ROOT_DIR, 'public', 'data');

const DATE_DIR_REGEX = /^\d{4}-\d{2}-\d{2}$/;

const MODELS = {
  gold: { keyField: 'masp', compareFields: ['giamua', 'giaban'] },
  oil: { keyField: 'title', compareFields: ['zone1_price', 'zone2_price'] },
  gas: { keyField: 'title', compareFields: ['type_1_price', 'type_2_price'] },
};

function normalizeOilTitle(title) {
  return String(title || '')
    .replace(/\s+Mức\s+2\b/gi, '-II')
    .replace(/\s+Mức\s+3\b/gi, '-III')
    .replace(/\s+Mức\s+5\b/gi, '-V')
    .trim();
}

function attachDayComparison(rows, prevMap, keyField, compareFields) {
  if (!Array.isArray(rows)) return [];
  if (!prevMap || prevMap.size === 0 || !keyField || compareFields.length === 0) {
    return rows;
  }

  return rows.map((row) => {
    const keyVal = row[keyField];
    const prevRow = keyVal !== undefined ? prevMap.get(String(keyVal)) : undefined;
    if (!prevRow) return row;

    const updatedRow = { ...row };
    for (const field of compareFields) {
      const currVal =
        typeof updatedRow[field] === 'number'
          ? updatedRow[field]
          : parseFloat(String(updatedRow[field] || '').replace(/,/g, ''));
      const prevVal =
        typeof prevRow[field] === 'number'
          ? prevRow[field]
          : parseFloat(String(prevRow[field] || '').replace(/,/g, ''));

      if (!Number.isNaN(currVal) && !Number.isNaN(prevVal)) {
        const diff = currVal - prevVal;
        updatedRow[`${field}_diff`] = diff;
        updatedRow[`${field}_percent`] = prevVal !== 0 ? (diff / prevVal) * 100 : 0;
      }
    }
    return updatedRow;
  });
}

function buildPrevMap(rows, keyField) {
  const map = new Map();
  if (!Array.isArray(rows) || !keyField) return map;
  for (const row of rows) {
    const keyVal = row[keyField];
    if (keyVal !== undefined) {
      map.set(String(keyVal), row);
    }
  }
  return map;
}

function listDateFolders() {
  if (!fs.existsSync(DATABASES_DIR)) return [];
  return fs
    .readdirSync(DATABASES_DIR, { withFileTypes: true })
    .filter((entry) => entry.isDirectory() && DATE_DIR_REGEX.test(entry.name))
    .map((entry) => entry.name)
    .sort();
}

function getLatestJsonFile(dirPath) {
  if (!fs.existsSync(dirPath)) return null;
  const files = fs
    .readdirSync(dirPath)
    .filter((f) => f.endsWith('.json'))
    .sort();
  return files.length > 0 ? files[files.length - 1] : null;
}

function buildModelArchives(model, config, dateFolders) {
  const modelOutDir = path.join(OUTPUT_BASE, model);
  fs.mkdirSync(modelOutDir, { recursive: true });

  const availableDates = [];
  let currentMonth = null;
  let monthPayload = {};
  let prevMap = new Map();
  let filesWritten = 0;

  const flushMonth = () => {
    if (!currentMonth || Object.keys(monthPayload).length === 0) return;
    const outFile = path.join(modelOutDir, `${currentMonth}.json`);
    fs.writeFileSync(outFile, JSON.stringify(monthPayload), 'utf8');
    filesWritten++;
    monthPayload = {};
  };

  for (const date of dateFolders) {
    const modelDir = path.join(DATABASES_DIR, date, model);
    const latestFile = getLatestJsonFile(modelDir);
    if (!latestFile) continue;

    const fullPath = path.join(modelDir, latestFile);
    let rawData;
    try {
      rawData = JSON.parse(fs.readFileSync(fullPath, 'utf8'));
    } catch (err) {
      console.warn(`[archives] Skipping invalid JSON: ${fullPath}`, err.message);
      continue;
    }

    const monthKey = date.slice(0, 7); // YYYY-MM
    if (currentMonth && monthKey !== currentMonth) {
      flushMonth();
    }
    currentMonth = monthKey;

    const normalizedRows =
      model === 'oil' && Array.isArray(rawData)
        ? rawData.map((row) => ({ ...row, title: normalizeOilTitle(row.title) }))
        : rawData;

    const processedRows = attachDayComparison(
      normalizedRows,
      prevMap,
      config.keyField,
      config.compareFields
    );
    prevMap = buildPrevMap(normalizedRows, config.keyField);

    monthPayload[date] = processedRows;
    availableDates.push(date);
  }

  flushMonth();

  fs.writeFileSync(
    path.join(modelOutDir, 'dates.json'),
    JSON.stringify(availableDates),
    'utf8'
  );

  return { datesCount: availableDates.length, monthsCount: filesWritten };
}

function main() {
  const start = Date.now();
  const dateFolders = listDateFolders();

  // Clean output directory to avoid stale archives
  fs.rmSync(OUTPUT_BASE, { recursive: true, force: true });
  fs.mkdirSync(OUTPUT_BASE, { recursive: true });

  const summary = [];
  for (const [model, config] of Object.entries(MODELS)) {
    const res = buildModelArchives(model, config, dateFolders);
    summary.push(`${model}: ${res.datesCount}d/${res.monthsCount}m`);
  }

  const elapsed = ((Date.now() - start) / 1000).toFixed(2);
  console.log(`[archives] Built monthly JSON archives in ${elapsed}s (${summary.join(', ')})`);
}

main();
