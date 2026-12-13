import { getCollection } from "astro:content";
import { toTableItems, attachComparison } from "@libs/commonTransformer";

export interface GoldMetric {
	code: string;
	name: string;
	buy: number;
	sell: number;
	buyDiff: number;
	sellDiff: number;
	spread: number;
}

export interface OilMetric {
	title: string;
	shortTitle: string;
	zone1: number;
	zone2: number;
	zone1Diff: number;
	zone2Diff: number;
}

export interface GasMetric {
	province: string;
	p12: number;
	p45: number;
	p12Diff: number;
}

export interface TrendPoint {
	date: string;
	label: string;
	value: number;
}

export interface VideoTrendSnapshot {
	displayDate: string;
	isoDate: string;
	goldTop: GoldMetric[];
	sjc: GoldMetric;
	ring24k: GoldMetric;
	oilTop: OilMetric[];
	ron95: OilMetric;
	e5: OilMetric;
	diesel: OilMetric;
	gasCities: GasMetric[];
	gasHN: GasMetric;
	gasHCM: GasMetric;
	gasDN: GasMetric;
	sjcHistory: TrendPoint[];
	ron95History: TrendPoint[];
	// Viral 100M VND buying power calculations
	buyingPower: {
		budgetVnd: number;
		sjcChi: number;
		ring24kChi: number;
		ron95Liters: number;
		gas12kgCylinders: number;
		motorbikeFillVnd: number; // 4.5L RON 95
		carFillVnd: number; // 50L RON 95
	};
}

function toNum(v: unknown): number {
	const n = Number(String(v ?? 0).replace(/,/g, ""));
	return Number.isFinite(n) ? n : 0;
}

function shortenOilTitle(title: string): string {
	return title
		.replace(/^Xăng\s+/i, "")
		.replace(/\s+Mức\s+(\d+)/i, " -$1")
		.trim();
}

