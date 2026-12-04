/* =====================================================================
   Screen.js — محرك لوحة التحكم الرئيسية (Main-screen)
   الغرض: كل أرقام ورسوم الشاشة الرئيسية تُحسب من مصفوفة MONTHLY وحدها،
          فأي تعديل على البيانات ينعكس تلقائياً على الكروت + الرسوم +
          الجدول + قراءات النظام بدون شغل يدوي.
   الترتيب:
     1) البيانات            2) نصوص اللغتين           3) أدوات حساب
     4) حالة الفلتر         5) إعداد Chart.js           6) بناء الرسوم
     7) الكروت/الجدول/القراءات        8) الأحداث والتشغيل
   ===================================================================== */

/* ---------------------------------------------------------------------
   1) البيانات الشهرية — مصدر الحقيقة الوحيد للوحة
   sales: المبيعات | costs: التكاليف | cash: رصيد النقدية
   customers: العملاء النشطون | supplierDue: مستحقات الموردين
   collected: المحصَّل من العملاء | invoices: عدد الفواتير
   --------------------------------------------------------------------- */
const MONTHLY = [
    { m: '2025-11', sales: 138400, costs: 121600, cash: 101200, customers: 38, supplierDue: 52300, collected: 112500, invoices: 84 },
    { m: '2025-12', sales: 149800, costs: 130100, cash: 112600, customers: 41, supplierDue: 55800, collected: 121300, invoices: 92 },
    { m: '2026-01', sales: 142300, costs: 126900, cash: 118400, customers: 40, supplierDue: 58400, collected: 113900, invoices: 88 },
    { m: '2026-02', sales: 158700, costs: 136200, cash: 126900, customers: 45, supplierDue: 60100, collected: 129600, invoices: 97 },
    { m: '2026-03', sales: 171400, costs: 146800, cash: 135200, customers: 49, supplierDue: 63700, collected: 142800, invoices: 105 },
    { m: '2026-04', sales: 163900, costs: 142100, cash: 141800, customers: 47, supplierDue: 66900, collected: 136400, invoices: 99 },
    { m: '2026-05', sales: 182600, costs: 155400, cash: 150300, customers: 53, supplierDue: 69200, collected: 154900, invoices: 112 },
    { m: '2026-06', sales: 195300, costs: 164700, cash: 158900, customers: 57, supplierDue: 72600, collected: 168200, invoices: 119 },
    { m: '2026-07', sales: 188100, costs: 161200, cash: 165400, customers: 55, supplierDue: 75900, collected: 160300, invoices: 114 },
    { m: '2026-08', sales: 204700, costs: 172900, cash: 174600, customers: 61, supplierDue: 78300, collected: 178600, invoices: 126 },
    { m: '2026-09', sales: 215145, costs: 180600, cash: 176900, customers: 64, supplierDue: 80700, collected: 191400, invoices: 133 },
    { m: '2026-10', sales: 226800, costs: 190300, cash: 180500, customers: 68, supplierDue: 84200, collected: 202700, invoices: 141 },
];

/* توزيع التكاليف على البنود (نسب من إجمالي تكاليف الفترة المختارة) */
const COST_MIX = [
    { ar: 'تكلفة البضاعة المباعة', en: 'Cost of goods sold', share: 0.62 },
    { ar: 'رواتب وأجور', en: 'Salaries & wages', share: 0.16 },
    { ar: 'إيجارات ومرافق', en: 'Rent & utilities', share: 0.08 },
    { ar: 'تسويق ومبيعات', en: 'Marketing & sales', share: 0.06 },
    { ar: 'مصاريف تشغيلية', en: 'Operating expenses', share: 0.05 },
    { ar: 'أخرى', en: 'Others', share: 0.03 },
];

/* أعلى العملاء — المبالغ عن السنة الحالية كاملة */
const TOP_CUSTOMERS = [
    { ar: 'مؤسسة النخبة التجارية', en: 'Al-Nokhba Trading', v: 412600 },
    { ar: 'شركة الرياض للتقاول', en: 'Riyadh Contracting Co.', v: 338400 },
    { ar: 'مجموعة الفهد', en: 'Al-Fahad Group', v: 271900 },
    { ar: 'شركة الشرق للاستيراد', en: 'Al-Sharq Import Co.', v: 196300 },
    { ar: 'متجر المدينة', en: 'Madinah Store', v: 141800 },
];

