import { defineCollection } from 'astro:content';
import type { Loader } from 'astro/loaders';
import { z } from 'astro/zod';
import fs from 'node:fs';
import path from 'node:path';

const DATABASES_DIR = path.resolve(process.cwd(), 'databases');
const DATE_DIR_REGEX = /^\d{4}-\d{2}-\d{2}$/;

/**
 * Windowed Astro Content Loader:
 * Loads only the latest `maxDays` snapshots per model into Astro's Content Store,
 * keeping build RAM low and preventing .astro/data-store.json bloat.
 * Older historical dates are served on-demand from /data/{model}/{YYYY-MM}.json.
 */
function windowedJsonLoader(model: string, maxDays: number): Loader {
    return {
        name: `windowed-${model}-loader`,
        async load({ store, parseData, logger }) {
            store.clear();

            if (!fs.existsSync(DATABASES_DIR)) {
                logger.warn(`Databases directory not found at ${DATABASES_DIR}`);
                return;
            }

            const dateFolders = fs
                .readdirSync(DATABASES_DIR, { withFileTypes: true })
                .filter((entry) => entry.isDirectory() && DATE_DIR_REGEX.test(entry.name))
                .map((entry) => entry.name)
                .sort();

            const matchingFiles: { date: string; file: string; fullPath: string }[] = [];
            for (const date of dateFolders) {
                const modelDir = path.join(DATABASES_DIR, date, model);
                if (!fs.existsSync(modelDir)) continue;
                const files = fs
                    .readdirSync(modelDir)
                    .filter((f) => f.endsWith('.json'))
                    .sort();
                if (files.length > 0) {
                    const latestFile = files[files.length - 1];
                    matchingFiles.push({
                        date,
                        file: latestFile,
                        fullPath: path.join(modelDir, latestFile),
                    });
                }
            }

            const windowed = matchingFiles.slice(-maxDays);

            for (const entry of windowed) {
                try {
                    const raw = JSON.parse(fs.readFileSync(entry.fullPath, 'utf8'));
                    const timeSlug = entry.file.replace(/\.json$/i, '').replace(/[:.]/g, '');
                    const id = `${entry.date}/${model}/${timeSlug}`;
                    const data = await parseData({ id, data: raw });
                    store.set({ id, data });
                } catch (err) {
                    logger.warn(`Failed to load ${entry.fullPath}: ${(err as Error).message}`);
                }
            }

            logger.info(`Loaded ${windowed.length}/${matchingFiles.length} recent ${model} snapshots`);
        },
    };
}

const gold = defineCollection({
    loader: windowedJsonLoader('gold', 35),
    schema: z.array(
        z.object({
            masp: z.string(),
            tensp: z.string(),
            giaban: z.union([z.string(), z.number()]),
            giamua: z.union([z.string(), z.number()]),
        })
    ),
});

const oil = defineCollection({
    loader: windowedJsonLoader('oil', 35),
    schema: z.array(
        z.object({
            id: z.number(),
            created_at: z.string(),
            updated_at: z.string(),
            petrolimex_id: z.string(),
            date: z.string(),
            title: z.string(),
            zone1_price: z.number(),
            zone2_price: z.number(),
        })
    ),
});

const gas = defineCollection({
    loader: windowedJsonLoader('gas', 35),
    schema: z.array(
        z.object({
            id: z.number(),
            created_at: z.string(),
            updated_at: z.string(),
            zone_id: z.number(),
            date: z.string(),
            title: z.string(),
            type_1_price: z.number(),
            type_2_price: z.number(),
        })
    ),
});

/**
 * Windowed News Loader:
 * Loads up to `maxArticles` individual news article JSON files from ./databases/YYYY-MM-DD/news/*.json
 * synced from news-financial-tool.
 */
function windowedNewsLoader(maxArticles: number): Loader {
    return {
        name: 'windowed-news-loader',
        async load({ store, parseData, logger }) {
            store.clear();

            if (!fs.existsSync(DATABASES_DIR)) return;

            const dateFolders = fs
                .readdirSync(DATABASES_DIR, { withFileTypes: true })
                .filter((entry) => entry.isDirectory() && DATE_DIR_REGEX.test(entry.name))
                .map((entry) => entry.name)
                .sort()
                .reverse(); // Newest dates first

            let loaded = 0;
            for (const date of dateFolders) {
                if (loaded >= maxArticles) break;
                const newsDir = path.join(DATABASES_DIR, date, 'news');
                if (!fs.existsSync(newsDir)) continue;

                const files = fs
                    .readdirSync(newsDir)
                    .filter((f) => f.endsWith('.json'))
                    .sort()
                    .reverse();

                for (const file of files) {
                    if (loaded >= maxArticles) break;
                    const fullPath = path.join(newsDir, file);
                    try {
                        const raw = JSON.parse(fs.readFileSync(fullPath, 'utf8'));
                        const id = raw.slug || `${date}-${file.replace(/\.json$/i, '')}`;
                        const data = await parseData({ id, data: raw });
                        store.set({ id, data });
                        loaded++;
                    } catch (err) {
                        logger.warn(`Failed to load news ${fullPath}: ${(err as Error).message}`);
                    }
                }
            }

            logger.info(`Loaded ${loaded} news articles`);
        },
    };
}

const news = defineCollection({
    loader: windowedNewsLoader(200),
    schema: z.object({
        id: z.string(),
        slug: z.string(),
        title: z.string(),
        summary: z.string(),
        content: z.string(),
        geo: z.string().default('VN'),
        language: z.enum(['vi', 'en']).default('vi'),
        category: z.string().default('finance'),
        approx_traffic: z.string().nullable().optional(),
        related_commodity: z.enum(['gold', 'oil', 'gas', 'electric']).nullable().optional(),
        sources: z
            .array(
                z.object({
                    title: z.string(),
                    url: z.string(),
                    source: z.string().optional(),
                })
            )
            .default([]),
        social_links: z.record(z.string(), z.string()).default({}),
        published_at: z.string(),
    }),
});

export const collections = { gold, oil, gas, news };
