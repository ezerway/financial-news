export interface FaqItem {
	question: string;
	answer: string;
}

export function formatSeoDate(ymd: string | undefined, locale: "vi" | "en"): string {
	const raw = ymd || new Date().toISOString().slice(0, 10);
	const parts = raw.split("-");
	if (parts.length !== 3) return raw;
	const [y, m, d] = parts;
	if (locale === "en") {
		const dt = new Date(Number(y), Number(m) - 1, Number(d));
		return dt.toLocaleDateString("en-US", { month: "short", day: "2-digit", year: "numeric" });
	}
	return `${d}/${m}/${y}`;
}

function fmtNum(val: any, locale: "vi" | "en"): string {
	const numLocale = locale === "en" ? "en-US" : "vi-VN";
	if (typeof val === "number") return val.toLocaleString(numLocale);
	if (typeof val === "string") {
		const clean = val.replace(/,/g, "").trim();
		if (/^\d+(\.\d+)?$/.test(clean)) return Number(clean).toLocaleString(numLocale);
	}
	return String(val ?? "-");
}

function fmtDiffPhrase(diff: any, locale: "vi" | "en"): string {
	if (typeof diff !== "number" || diff === 0) {
		return locale === "en" ? "unchanged from yesterday" : "đi ngang so với hôm qua";
	}
	const absStr = Math.abs(diff).toLocaleString(locale === "en" ? "en-US" : "vi-VN");
	if (locale === "en") {
		return diff > 0 ? `up +${absStr} vs yesterday` : `down -${absStr} vs yesterday`;
	}
	return diff > 0 ? `tăng +${absStr} so với hôm qua` : `giảm -${absStr} so với hôm qua`;
}

export function buildGoldSeo(latestRecord: any, locale: "vi" | "en") {
	const dateLabel = formatSeoDate(latestRecord?.date, locale);
	const rows: any[] = latestRecord?.data || [];
	const sjc = rows.find((r) => String(r.masp || "").toUpperCase().includes("SJC")) || rows[0];
	const ring = rows.find((r) => String(r.masp || "").toUpperCase().includes("N24K")) || rows[1];

	const sjcBuy = sjc ? fmtNum(sjc.giamua, locale) : "-";
	const sjcSell = sjc ? fmtNum(sjc.giaban, locale) : "-";
	const sjcDiff = fmtDiffPhrase(sjc?.giaban_diff, locale);
	const ringSell = ring ? fmtNum(ring.giaban, locale) : "-";

	if (locale === "en") {
		return {
			title: `Vietnam Gold Price Today ${dateLabel}: SJC ${sjcSell} | Financial News`,
			description: `Live Vietnam gold prices on ${dateLabel}: SJC bullion Buy ${sjcBuy} - Sell ${sjcSell} (${sjcDiff}), 24K Ring ${ringSell}. Interactive 30-day chart & gold converter.`,
			summaryText: `Updated ${dateLabel}: SJC gold is quoted at ${sjcBuy} (Buy) and ${sjcSell} (Sell, unit: thousand VND/mace), ${sjcDiff}. 24K ring gold sells at ${ringSell}.`,
			faqs: [
				{
					question: `What is the SJC gold price today (${dateLabel})?`,
					answer: `On ${dateLabel}, SJC gold is listed at ${sjcBuy} (buying) and ${sjcSell} (selling) per mace (1,000 VND/chỉ), ${sjcDiff}.`,
				},
				{
					question: "How many grams are in 1 tael (lượng) and 1 mace (chỉ) of gold in Vietnam?",
					answer: "In Vietnam, 1 tael (lượng or cây) equals 10 maces (chỉ), which is 37.5 grams (approx. 1.20565 troy ounces). 1 mace (chỉ) equals 3.75 grams.",
				},
				{
					question: "How often are gold prices updated on Financial News?",
					answer: "Gold rates are refreshed daily with historical 30-day interactive charts and full monthly archives accessible via the date calendar.",
				},
			] as FaqItem[],
		};
	}

	return {
		title: `Giá Vàng Hôm Nay ${dateLabel}: SJC ${sjcSell} - Nhẫn 24K | Financial News`,
		description: `Cập nhật bảng giá vàng hôm nay ${dateLabel}: Vàng miếng SJC mua vào ${sjcBuy} - bán ra ${sjcSell} (${sjcDiff}), vàng nhẫn 24K ${ringSell}. Biểu đồ 30 ngày & công cụ quy đổi.`,
		summaryText: `Cập nhật ngày ${dateLabel}: Giá vàng miếng SJC niêm yết mua vào ${sjcBuy} và bán ra ${sjcSell} (nghìn đồng/chỉ), ${sjcDiff}. Giá vàng nhẫn 24K bán ra ở mức ${ringSell}.`,
		faqs: [
			{
				question: `Giá vàng miếng SJC hôm nay ${dateLabel} bao nhiêu?`,
				answer: `Ngày ${dateLabel}, giá vàng SJC đang giao dịch ở mức mua vào ${sjcBuy} và bán ra ${sjcSell} (đơn vị: nghìn đồng/chỉ), ${sjcDiff}.`,
			},
			{
				question: "1 lượng (cây) vàng bằng bao nhiêu chỉ và bao nhiêu gam?",
				answer: "Theo quy chuẩn tại Việt Nam, 1 lượng (cây) vàng bằng 10 chỉ vàng, tương đương 37,5 gam (khoảng 1,20565 troy ounce). 1 chỉ vàng bằng 10 phân, nặng 3,75 gam.",
			},
			{
				question: "Chênh lệch giá mua vào - bán ra (Spread) vàng có ý nghĩa gì?",
				answer: "Chênh lệch mua - bán là khoản cách giữa giá cửa hàng bán ra và mua lại. Mức chênh lệch càng thấp thì rủi ro chi phí khi giao dịch ngắn hạn càng nhỏ. Bạn có thể dùng công cụ quy đổi ngay trên trang để tính chính xác theo số lượng.",
			},
		] as FaqItem[],
	};
}