/* أعمار الذمم المدينة (مبالغ لنا عند العملاء) — لقطة آنية لا تتأثر بالفلتر */
const RECEIVABLE_AGING = [
    { ar: '0 - 30 يوم', en: '0 - 30 days', v: 118400 },
    { ar: '31 - 60 يوم', en: '31 - 60 days', v: 64200 },
    { ar: '61 - 90 يوم', en: '61 - 90 days', v: 28700 },
    { ar: 'أكثر من 90 يوم', en: 'Over 90 days', v: 15300 },
];

/* ---------------------------------------------------------------------
   2) نصوص اللغتين الخاصة بالرسوم والتلميحات وقراءات النظام
   (عناوين HTML الثابتة يتولى ترجمتها lang.js)
   --------------------------------------------------------------------- */
const I18N = {
    ar: {
        monthsShort: ['ينا', 'فبر', 'مار', 'أبر', 'ماي', 'يون', 'يول', 'أغس', 'سبت', 'أكت', 'نوف', 'ديس'],
        monthsLong: ['يناير', 'فبراير', 'مارس', 'أبريل', 'مايو', 'يونيو', 'يوليو', 'أغسطس', 'سبتمبر', 'أكتوبر', 'نوفمبر', 'ديسمبر'],
        sales: 'المبيعات', costs: 'التكاليف', profit: 'الأرباح', margin: 'هامش الربح',
        growth: 'معدل النمو', value: 'القيمة', collected: 'المحصَّل', collectRate: 'نسبة التحصيل',
        customers: 'العملاء', supplierDue: 'إلتزامات الموردين',
        inflow: 'مقبوضات', outflow: 'مدفوعات', net: 'صافي التدفق', amount: 'المبلغ',
        monthsWordPl: 'أشهر', singleMonth: 'شهر واحد', safeTarget: 'الهدف 2x',
        coverageSafe: 'المستوى آمن', coverageLow: 'أقل من المستوى الآمن', total: 'الإجمالي',
        alerts: {
            best: { t: 'أفضل شهر', b: (m, p) => `حقق شهر ${m} أعلى صافي ربح في الفترة بـ ${p} SR.` },
            margin: { t: 'هامش الربح', b: (last, avg) => `هامش آخر شهر ${last}% مقابل متوسط ${avg}% لكل الفترة.` },
            collect: { t: 'التحصيلات', b: (rate, rest) => `نسبة التحصيل ${rate}% — ما زال ${rest} SR في ذمة العملاء.` },
            cover: { t: 'تغطية السيولة', b: (cov, state) => `النقدية تغطي مستحقات الموردين ${cov}x — ${state}.` },
            supplier: { t: 'إلتزامات الموردين', b: (g, v) => `نمت إلتزامات الموردين ${g}% خلال الفترة لتصل إلى ${v} SR.` },
            customers: { t: 'قاعدة العملاء', b: (from, to, delta) => `العملاء النشطون من ${from} إلى ${to} (زيادة ${delta} عميل).` },
            cost: { t: 'ضغط التكاليف', b: (rate) => `التكاليف تلتهم ${rate}% من المبيعات — راجع أعلى بنود المصاريف.` },
        },
    },
    en: {
        monthsShort: ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'],
        monthsLong: ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'],
        sales: 'Sales', costs: 'Costs', profit: 'Profits', margin: 'Profit margin',
        growth: 'Growth', value: 'Value', collected: 'Collected', collectRate: 'Collection rate',
        customers: 'Customers', supplierDue: 'Supplier dues',
        inflow: 'Inflow', outflow: 'Outflow', net: 'Net flow', amount: 'Amount',
        monthsWordPl: 'months', singleMonth: 'Single month', safeTarget: 'target 2x',
        coverageSafe: 'safe level', coverageLow: 'below safe level', total: 'Total',
        alerts: {
            best: { t: 'Best month', b: (m, p) => `${m} delivered the highest net profit of the period with ${p} SR.` },
            margin: { t: 'Profit margin', b: (last, avg) => `Last month margin ${last}% against a period average of ${avg}%.` },
            collect: { t: 'Collections', b: (rate, rest) => `Collection rate ${rate}% — ${rest} SR still outstanding with customers.` },
            cover: { t: 'Liquidity coverage', b: (cov, state) => `Cash covers supplier dues ${cov}x — ${state}.` },
            supplier: { t: 'Supplier dues', b: (g, v) => `Supplier obligations grew ${g}% over the period to ${v} SR.` },
            customers: { t: 'Customer base', b: (from, to, delta) => `Active customers moved from ${from} to ${to} (+${delta} customers).` },
            cost: { t: 'Cost pressure', b: (rate) => `Costs absorb ${rate}% of sales — review the largest expense lines.` },
        },
    },
};