export async function getVideoTrendSnapshot(): Promise<VideoTrendSnapshot> {
	const [goldCol, oilCol, gasCol] = await Promise.all([
		getCollection("gold"),
		getCollection("oil"),
		getCollection("gas"),
	]);

	const goldItems = attachComparison(toTableItems(goldCol, "gold"), "masp", [
		"giamua",
		"giaban",
	]);
	const oilItems = attachComparison(toTableItems(oilCol, "oil"), "title", [
		"zone1_price",
		"zone2_price",
	]);
	const gasItems = attachComparison(toTableItems(gasCol, "gas"), "title", [
		"type_1_price",
		"type_2_price",
	]);

	const latestGold = goldItems.at(-1);
	const latestOil = oilItems.at(-1);
	const latestGas = gasItems.at(-1);

	const rawDate =
		latestGold?.date || latestOil?.date || latestGas?.date || new Date();
	const d = rawDate instanceof Date ? rawDate : new Date(rawDate);
	const dd = String(d.getDate()).padStart(2, "0");
	const mm = String(d.getMonth() + 1).padStart(2, "0");
	const yyyy = d.getFullYear();
	const displayDate = `${dd}/${mm}/${yyyy}`;
	const isoDate = `${yyyy}-${mm}-${dd}`;

	const goldRows: GoldMetric[] = (latestGold?.data || []).map((r: any) => {
		const buy = toNum(r.giamua);
		const sell = toNum(r.giaban);
		return {
			code: String(r.masp || ""),
			name: String(r.tensp || r.masp || ""),
			buy,
			sell,
			buyDiff: toNum(r.giamua_diff),
			sellDiff: toNum(r.giaban_diff),
			spread: Math.max(0, sell - buy),
		};
	});

	const sjc =
		goldRows.find((g) => g.code === "SJC") ||
		goldRows[0] || {
			code: "SJC",
			name: "Vàng miếng SJC 999.9",
			buy: 0,
			sell: 0,
			buyDiff: 0,
			sellDiff: 0,
			spread: 0,
		};
	const ring24k =
		goldRows.find((g) => g.code === "N24K" || g.code === "24K") ||
		goldRows[1] ||
		sjc;

	const preferredGoldCodes = ["SJC", "N24K", "PNJ", "KB", "TL"];
	const goldTop = preferredGoldCodes
		.map((code) => goldRows.find((g) => g.code === code))
		.filter((g): g is GoldMetric => Boolean(g));
	if (goldTop.length < 4) {
		for (const g of goldRows) {
			if (!goldTop.some((x) => x.code === g.code)) goldTop.push(g);
			if (goldTop.length >= 5) break;
		}
	}

	const oilRows: OilMetric[] = (latestOil?.data || []).map((r: any) => ({
		title: String(r.title || ""),
		shortTitle: shortenOilTitle(String(r.title || "")),
		zone1: toNum(r.zone1_price),
		zone2: toNum(r.zone2_price),
		zone1Diff: toNum(r.zone1_price_diff),
		zone2Diff: toNum(r.zone2_price_diff),
	}));

	const ron95 =
		oilRows.find((o) => /RON\s*95.*(V|5)/i.test(o.title)) ||
		oilRows.find((o) => /RON\s*95/i.test(o.title)) ||
		oilRows[0] || {
			title: "Xăng RON 95-V",
			shortTitle: "RON 95-V",
			zone1: 0,
			zone2: 0,
			zone1Diff: 0,
			zone2Diff: 0,
		};
	const e5 =
		oilRows.find((o) => /E5\s*RON\s*92/i.test(o.title)) ||
		oilRows[1] ||
		ron95;
	const diesel =
		oilRows.find((o) => /DO\s*0[.,]05S/i.test(o.title)) ||
		oilRows.find((o) => /DO/i.test(o.title)) ||
		oilRows[2] ||
		ron95;

	const gasRows: GasMetric[] = (latestGas?.data || []).map((r: any) => ({
		province: String(r.title || ""),
		p12: toNum(r.type_1_price),
		p45: toNum(r.type_2_price),
		p12Diff: toNum(r.type_1_price_diff),
	}));

	const findGas = (pattern: RegExp, fallbackIdx: number): GasMetric =>
		gasRows.find((g) => pattern.test(g.province)) ||
		gasRows[fallbackIdx] || {
			province: "Việt Nam",
			p12: 0,
			p45: 0,
			p12Diff: 0,
		};

	const gasHN = findGas(/Hà Nội/i, 0);
	const gasHCM = findGas(/Hồ Chí Minh/i, 1);
	const gasDN = findGas(/Đà Nẵng/i, 2);
	const gasCities = [
		gasHN,
		gasHCM,
		gasDN,
		findGas(/Hải Phòng/i, 3),
		findGas(/Cần Thơ/i, 4),
	];

	// Build 7-day history for sparklines
	const sjcHistory: TrendPoint[] = goldItems.slice(-7).map((entry) => {
		const row = (entry.data || []).find((r: any) => r.masp === "SJC");
		const ed = entry.date instanceof Date ? entry.date : new Date(entry.date);
		return {
			date: ed.toISOString().slice(0, 10),
			label: `${String(ed.getDate()).padStart(2, "0")}/${String(ed.getMonth() + 1).padStart(2, "0")}`,
			value: toNum(row?.giaban),
		};
	});

	const ron95History: TrendPoint[] = oilItems.slice(-7).map((entry) => {
		const row =
			(entry.data || []).find((r: any) =>
				/RON\s*95.*(V|5)/i.test(String(r.title || "")),
			) || (entry.data || [])[0];
		const ed = entry.date instanceof Date ? entry.date : new Date(entry.date);
		return {
			date: ed.toISOString().slice(0, 10),
			label: `${String(ed.getDate()).padStart(2, "0")}/${String(ed.getMonth() + 1).padStart(2, "0")}`,
			value: toNum(row?.zone1_price),
		};
	});

	const budgetVnd = 100_000_000;
	const sjcChiVnd = sjc.sell * 1000;
	const ringChiVnd = ring24k.sell * 1000;

	return {
		displayDate,
		isoDate,
		goldTop,
		sjc,
		ring24k,
		oilTop: oilRows.slice(0, 5),
		ron95,
		e5,
		diesel,
		gasCities,
		gasHN,
		gasHCM,
		gasDN,
		sjcHistory,
		ron95History,
		buyingPower: {
			budgetVnd,
			sjcChi: sjcChiVnd > 0 ? +(budgetVnd / sjcChiVnd).toFixed(2) : 0,
			ring24kChi: ringChiVnd > 0 ? +(budgetVnd / ringChiVnd).toFixed(2) : 0,
			ron95Liters: ron95.zone1 > 0 ? Math.floor(budgetVnd / ron95.zone1) : 0,
			gas12kgCylinders:
				gasHN.p12 > 0 ? Math.floor(budgetVnd / gasHN.p12) : 0,
			motorbikeFillVnd: Math.round(ron95.zone1 * 4.5),
			carFillVnd: Math.round(ron95.zone1 * 50),
		},
	};
}

/**
 * Generates SVG polyline + area path points for a sparkline chart.
 */
export function buildSparklineSvg(
	points: TrendPoint[],
	width = 760,
	height = 180,
	pad = 16,
): { linePath: string; areaPath: string; dots: { x: number; y: number; label: string; value: number }[] } {
	const valid = points.filter((p) => p.value > 0);
	if (valid.length === 0) {
		return { linePath: "", areaPath: "", dots: [] };
	}
	const vals = valid.map((p) => p.value);
	const min = Math.min(...vals);
	const max = Math.max(...vals);
	const range = max - min || 1;
	const innerW = width - pad * 2;
	const innerH = height - pad * 2;

	const dots = valid.map((p, idx) => {
		const x =
			valid.length === 1
				? width / 2
				: pad + (idx / (valid.length - 1)) * innerW;
		const y = pad + innerH - ((p.value - min) / range) * innerH;
		return { x: Math.round(x), y: Math.round(y), label: p.label, value: p.value };
	});

	const linePath = dots
		.map((pt, i) => `${i === 0 ? "M" : "L"}${pt.x},${pt.y}`)
		.join(" ");
	const last = dots[dots.length - 1];
	const first = dots[0];
	const areaPath = `${linePath} L${last.x},${height} L${first.x},${height} Z`;

	return { linePath, areaPath, dots };
}