export function buildOilSeo(latestRecord: any, locale: "vi" | "en") {
	const dateLabel = formatSeoDate(latestRecord?.date, locale);
	const rows: any[] = latestRecord?.data || [];
	const ron95 = rows.find((r) => String(r.title || "").includes("95")) || rows[0];
	const e5 = rows.find((r) => String(r.title || "").includes("92")) || rows[1];

	const r95z1 = ron95 ? fmtNum(ron95.zone1_price, locale) : "-";
	const r95z2 = ron95 ? fmtNum(ron95.zone2_price, locale) : "-";
	const e5z1 = e5 ? fmtNum(e5.zone1_price, locale) : "-";
	const r95Diff = fmtDiffPhrase(ron95?.zone1_price_diff, locale);

	if (locale === "en") {
		return {
			title: `Vietnam Fuel Prices Today ${dateLabel}: RON 95 ${r95z1} VND | Financial News`,
			description: `Official Petrolimex fuel prices on ${dateLabel}: RON 95 Zone 1 ${r95z1} VND/L (Zone 2 ${r95z2} VND/L, ${r95Diff}), E5 RON 92 ${e5z1} VND/L. Includes 30-day trend chart & fill-up calculator.`,
			summaryText: `Updated ${dateLabel}: Petrolimex RON 95 stands at ${r95z1} VND/L (Zone 1) and ${r95z2} VND/L (Zone 2), ${r95Diff}. E5 RON 92 is priced at ${e5z1} VND/L in Zone 1.`,
			faqs: [
				{
					question: `What is the Petrolimex RON 95 gasoline price today (${dateLabel})?`,
					answer: `On ${dateLabel}, RON 95 gasoline is listed at ${r95z1} VND/liter in Zone 1 and ${r95z2} VND/liter in Zone 2 (${r95Diff}).`,
				},
				{
					question: "What is the difference between Petrolimex Zone 1 and Zone 2?",
					answer: "Zone 1 applies to major urban centers near ports and primary fuel depots. Zone 2 applies to remote, mountainous, and island provinces with higher logistics costs, typically ~2% higher than Zone 1.",
				},
				{
					question: "When are retail fuel prices adjusted in Vietnam?",
					answer: "Vietnam's Ministry of Industry and Trade & Ministry of Finance typically review and adjust retail fuel prices every Thursday afternoon (7-day cycle).",
				},
			] as FaqItem[],
		};
	}

	return {
		title: `Giá Xăng Dầu Hôm Nay ${dateLabel}: RON 95 ${r95z1}đ, E5 ${e5z1}đ | Financial News`,
		description: `Bảng giá xăng dầu Petrolimex hôm nay ${dateLabel}: Xăng RON 95 Vùng 1 ${r95z1}đ/lít (Vùng 2 ${r95z2}đ, ${r95Diff}), E5 RON 92 ${e5z1}đ/lít. Biểu đồ 30 ngày & tính tiền đổ xăng.`,
		summaryText: `Cập nhật ngày ${dateLabel}: Giá bán lẻ xăng RON 95 Petrolimex ở mức ${r95z1}đ/lít (Vùng 1) và ${r95z2}đ/lít (Vùng 2), ${r95Diff}. Xăng E5 RON 92 niêm yết ${e5z1}đ/lít tại Vùng 1.`,
		faqs: [
			{
				question: `Giá xăng RON 95 và E5 RON 92 hôm nay ${dateLabel} bao nhiêu 1 lít?`,
				answer: `Ngày ${dateLabel}, giá xăng RON 95 Petrolimex là ${r95z1}đ/lít (Vùng 1) và ${r95z2}đ/lít (Vùng 2), ${r95Diff}. Xăng E5 RON 92 có giá ${e5z1}đ/lít tại Vùng 1.`,
			},
			{
				question: "Giá xăng Vùng 1 và Vùng 2 Petrolimex khác nhau như thế nào?",
				answer: "Giá Vùng 1 áp dụng tại các tỉnh/thành gần cảng nhập khẩu và kho đầu mối lớn. Giá Vùng 2 áp dụng cho các tỉnh miền núi, vùng sâu vùng xa và hải đảo do phát sinh chi phí vận chuyển xa (thường cao hơn Vùng 1 khoảng 2%).",
			},
			{
				question: "Lịch điều chỉnh giá xăng dầu tại Việt Nam vào thứ mấy hàng tuần?",
				answer: "Theo quy định điều hành hiện hành của Liên Bộ Công Thương - Tài chính, kỳ điều hành giá xăng dầu diễn ra định kỳ vào 15h00 thứ Năm hàng tuần.",
			},
		] as FaqItem[],
	};
}