/* ---------------------------------------------------------------------
   3) أدوات حساب عامة
   --------------------------------------------------------------------- */
const nf0 = new Intl.NumberFormat('en-US', { maximumFractionDigits: 0 });
const nf1 = new Intl.NumberFormat('en-US', { minimumFractionDigits: 1, maximumFractionDigits: 1 });

const lang = () => (document.documentElement.dir === 'ltr' ? 'en' : 'ar');
const rtl = () => lang() === 'ar';
const T = () => I18N[lang()];

/* "2026-03" -> "مارس 2026" / "March 2026" */
function monthLabel(key, short) {
    const [y, m] = key.split('-').map(Number);
    const list = short ? T().monthsShort : T().monthsLong;
    return `${list[m - 1]} ${y}`;
}

/* قيمة مؤشر داخل شهر (الربح محسوب من المبيعات والتكاليف) */
function metric(row, key) {
    return key === 'profit' ? row.sales - row.costs : row[key];
}

/* مجموع عمود من مصفوفة شهور */
const sumBy = (rows, key) => rows.reduce((acc, r) => acc + metric(r, key), 0);

/* النسبة المئوية من قيمة أساس */
const ratio = (part, base) => (base ? (part / base) * 100 : 0);

/* معامل التغطية (مرة واحدة) — النقدية ÷ إلتزامات الموردين */
const coverageOf = row => (row.supplierDue ? row.cash / row.supplierDue : 0);

/* معدل النمو عن الشهر السابق — محسوب من المصفوفة الكاملة حتى أول شهر في الفلتر */
function growthAt(index, key) {
    if (index <= 0) return null;
    const prev = metric(MONTHLY[index - 1], key);
    const curr = metric(MONTHLY[index], key);
    return prev ? ((curr - prev) / prev) * 100 : null;
}

/* ---------------------------------------------------------------------
   4) حالة الفلتر الزمني
   --------------------------------------------------------------------- */
const state = { from: 0, to: MONTHLY.length - 1 };

const rangeRows = () => MONTHLY.slice(state.from, state.to + 1);

function applyRange(range) {
    const last = MONTHLY.length - 1;
    const lastYear = Number(MONTHLY[last].m.slice(0, 4));

    if (range === 'all') {
        state.from = 0;
    } else if (range === 'year') {
        state.from = MONTHLY.findIndex(r => Number(r.m.slice(0, 4)) === lastYear);
    } else {
        state.from = Math.max(0, last - Number(range) + 1);
    }
    state.to = last;
    syncDateInputs();
}

/* يحوّل تاريخ الحقل إلى رقم الشهر داخل MONTHLY */
function monthIndexOf(dateStr) {
    const key = dateStr.slice(0, 7);
    const idx = MONTHLY.findIndex(r => r.m === key);
    if (idx !== -1) return idx;
    return dateStr < MONTHLY[0].m ? 0 : MONTHLY.length - 1;
}

function syncDateInputs() {
    const fromEl = document.getElementById('from-date');
    const toEl = document.getElementById('to-date');
    if (fromEl) fromEl.value = `${MONTHLY[state.from].m}-01`;
    if (toEl) toEl.value = `${MONTHLY[state.to].m}-28`;
}

/* ---------------------------------------------------------------------
   5) إعداد Chart.js العام + قوالب الخيارات المشتركة
   --------------------------------------------------------------------- */
const PALETTE = {
    sales: '#1d7cd6',
    costs: '#1b3c6e',
    profit: '#12a5b8',
    cash: '#5b8def',
    customers: '#7c5cff',
    suppliers: '#f59e0b',
    soft: '#a9c9ec',
    danger: '#e74c3c',
    mix: ['#1d7cd6', '#1b3c6e', '#5b8def', '#12a5b8', '#a9c9ec', '#cbd5e1'],
};

