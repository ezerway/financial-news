import fs from 'node:fs';
import path from 'node:path';

const DATABASES_DIR = path.resolve(process.cwd(), 'databases');
const DATE_DIR_REGEX = /^\d{4}-\d{2}-\d{2}$/;

/**
 * Returns all chronological YYYY-MM-DD dates that have at least one JSON snapshot
 * for the given model inside ./databases. Does not parse JSON files (fast O(N) readdir).
 */
export function getAllAvailableDates(model: string): string[] {
	if (!fs.existsSync(DATABASES_DIR)) return [];

	const dateFolders = fs
		.readdirSync(DATABASES_DIR, { withFileTypes: true })
		.filter((entry) => entry.isDirectory() && DATE_DIR_REGEX.test(entry.name))
		.map((entry) => entry.name)
		.sort();

	const available: string[] = [];
	for (const date of dateFolders) {
		const modelDir = path.join(DATABASES_DIR, date, model);
		if (!fs.existsSync(modelDir)) continue;
		const hasJson = fs.readdirSync(modelDir).some((f) => f.endsWith('.json'));
		if (hasJson) {
			available.push(date);
		}
	}

	return available;
}