export function buildGasSeo(latestRecord: any, locale: "vi" | "en") {
	const dateLabel = formatSeoDate(latestRecord?.date, locale);
	const rows: any[] = latestRecord?.data || [];
	const hn = rows.find((r) => String(r.title || "").includes("Hà Nội")) || rows[0];
	const hcm = rows.find((r) => String(r.title || "").includes("Hồ Chí Minh")) || rows[1];

	const hn12 = hn ? fmtNum(hn.type_1_price, locale) : "-";
	const hcm12 = hcm ? fmtNum(hcm.type_1_price, locale) : "-";

	if (locale === "en") {
		return {
			title: `Vietnam LPG Gas Prices Today ${dateLabel}: 12kg Hanoi ${hn12} VND | Financial News`,
			description: `Retail LPG gas cylinder prices on ${dateLabel} across 34 provinces in Vietnam: Hanoi 12kg ${hn12} VND, Ho Chi Minh City 12kg ${hcm12} VND, plus 45kg commercial rates.`,
			summaryText: `Updated ${dateLabel}: Residential 12kg LPG gas cylinder is priced at ${hn12} VND in Hanoi and ${hcm12} VND in Ho Chi Minh City. Compare all 34 provinces below.`,
			faqs: [
				{
					question: `How much is a 12kg gas cylinder today (${dateLabel})?`,
					answer: `On ${dateLabel}, a 12kg household LPG gas cylinder retails at ${hn12} VND in Hanoi and ${hcm12} VND in Ho Chi Minh City.`,
				},
				{
					question: "How often do retail LPG gas prices change in Vietnam?",
					answer: "Retail LPG gas prices in Vietnam are usually adjusted on the 1st day of each month following international Saudi Aramco CP contract price benchmarks.",
				},
			] as FaqItem[],
		};
	}

	return {
		title: `Giá Gas Hôm Nay ${dateLabel}: Bình 12kg Hà Nội ${hn12}đ, TP.HCM ${hcm12}đ | Financial News`,
		description: `Cập nhật bảng giá gas bình 12kg và bình công nghiệp 45kg hôm nay ${dateLabel} tại 34 tỉnh thành: Hà Nội ${hn12}đ, TP.HCM ${hcm12}đ. Tra cứu nhanh & xuất CSV.`,
		summaryText: `Cập nhật ngày ${dateLabel}: Giá bán lẻ bình gas dân dụng 12kg tại Hà Nội ở mức ${hn12}đ/bình và tại TP. Hồ Chí Minh là ${hcm12}đ/bình. Tra cứu đầy đủ 34 tỉnh thành bên dưới.`,
		faqs: [
			{
				question: `Giá 1 bình gas 12kg hôm nay ${dateLabel} bao nhiêu tiền?`,
				answer: `Ngày ${dateLabel}, giá gas dân dụng bình 12kg niêm yết ở mức ${hn12}đ tại Hà Nội và ${hcm12}đ tại TP. Hồ Chí Minh (tùy khu vực tỉnh thành).`,
			},
			{
				question: "Giá gas bán lẻ tại Việt Nam thường thay đổi vào ngày nào?",
				answer: "Giá gas bán lẻ trong nước thường được các doanh nghiệp đầu mối điều chỉnh định kỳ vào ngày mùng 1 đầu mỗi tháng theo biến động giá hợp đồng thế giới (CP).",
			},
		] as FaqItem[],
	};
}