const charts = {};

function setChart(name, config) {
    const canvas = document.getElementById(name);
    if (!canvas || typeof Chart === 'undefined') return;
    if (charts[name]) charts[name].destroy();
    charts[name] = new Chart(canvas.getContext('2d'), config);
}

/* خيارات أساسية موحدة: خط Cairo + ألوان + دعم RTL في المحاور والتلميحات */
function baseOptions(extra) {
    const isRtl = rtl();
    const o = {
        responsive: true,
        maintainAspectRatio: false,
        interaction: { mode: 'index', intersect: false },
        plugins: {
            legend: {
                display: true,
                position: 'top',
                align: isRtl ? 'end' : 'start',
                rtl: isRtl,
                labels: { boxWidth: 12, boxHeight: 12, usePointStyle: true, color: '#4b5563', font: { size: 12 } },
            },
            tooltip: {
                rtl: isRtl,
                textDirection: isRtl ? 'rtl' : 'ltr',
                backgroundColor: '#0D1424',
                padding: 10,
                titleFont: { size: 13 },
                bodyFont: { size: 12 },
                callbacks: { label: tooltipLabel },
            },
        },
        scales: {},
        animation: { duration: 700 },
    };
    return Object.assign(o, extra || {});
}

/* سطر التلميح — يقرأ نوع الوحدة من dataset.unit */
function tooltipLabel(ctx) {
    const unit = ctx.dataset.unit || 'SR';
    const raw = ctx.parsed.y !== undefined && ctx.parsed.y !== null ? ctx.parsed.y : ctx.parsed.x;
    if (raw === null || raw === undefined) return `${ctx.dataset.label}: —`;
    if (unit === '%') return `${ctx.dataset.label}: ${nf1.format(raw)}%`;
    if (unit === 'count') return `${ctx.dataset.label}: ${nf0.format(raw)}`;
    return `${ctx.dataset.label}: ${nf0.format(raw)} ${unit}`;
}

/* محور القيم (ريال أو نسبة) */
function valueScale(id, position, percent, hideGrid) {
    return {
        id,
        position,
        grid: { color: hideGrid ? 'transparent' : '#eef2f7', drawTicks: false },
        border: { display: false },
        ticks: {
            color: '#7f8c8d',
            font: { size: 11 },
            callback: v => (percent ? `${v}%` : nf0.format(v)),
        },
    };
}

/* محور الأشهر — ينعكس اتجاهه في العربية ليقرأ من اليمين لليسار */
function monthScale() {
    return {
        id: 'x',
        reverse: rtl(),
        grid: { display: false },
        border: { display: false },
        ticks: { color: '#7f8c8d', font: { size: 11 }, maxRotation: 0, autoSkipPadding: 12 },
    };
}

/* ---------------------------------------------------------------------
   6) بناء الرسوم البيانية
   --------------------------------------------------------------------- */
function buildCharts() {
    const rows = rangeRows();
    const labels = rows.map(r => monthLabel(r.m, true));
    const indexes = rows.map(r => MONTHLY.indexOf(r));

    /* ---- 6.1) داشبورد الأعمدة: مبيعات / تكاليف / أرباح + خط هامش الربح ---- */
    setChart('monthlyChart', {
        data: {
            labels,
            datasets: [
                { type: 'bar', label: T().sales, data: rows.map(r => r.sales), backgroundColor: PALETTE.sales, borderRadius: 6, maxBarThickness: 26, yAxisID: 'y', unit: 'SR' },
                { type: 'bar', label: T().costs, data: rows.map(r => r.costs), backgroundColor: PALETTE.costs, borderRadius: 6, maxBarThickness: 26, yAxisID: 'y', unit: 'SR' },
                { type: 'bar', label: T().profit, data: rows.map(r => r.sales - r.costs), backgroundColor: PALETTE.profit, borderRadius: 6, maxBarThickness: 26, yAxisID: 'y', unit: 'SR' },
                { type: 'line', label: T().margin, data: rows.map(r => +ratio(r.sales - r.costs, r.sales).toFixed(1)), borderColor: PALETTE.suppliers, backgroundColor: PALETTE.suppliers, borderWidth: 2, tension: .35, pointRadius: 3, yAxisID: 'y1', unit: '%' },
            ],
        },
        options: baseOptions({
            scales: { x: monthScale(), y: valueScale('y', 'left'), y1: valueScale('y1', 'right', true, true) },
        }),
    });

    /* ---- 6.2) رسوم معدلات النمو ---- */
    growthChart('growthSalesChart', 'sales', indexes, PALETTE.sales);
    growthChart('growthProfitChart', 'profit', indexes, PALETTE.profit);
    growthChart('growthCashChart', 'cash', indexes, PALETTE.cash);
    growthChart('growthCustChart', 'customers', indexes, PALETTE.customers);
    growthChart('growthSupChart', 'supplierDue', indexes, PALETTE.suppliers);

    /* ---- 6.3) معدل التحصيلات من العملاء شهرياً ---- */
    setChart('collectionsChart', {
        data: {
            labels,
            datasets: [
                { type: 'bar', label: T().collected, data: rows.map(r => r.collected), backgroundColor: PALETTE.soft, borderRadius: 6, maxBarThickness: 26, yAxisID: 'y', unit: 'SR' },
                { type: 'line', label: T().collectRate, data: rows.map(r => +ratio(r.collected, r.sales).toFixed(1)), borderColor: PALETTE.sales, backgroundColor: PALETTE.sales, borderWidth: 2, tension: .35, pointRadius: 3, yAxisID: 'y1', unit: '%' },
            ],
        },
        options: baseOptions({
            scales: { x: monthScale(), y: valueScale('y', 'left'), y1: valueScale('y1', 'right', true, true) },
        }),
    });

    /* ---- 6.4) التدفق النقدي: مقبوضات / مدفوعات / صافي التدفق ---- */
    setChart('cashflowChart', {
        type: 'line',
        data: {
            labels,
            datasets: [
                lineDs(T().inflow, rows.map(r => r.collected), PALETTE.sales, true),
                lineDs(T().outflow, rows.map(r => r.costs), PALETTE.suppliers, true),
                { ...lineDs(T().net, rows.map(r => r.collected - r.costs), PALETTE.costs, false), borderDash: [6, 4] },
            ],
        },
        options: baseOptions({ scales: { x: monthScale(), y: valueScale('y', 'left') } }),
    });

    /* ---- 6.5) توزيع التكاليف حسب البند ---- */
    const totalCosts = sumBy(rows, 'costs');
    setChart('costMixChart', {
        type: 'doughnut',
        data: {
            labels: COST_MIX.map(c => (rtl() ? c.ar : c.en)),
            datasets: [{
                data: COST_MIX.map(c => Math.round(totalCosts * c.share)),
                backgroundColor: PALETTE.mix, borderColor: '#ffffff', borderWidth: 2, hoverOffset: 8,
            }],
        },
        options: baseOptions({
            cutout: '62%',
            plugins: {
                legend: { position: rtl() ? 'left' : 'right', rtl: rtl(), labels: { boxWidth: 10, usePointStyle: true, color: '#4b5563', font: { size: 12 } } },
                tooltip: {
                    rtl: rtl(), backgroundColor: '#0D1424', padding: 10,
                    callbacks: {
                        label: ctx => `${ctx.label}: ${nf0.format(ctx.parsed)} SR (${nf1.format(ratio(ctx.parsed, totalCosts))}%)`,
                    },
                },
            },
        }),
    });

    /* ---- 6.6) أعلى 5 عملاء بالمبيعات ---- */
    setChart('topCustChart', {
        type: 'bar',
        data: {
            labels: TOP_CUSTOMERS.map(c => (rtl() ? c.ar : c.en)),
            datasets: [{ label: T().sales, data: TOP_CUSTOMERS.map(c => c.v), backgroundColor: PALETTE.sales, borderRadius: 6, maxBarThickness: 22, unit: 'SR' }],
        },
        options: baseOptions({
            indexAxis: 'y',
            plugins: {
                legend: { display: false },
                tooltip: { rtl: rtl(), backgroundColor: '#0D1424', padding: 10, callbacks: { label: ctx => `${T().sales}: ${nf0.format(ctx.parsed.x)} SR` } },
            },
            scales: {
                x: { reverse: rtl(), grid: { color: '#eef2f7' }, border: { display: false }, ticks: { color: '#7f8c8d', font: { size: 11 }, callback: v => nf0.format(v) } },
                y: { grid: { display: false }, border: { display: false }, ticks: { color: '#4b5563', font: { size: 11 } } },
            },
        }),
    });

    /* ---- 6.7) أعمار الذمم المدينة ---- */
    setChart('agingChart', {
        type: 'bar',
        data: {
            labels: RECEIVABLE_AGING.map(a => (rtl() ? a.ar : a.en)),
            datasets: [{
                label: T().amount, data: RECEIVABLE_AGING.map(a => a.v),
                backgroundColor: [PALETTE.sales, PALETTE.cash, PALETTE.suppliers, PALETTE.danger],
                borderRadius: 6, maxBarThickness: 46, unit: 'SR',
            }],
        },
        options: baseOptions({
            plugins: {
                legend: { display: false },
                tooltip: { rtl: rtl(), backgroundColor: '#0D1424', padding: 10, callbacks: { label: ctx => `${T().amount}: ${nf0.format(ctx.parsed.y)} SR` } },
            },
            scales: { x: monthScale(), y: valueScale('y', 'left') },
        }),
    });
}