export function buildElectricSeo(locale: "vi" | "en") {
	if (locale === "en") {
		return {
			faqs: [
				{
					question: "How is residential electricity billed in Vietnam (EVN)?",
					answer: "EVN uses a progressive 6-tier pricing structure: Tier 1 (0-50 kWh), Tier 2 (51-100 kWh), Tier 3 (101-200 kWh), Tier 4 (201-300 kWh), Tier 5 (301-400 kWh), and Tier 6 (401+ kWh), plus 8% VAT.",
				},
				{
					question: "How can I estimate my monthly EVN electricity bill?",
					answer: "Enter your monthly kWh consumption into the EVN Tiered Electricity Bill Estimator at the top of this page to see both pre-VAT subtotal and total payment including 8% VAT.",
				},
			] as FaqItem[],
		};
	}
	return {
		faqs: [
			{
				question: "Biểu giá điện sinh hoạt EVN hiện nay có mấy bậc?",
				answer: "Biểu giá bán lẻ điện sinh hoạt của EVN áp dụng cơ cấu lũy tiến 6 bậc: Bậc 1 (0–50 kWh), Bậc 2 (51–100 kWh), Bậc 3 (101–200 kWh), Bậc 4 (201–300 kWh), Bậc 5 (301–400 kWh) và Bậc 6 (từ 401 kWh trở lên), cộng thuế VAT 8%.",
			},
			{
				question: "Làm sao tính nhanh tiền điện sinh hoạt hàng tháng?",
				answer: "Bạn chỉ cần nhập tổng số điện tiêu thụ (kWh) vào công cụ Ước tính Tiền Điện ngay đầu trang để xem chi tiết tiền điện trước VAT và tổng thanh toán đã gồm 8% VAT.",
			},
		] as FaqItem[],
	};
}

/**
 * Normalize news article titles to prevent all-lowercase or malformed headlines on SERPs.
 */
export function normalizeNewsTitle(rawTitle: string): string {
	const cleaned = String(rawTitle || "").replace(/\s+/g, " ").trim();
	if (!cleaned) return "";
	const isAllLower = cleaned === cleaned.toLowerCase();
	if (isAllLower) {
		return cleaned
			.split(" ")
			.map((word) => (word ? word.charAt(0).toLocaleUpperCase("vi-VN") + word.slice(1) : ""))
			.join(" ");
	}
	return cleaned.charAt(0).toLocaleUpperCase("vi-VN") + cleaned.slice(1);
}

/**
 * Detect whether a synced news article is a short automated summary from third-party outlets.
 * Automated summaries are marked `noindex` to protect domain authority and core tool rankings
 * against Scaled Content Abuse signals.
 */
export function isAutomatedSummaryArticle(article: {
	content?: string;
	summary?: string;
	sources?: { title?: string; url?: string; source?: string }[];
}): boolean {
	const content = String(article?.content || "").trim();
	const hasExternalSources = Array.isArray(article?.sources) && article.sources.length > 0;
	const startsWithAggregatorLead =
		/^(mới đây|theo báo cáo từ|theo thông tin từ|theo nguồn tin|theo\s+[A-ZÀ-Ỹ]|according to|reported by)/i.test(
			content
		);
	if (startsWithAggregatorLead && content.length < 2500) return true;
	if (hasExternalSources && content.length < 1500) return true;
	return false;
}

/**
 * Infer related commodity from article metadata or title/summary keywords for automatic internal linking.
 */
export function detectRelatedCommodity(article: {
	related_commodity?: "gold" | "oil" | "gas" | "electric" | null;
	title?: string;
	summary?: string;
}): "gold" | "oil" | "gas" | "electric" | null {
	if (article?.related_commodity) return article.related_commodity;
	const text = `${article?.title || ""} ${article?.summary || ""}`.toLowerCase();
	if (/\b(vàng|sjc|pnj|nhẫn 24k|vàng miếng|gold|bullion)\b/i.test(text)) return "gold";
	if (/\b(xăng|dầu|petrolimex|ron 95|ron 92|diesel|fuel|oil price)\b/i.test(text)) return "oil";
	if (/\b(giá gas|bình gas|gas 12kg|lpg)\b/i.test(text)) return "gas";
	if (/\b(giá điện|tiền điện|evn|biểu giá điện|electricity)\b/i.test(text)) return "electric";
	return null;
}