/* dataset خطي مختصر */
function lineDs(label, data, color, fill) {
    return {
        type: 'line', label, data, unit: 'SR',
        borderColor: color, backgroundColor: color, borderWidth: 2, tension: .35,
        pointRadius: 2, fill,
    };
}

/* رسم نمو واحد: أعمدة للقيمة + خط للنسبة المئوية */
function growthChart(canvasId, key, indexes, color) {
    const rows = rangeRows();
    const values = rows.map(r => metric(r, key));
    const growths = indexes.map(i => {
        const g = growthAt(i, key);
        return g === null ? null : +g.toFixed(1);
    });

    setChart(canvasId, {
        data: {
            labels: rows.map(r => monthLabel(r.m, true)),
            datasets: [
                { type: 'bar', label: T().value, data: values, backgroundColor: `${color}33`, borderRadius: 6, maxBarThickness: 22, yAxisID: 'y1', unit: key === 'customers' ? 'count' : 'SR' },
                {
                    type: 'line', label: T().growth, data: growths, borderColor: color, backgroundColor: color,
                    borderWidth: 2.5, tension: .35, fill: true, spanGaps: false,
                    pointRadius: ctx => (growths[ctx.dataIndex] < 0 ? 5 : 3),
                    pointBackgroundColor: ctx => (growths[ctx.dataIndex] < 0 ? PALETTE.danger : color),
                    yAxisID: 'y', unit: '%',
                },
            ],
        },
        options: baseOptions({
            scales: { x: monthScale(), y: valueScale('y', 'left', true), y1: valueScale('y1', 'right', false, true) },
        }),
    });
}

/* ---------------------------------------------------------------------
   7) الكروت + الشارات + الجدول + قراءات النظام
   --------------------------------------------------------------------- */
function setText(id, value) {
    const el = document.getElementById(id);
    if (el) el.textContent = value;
}

function setBadge(id, value, positive) {
    const el = document.getElementById(id);
    if (!el) return;
    el.className = `badge ${positive ? 'positive' : 'negative'}`;
    el.innerHTML = `<i class="fa-solid ${positive ? 'fa-arrow-up' : 'fa-arrow-down'}"></i> ${value}`;
}

function renderKPIs() {
    const rows = rangeRows();
    const last = rows[rows.length - 1];
    const lastIdx = MONTHLY.indexOf(last);

    const sales = sumBy(rows, 'sales');
    const costs = sumBy(rows, 'costs');
    const profit = sales - costs;
    const collected = sumBy(rows, 'collected');
    const invoices = sumBy(rows, 'invoices');
    const coverage = coverageOf(last);

    /* نطاق الفترة كما يظهر أسفل عنوان كل كارت */
    const scope = rows.length === 1 ? T().singleMonth : `${rows.length} ${T().monthsWordPl}`;
    ['kpi-scope-1', 'kpi-scope-2', 'kpi-scope-3', 'kpi-scope-4'].forEach(id => setText(id, scope));

    setText('kpi-sales-value', nf0.format(sales));
    setText('kpi-costs-value', nf0.format(costs));
    setText('kpi-profit-value', nf0.format(profit));
    setText('kpi-cash-value', nf1.format(coverage));

    const salesGrowth = growthAt(lastIdx, 'sales') || 0;
    setBadge('kpi-sales-badge', `${nf1.format(Math.abs(salesGrowth))}%`, salesGrowth >= 0);

    const costsBadge = document.getElementById('kpi-costs-badge');
    if (costsBadge) {
        costsBadge.className = 'badge warning';
        costsBadge.innerHTML = `<i class="fa-solid fa-percent"></i> ${nf1.format(ratio(costs, sales))}%`;
    }

    setBadge('kpi-profit-badge', `${nf1.format(ratio(profit, sales))}%`, profit >= 0);

    const coverBadge = document.getElementById('kpi-cash-badge');
    if (coverBadge) {
        const safe = coverage >= 2;
        coverBadge.className = `badge ${safe ? 'positive' : 'negative'}`;
        coverBadge.innerHTML = `<i class="fa-solid ${safe ? 'fa-shield-halved' : 'fa-triangle-exclamation'}"></i> ${T().safeTarget}`;
    }

    /* الكروت المصغرة */
    setText('mini-invoices-value', nf0.format(invoices));
    setText('mini-avg-value', nf0.format(sales / (invoices || 1)));
    setText('mini-collect-value', `${nf1.format(ratio(collected, sales))}%`);
    setText('mini-receivable-value', nf0.format(sumBy(RECEIVABLE_AGING, 'v')));
    setText('mini-customers-value', nf0.format(last.customers));
}

/* الشارات العلوية لكل رسم نمو: حجم التغير خلال الفترة */
function renderPills() {
    const rows = rangeRows();
    const lastIdx = MONTHLY.indexOf(rows[rows.length - 1]);

    const map = [
        ['pill-growth-sales', 'sales'],
        ['pill-growth-profit', 'profit'],
        ['pill-growth-cash', 'cash'],
        ['pill-growth-customers', 'customers'],
        ['pill-growth-suppliers', 'supplierDue'],
    ];

    map.forEach(([id, key]) => {
        const el = document.getElementById(id);
        if (!el) return;

        let total;
        if (rows.length === 1) {
            total = growthAt(lastIdx, key);
        } else {
            const first = metric(rows[0], key);
            total = ratio(metric(rows[rows.length - 1], key) - first, first);
        }
        if (total === null) total = 0;

        el.className = `pill ${total >= 0 ? 'up' : 'down'}`;
        el.innerHTML = `<i class="fa-solid fa-arrow-${total >= 0 ? 'up' : 'down'}"></i> ${nf1.format(Math.abs(total))}%`;
    });
}

function renderTable() {
    const body = document.getElementById('monthly-table-body');
    const foot = document.getElementById('monthly-table-foot');
    if (!body || !foot) return;

    const rows = rangeRows();
    const profits = rows.map(r => r.sales - r.costs);
    const best = profits.indexOf(Math.max(...profits));

    body.innerHTML = rows.map((r, i) => {
        const profit = r.sales - r.costs;
        const margin = ratio(profit, r.sales);
        return `<tr class="${i === best ? 'best-month' : ''}">
            <td>${monthLabel(r.m)}</td>
            <td>${nf0.format(r.sales)}</td>
            <td>${nf0.format(r.costs)}</td>
            <td>${nf0.format(profit)}</td>
            <td class="${margin >= 15 ? 'trend-up' : 'trend-down'}">${nf1.format(margin)}%</td>
            <td>${nf0.format(r.collected)}</td>
            <td>${nf1.format(ratio(r.collected, r.sales))}%</td>
            <td>${r.customers}</td>
        </tr>`;
    }).join('');

    const sales = sumBy(rows, 'sales');
    const costs = sumBy(rows, 'costs');
    const collected = sumBy(rows, 'collected');
    foot.innerHTML = `<tr>
        <td>${T().total}</td>
        <td>${nf0.format(sales)}</td>
        <td>${nf0.format(costs)}</td>
        <td>${nf0.format(sales - costs)}</td>
        <td>${nf1.format(ratio(sales - costs, sales))}%</td>
        <td>${nf0.format(collected)}</td>
        <td>${nf1.format(ratio(collected, sales))}%</td>
        <td>${rows[rows.length - 1].customers}</td>
    </tr>`;
}

/* قراءات النظام السريعة — محسوبة من بيانات الفترة نفسها */
function renderAlerts() {
    const list = document.getElementById('alerts-list');
    if (!list) return;

    const rows = rangeRows();
    const A = T().alerts;
    const first = rows[0];
    const last = rows[rows.length - 1];

    const sales = sumBy(rows, 'sales');
    const costs = sumBy(rows, 'costs');
    const profit = sales - costs;
    const collected = sumBy(rows, 'collected');
    const coverage = coverageOf(last);

    const profits = rows.map(r => r.sales - r.costs);
    const bestIdx = profits.indexOf(Math.max(...profits));

    const items = [
        { tone: 'good', icon: 'fa-trophy', t: A.best.t, b: A.best.b(monthLabel(rows[bestIdx].m), nf0.format(profits[bestIdx])) },
        { tone: 'info', icon: 'fa-percent', t: A.margin.t, b: A.margin.b(nf1.format(ratio(last.sales - last.costs, last.sales)), nf1.format(ratio(profit, sales))) },
        { tone: 'warn', icon: 'fa-hand-holding-dollar', t: A.collect.t, b: A.collect.b(nf1.format(ratio(collected, sales)), nf0.format(sales - collected)) },
        { tone: coverage >= 2 ? 'good' : 'risk', icon: 'fa-shield-halved', t: A.cover.t, b: A.cover.b(nf1.format(coverage), coverage >= 2 ? T().coverageSafe : T().coverageLow) },
        { tone: 'warn', icon: 'fa-industry', t: A.supplier.t, b: A.supplier.b(nf1.format(Math.abs(ratio(last.supplierDue - first.supplierDue, first.supplierDue))), nf0.format(last.supplierDue)) },
        { tone: 'good', icon: 'fa-users', t: A.customers.t, b: A.customers.b(first.customers, last.customers, last.customers - first.customers) },
        { tone: ratio(costs, sales) > 88 ? 'risk' : 'info', icon: 'fa-fire', t: A.cost.t, b: A.cost.b(nf1.format(ratio(costs, sales))) },
    ];

    list.innerHTML = items.map(i => `<li class="alert-item tone-${i.tone}">
        <span class="alert-icon"><i class="fa-solid ${i.icon}"></i></span>
        <span class="alert-texts">
            <span class="alert-title">${i.t}</span>
            <span class="alert-body">${i.b}</span>
        </span>
    </li>`).join('');
}

/* ---------------------------------------------------------------------
   8) التشغيل + الأحداث
   --------------------------------------------------------------------- */
function renderAll() {
    renderKPIs();
    renderPills();
    buildCharts();
    renderTable();
    renderAlerts();
}

document.addEventListener('DOMContentLoaded', () => {
    if (typeof Chart !== 'undefined') {
        Chart.defaults.font.family = "'Cairo', sans-serif";
        Chart.defaults.color = '#4b5563';
    }

    applyRange('year');
    renderAll();

    /* أزرار النطاق السريع */
    document.querySelectorAll('.range-btn').forEach(btn => {
        btn.addEventListener('click', () => {
            document.querySelectorAll('.range-btn').forEach(b => b.classList.remove('active'));
            btn.classList.add('active');
            applyRange(btn.dataset.range);
            renderAll();
        });
    });

    /* زر تطبيق الفلتر اليدوي */
    const applyBtn = document.getElementById('btn-filter');
    if (applyBtn) {
        applyBtn.addEventListener('click', () => {
            const fromEl = document.getElementById('from-date');
            const toEl = document.getElementById('to-date');
            if (!fromEl.value || !toEl.value) return;
            let f = monthIndexOf(fromEl.value);
            let t = monthIndexOf(toEl.value);
            if (f > t) [f, t] = [t, f];
            state.from = f;
            state.to = t;
            document.querySelectorAll('.range-btn').forEach(b => b.classList.remove('active'));
            renderAll();
        });
    }

    /* lang.js بيغيّر dir على وسم html — أي تغيير لغة يعيد بناء الرسوم */
    new MutationObserver(() => renderAll())
        .observe(document.documentElement, { attributes: true, attributeFilter: ['dir', 'lang'] });
});
