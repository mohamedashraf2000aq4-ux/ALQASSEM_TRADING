/* =====================================================================
   Screen.js — محرك لوحة التحكم الرئيسية (Main-screen)

   الغرض: كل أرقام ورسوم الشاشة الرئيسية تُحسب من مصفوفة MONTHLY وحدها،
          فأي تعديل على البيانات ينعكس تلقائياً على الكروت + الرسوم +
          الجدول + قراءات النظام بدون شغل يدوي.

   ترتيب الملف:
     1) البيانات               -> الأرقام اللي بيتغذّى عليها النظام
     2) نصوص اللغتين           -> الكلمات العربية والإنجليزية
     3) جمل القراءات السريعة    -> العبارات اللي تظهر في قائمة الملاحظات
     4) أدوات حساب بسيطة        -> دوال مجموع ونسبة ونمو
     5) حالة الفلتر الزمني      -> شهور البداية والنهاية المختارة
     6) إعداد Chart.js          -> ألوان + خيارات مشتركة + المحاور
     7) بناء الرسوم البيانية     -> رسم رسم بالسمة
     8) الكروت والشريط والجدول  -> نصوص الصفحة
     9) التشغيل والأحداث        -> أزرار الفلترة وتبديل اللغة

   جدول التعديلات السريعة (لو عايز تغيّر حاجة في المستقبل):
   | عايز تغيّر            | المكان                          |
   | ---------------------- | ------------------------------- |
   | أرقام الشهور           | MONTHLY                         |
   | بنود التكاليف          | COST_MIX                        |
   | أسماء العملاء الكبار   | TOP_CUSTOMERS                   |
   | أعمار الذمم           | RECEIVABLE_AGING                |
   | ألوان الرسوم           | PALETTE                         |
   | شكل كل الرسوم          | baseOptions + monthScale + valueScale |
   | معدل نمو معين          | buildGrowthChart                |
   | عبارة في الملاحظات      | دوال alertXxx                   |
   ===================================================================== */


/* =====================================================================
   1) البيانات الشهرية — مصدر الحقيقة الوحيد للوحة
   sales: المبيعات | costs: التكاليف | cash: رصيد النقدية
   customers: العملاء النشطون | supplierDue: مستحقات الموردين
   collected: المحصَّل من العملاء | invoices: عدد الفواتير
   ===================================================================== */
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

/* توزيع التكاليف على البنود (share = نصيب البند من إجمالي تكاليف الفترة) */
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


/* =====================================================================
   2) نصوص اللغتين الخاصة بالرسوم والكروت
   (عناوين HTML الثابتة يتولى ترجمتها ملف lang.js)
   ===================================================================== */
const I18N = {
    ar: {
        monthsShort: ['ينا', 'فبر', 'مار', 'أبر', 'ماي', 'يون', 'يول', 'أغس', 'سبت', 'أكت', 'نوف', 'ديس'],
        monthsLong: ['يناير', 'فبراير', 'مارس', 'أبريل', 'مايو', 'يونيو', 'يوليو', 'أغسطس', 'سبتمبر', 'أكتوبر', 'نوفمبر', 'ديسمبر'],
        sales: 'المبيعات',
        costs: 'التكاليف',
        profit: 'الأرباح',
        margin: 'هامش الربح',
        growth: 'معدل النمو عن الشهر السابق',
        collected: 'المحصَّل',
        collectRate: 'نسبة التحصيل',
        customers: 'العملاء',
        supplierDue: 'إلتزامات الموردين',
        inflow: 'مقبوضات',
        outflow: 'مدفوعات',
        net: 'صافي التدفق',
        amount: 'المبلغ',
        monthsWordPl: 'أشهر',
        singleMonth: 'شهر واحد',
        safeTarget: 'الهدف 2x',
        coverageSafe: 'المستوى آمن',
        coverageLow: 'أقل من المستوى الآمن',
        total: 'الإجمالي',
        noGrowth: 'لا يوجد شهر سابق',
        alertsTitles: {
            best: 'أفضل شهر',
            margin: 'هامش الربح',
            collect: 'التحصيلات',
            cover: 'تغطية السيولة',
            supplier: 'إلتزامات الموردين',
            customers: 'قاعدة العملاء',
            cost: 'ضغط التكاليف',
        },
    },
    en: {
        monthsShort: ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'],
        monthsLong: ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'],
        sales: 'Sales',
        costs: 'Costs',
        profit: 'Profits',
        margin: 'Profit margin',
        growth: 'Growth vs previous month',
        collected: 'Collected',
        collectRate: 'Collection rate',
        customers: 'Customers',
        supplierDue: 'Supplier dues',
        inflow: 'Inflow',
        outflow: 'Outflow',
        net: 'Net flow',
        amount: 'Amount',
        monthsWordPl: 'months',
        singleMonth: 'Single month',
        safeTarget: 'target 2x',
        coverageSafe: 'safe level',
        coverageLow: 'below safe level',
        total: 'Total',
        noGrowth: 'No previous month',
        alertsTitles: {
            best: 'Best month',
            margin: 'Profit margin',
            collect: 'Collections',
            cover: 'Liquidity coverage',
            supplier: 'Supplier dues',
            customers: 'Customer base',
            cost: 'Cost pressure',
        },
    },
};


/* =====================================================================
   3) جمل قراءات النظام — عبارة واحدة لكل لغة، بدون دوال داخل الكائنات
   ===================================================================== */
function alertBest(monthName, profit) {
    if (pageLang() === 'ar') {
        return 'حقق شهر ' + monthName + ' أعلى صافي ربح في الفترة بـ ' + profit + ' SR.';
    }
    return monthName + ' delivered the highest net profit of the period with ' + profit + ' SR.';
}

function alertMargin(lastMargin, avgMargin) {
    if (pageLang() === 'ar') {
        return 'هامش آخر شهر ' + lastMargin + '% مقابل متوسط ' + avgMargin + '% لكل الفترة.';
    }
    return 'Last month margin ' + lastMargin + '% against a period average of ' + avgMargin + '%.';
}

function alertCollect(rate, rest) {
    if (pageLang() === 'ar') {
        return 'نسبة التحصيل ' + rate + '% — ما زال ' + rest + ' SR في ذمة العملاء.';
    }
    return 'Collection rate ' + rate + '% — ' + rest + ' SR still outstanding with customers.';
}

function alertCover(coverage, state) {
    if (pageLang() === 'ar') {
        return 'النقدية تغطي مستحقات الموردين ' + coverage + 'x — ' + state + '.';
    }
    return 'Cash covers supplier dues ' + coverage + 'x — ' + state + '.';
}

function alertSupplier(growth, value) {
    if (pageLang() === 'ar') {
        return 'نمت إلتزامات الموردين ' + growth + '% خلال الفترة لتصل إلى ' + value + ' SR.';
    }
    return 'Supplier obligations grew ' + growth + '% over the period to ' + value + ' SR.';
}

function alertCustomers(from, to, delta) {
    if (pageLang() === 'ar') {
        return 'العملاء النشطون من ' + from + ' إلى ' + to + ' (زيادة ' + delta + ' عميل).';
    }
    return 'Active customers moved from ' + from + ' to ' + to + ' (+' + delta + ' customers).';
}

function alertCost(rate) {
    if (pageLang() === 'ar') {
        return 'التكاليف تلتهم ' + rate + '% من المبيعات — راجع أعلى بنود المصاريف.';
    }
    return 'Costs absorb ' + rate + '% of sales — review the largest expense lines.';
}


/* =====================================================================
   4) أدوات حساب بسيطة
   ===================================================================== */

/* تنسيق الأرقام بفاصل الآلاف: 226800 -> 226,800 */
const NUMBER_FORMATTER = new Intl.NumberFormat('en-US', { maximumFractionDigits: 0 });

/* تنسيق الأرقام بخلية عشرية واحدة: 4.713 -> 4.7 */
const DECIMAL_FORMATTER = new Intl.NumberFormat('en-US', { minimumFractionDigits: 1, maximumFractionDigits: 1 });

function formatNumber(value) {
    return NUMBER_FORMATTER.format(value);
}

function formatDecimal(value) {
    return DECIMAL_FORMATTER.format(value);
}

/* تقريب لعدد خانات عشوائية محدد */
function roundTo(value, digits) {
    const factor = Math.pow(10, digits);
    return Math.round(value * factor) / factor;
}

/* اللغة الحالية: الصفحة الأم بتغيّر dir على وسم html
   ملاحظة مهمة: اسم أي متغير أو دالة هنا لازم ما يتكررش مع أسماء ملف lang.js
   (مثلاً lang.js فيه متغير اسمه currentLang) — التكرار يلغي تحميل lang.js
   بالكامل فيوقف ترجمة الصفحة داخل الآي‑فريم. */
function pageLang() {
    if (document.documentElement.dir === 'ltr') {
        return 'en';
    }
    return 'ar';
}

function isRTL() {
    return pageLang() === 'ar';
}

/* كائن النصوص للغة الحالية */
function textOf() {
    return I18N[pageLang()];
}

/* "2026-03" -> "مارس 2026" أو "مار 2026" حسب shortName */
function monthLabel(key, shortName) {
    const parts = key.split('-');
    const year = parts[0];
    const monthNumber = Number(parts[1]);
    let names = textOf().monthsLong;
    if (shortName === true) {
        names = textOf().monthsShort;
    }
    return names[monthNumber - 1] + ' ' + year;
}

/* أسماء شهور الفترة المختارة (الاسم المختصر، ده محور الأفقي) */
function monthLabels(rows) {
    const labels = [];
    for (let i = 0; i < rows.length; i++) {
        labels[i] = monthLabel(rows[i].m, true);
    }
    return labels;
}

/* رقم الشهر داخل مصفوفة MONTHLY كاملة */
function indexOfMonth(key) {
    for (let i = 0; i < MONTHLY.length; i++) {
        if (MONTHLY[i].m === key) {
            return i;
        }
    }
    return -1;
}

/* قيمة مؤشر داخل صف شهر — الربح محسوب من المبيعات والتكاليف */
function metric(row, key) {
    if (key === 'profit') {
        return row.sales - row.costs;
    }
    return row[key];
}

/* مجموع عمود من مصفوفة شهور */
function sumColumn(rows, key) {
    let total = 0;
    for (let i = 0; i < rows.length; i++) {
        total = total + metric(rows[i], key);
    }
    return total;
}

/* النسبة المئوية من قيمة أساس */
function percentOf(part, base) {
    if (base === 0) {
        return 0;
    }
    return (part / base) * 100;
}

/* معامل التغطية (مرة واحدة) — النقدية ÷ إلتزامات الموردين */
function coverageOf(row) {
    if (row.supplierDue === 0) {
        return 0;
    }
    return row.cash / row.supplierDue;
}

/* معدل النمو عن الشهر السابق — محسوب من المصفوفة الكاملة،
   وأول شهر في القائمة كلها مالوش سابق فيرجع null */
function growthAt(index, key) {
    if (index <= 0) {
        return null;
    }
    const previous = metric(MONTHLY[index - 1], key);
    const current = metric(MONTHLY[index], key);
    if (previous === 0) {
        return null;
    }
    return ((current - previous) / previous) * 100;
}


/* =====================================================================
   5) حالة الفلتر الزمني — أرقام الشهور من وإلى
   ===================================================================== */
const state = { from: 0, to: MONTHLY.length - 1 };

/* شهور الفترة المختارة */
function getRangeRows() {
    const rows = [];
    for (let i = state.from; i <= state.to; i++) {
        rows[i - state.from] = MONTHLY[i];
    }
    return rows;
}

/* زر النطاق السريع: 1 / 3 / 6 شهور أو year أو all */
function applyRange(range) {
    const last = MONTHLY.length - 1;
    const lastYear = Number(MONTHLY[last].m.slice(0, 4));

    if (range === 'all') {
        state.from = 0;
    } else if (range === 'year') {
        state.from = 0;
        for (let i = 0; i < MONTHLY.length; i++) {
            if (Number(MONTHLY[i].m.slice(0, 4)) === lastYear) {
                state.from = i;
                break;
            }
        }
    } else {
        const count = Number(range);
        state.from = last - count + 1;
        if (state.from < 0) {
            state.from = 0;
        }
    }
    state.to = last;
    syncDateInputs();
}

/* يحوّل تاريخ الحقل إلى رقم الشهر داخل MONTHLY */
function monthIndexOf(dateStr) {
    const key = dateStr.slice(0, 7);
    const found = indexOfMonth(key);
    if (found !== -1) {
        return found;
    }
    if (dateStr < MONTHLY[0].m) {
        return 0;
    }
    return MONTHLY.length - 1;
}

/* يكتب الشهور المختارة داخل حقلي التواريخ */
function syncDateInputs() {
    const fromEl = document.getElementById('from-date');
    const toEl = document.getElementById('to-date');
    if (fromEl !== null) {
        fromEl.value = MONTHLY[state.from].m + '-01';
    }
    if (toEl !== null) {
        toEl.value = MONTHLY[state.to].m + '-28';
    }
}


/* =====================================================================
   6) إعداد Chart.js — الألوان + الخيارات المشتركة + المحاور
   ===================================================================== */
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

/* كل رسم في صفحة واحدة باسمه، عشان ندمره ونعيد بناءه عند تغيير الفلتر */
const charts = {};

function setChart(canvasId, config) {
    const canvas = document.getElementById(canvasId);
    if (canvas === null || typeof Chart === 'undefined') {
        return;
    }
    if (charts[canvasId]) {
        charts[canvasId].destroy();
    }
    charts[canvasId] = new Chart(canvas.getContext('2d'), config);
}

/* سطر التلميح — يقرأ نوع الوحدة من dataset.unit */
function tooltipLabel(context) {
    let unit = context.dataset.unit;
    if (unit === undefined) {
        unit = 'SR';
    }
    let value = context.parsed.y;
    if (value === undefined || value === null) {
        value = context.parsed.x;
    }
    const label = context.dataset.label + ': ';
    if (value === null || value === undefined) {
        return label + '—';
    }
    if (unit === '%') {
        return label + formatDecimal(value) + '%';
    }
    if (unit === 'count') {
        return label + formatNumber(value);
    }
    return label + formatNumber(value) + ' ' + unit;
}

/* خيارات أساسية موحدة لكل الرسوم: خط Cairo + ألوان + دعم RTL
   كل رسم ياخد Object عادي وبعدين يعدّل اللي محتاجه بس */
function baseOptions() {
    const rtlNow = isRTL();
    const options = {
        responsive: true,
        maintainAspectRatio: false,
        interaction: { mode: 'index', intersect: false },
        plugins: {
            legend: {
                display: true,
                position: 'top',
                align: 'start',
                rtl: rtlNow,
                labels: { boxWidth: 12, boxHeight: 12, usePointStyle: true, color: '#4b5563', font: { size: 12 } },
            },
            tooltip: {
                rtl: rtlNow,
                textDirection: 'rtl',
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
    if (rtlNow === false) {
        options.plugins.legend.align = 'start';
        options.plugins.tooltip.textDirection = 'ltr';
    } else {
        options.plugins.legend.align = 'end';
    }
    return options;
}

/* محور الأشهر الأفقي — ينعكس اتجاهه في العربية ليقرأ من اليمين لليسار */
function monthScale() {
    return {
        id: 'x',
        reverse: isRTL(),
        grid: { display: false },
        border: { display: false },
        ticks: { color: '#7f8c8d', font: { size: 11 }, maxRotation: 0, autoSkipPadding: 12 },
    };
}

/* محور القيم: isPercent = true يعرض علامة % — hideGridLines للأيمن المخفي */
function valueScale(id, position, isPercent, hideGridLines) {
    const scale = {
        id: id,
        position: position,
        grid: { color: '#eef2f7', drawTicks: false },
        border: { display: false },
        ticks: {
            color: '#7f8c8d',
            font: { size: 11 },
            callback: function (value) {
                if (isPercent === true) {
                    return value + '%';
                }
                return formatNumber(value);
            },
        },
    };
    if (hideGridLines === true) {
        scale.grid.color = 'transparent';
    }
    return scale;
}

/* محور النسبة المئوية المفرد لرسوم النمو — فيه خط سفلي عند الصفر */
function percentScale() {
    const scale = valueScale('y', 'left', true, false);
    scale.grid.color = '#eef2f7';
    scale.suggestedMin = -10;
    scale.suggestedMax = 10;
    return scale;
}


/* =====================================================================
   7) بناء الرسوم البيانية — رسم رسم
   ===================================================================== */
function buildCharts() {
    const rows = getRangeRows();
    const labels = monthLabels(rows);

    buildMonthlyChart(rows, labels);
    buildGrowthChart('growthSalesChart', 'sales', PALETTE.sales);
    buildGrowthChart('growthProfitChart', 'profit', PALETTE.profit);
    buildGrowthChart('growthCashChart', 'cash', PALETTE.cash);
    buildGrowthChart('growthCustChart', 'customers', PALETTE.customers);
    buildGrowthChart('growthSupChart', 'supplierDue', PALETTE.suppliers);
    buildCollectionsChart(rows, labels);
    buildCashflowChart(rows, labels);
    buildCostMixChart(rows);
    buildTopCustomersChart();
    buildAgingChart();
}

/* ---- 7.1) داشبورد الأعمدة: مبيعات / تكاليف / أرباح + خط هامش الربح ---- */
function buildMonthlyChart(rows, labels) {
    const salesValues = [];
    const costsValues = [];
    const profitValues = [];
    const marginValues = [];

    for (let i = 0; i < rows.length; i++) {
        salesValues[i] = rows[i].sales;
        costsValues[i] = rows[i].costs;
        profitValues[i] = rows[i].sales - rows[i].costs;
        marginValues[i] = roundTo(percentOf(rows[i].sales - rows[i].costs, rows[i].sales), 1);
    }

    const valueScaleLeft = valueScale('y', 'left', false, false);
    const percentScaleRight = valueScale('y1', 'right', true, true);

    const config = {
        data: {
            labels: labels,
            datasets: [
                { type: 'bar', label: textOf().sales, data: salesValues, backgroundColor: PALETTE.sales, borderRadius: 6, maxBarThickness: 26, yAxisID: 'y', unit: 'SR' },
                { type: 'bar', label: textOf().costs, data: costsValues, backgroundColor: PALETTE.costs, borderRadius: 6, maxBarThickness: 26, yAxisID: 'y', unit: 'SR' },
                { type: 'bar', label: textOf().profit, data: profitValues, backgroundColor: PALETTE.profit, borderRadius: 6, maxBarThickness: 26, yAxisID: 'y', unit: 'SR' },
                { type: 'line', label: textOf().margin, data: marginValues, borderColor: PALETTE.suppliers, backgroundColor: PALETTE.suppliers, borderWidth: 2, tension: 0.35, pointRadius: 3, yAxisID: 'y1', unit: '%' },
            ],
        },
    };
    config.options = baseOptions();
    config.options.scales.x = monthScale();
    config.options.scales.y = valueScaleLeft;
    config.options.scales.y1 = percentScaleRight;

    setChart('monthlyChart', config);
}

/* ---- 7.2) رسوم معدلات النمو: أعمدة نسبة فقط، بدون خطوط متداخلة ----
   كل شهر عمود واحد：% التغير عن الشهر اللي قبله.
   الأخضر/اللون الأساسي = زيادة، الأحمر = نقص. ---- */
function buildGrowthChart(canvasId, key, color) {
    const rows = getRangeRows();
    const growthValues = [];
    const barColors = [];

    for (let i = 0; i < rows.length; i++) {
        const indexOfRow = indexOfMonth(rows[i].m);
        const growth = growthAt(indexOfRow, key);
        if (growth === null) {
            growthValues[i] = null;
            barColors[i] = PALETTE.soft;
        } else {
            growthValues[i] = roundTo(growth, 1);
            if (growth < 0) {
                barColors[i] = PALETTE.danger;
            } else {
                barColors[i] = color;
            }
        }
    }

    const config = {
        data: {
            labels: monthLabels(rows),
            datasets: [
                {
                    type: 'bar',
                    label: textOf().growth,
                    data: growthValues,
                    backgroundColor: barColors,
                    borderRadius: 5,
                    maxBarThickness: 34,
                    yAxisID: 'y',
                    unit: '%',
                },
            ],
        },
    };
    config.options = baseOptions();
    /* سطر واحد للبيانات فلا حاجة لمفتاح ألوان فوق الرسم */
    config.options.plugins.legend.display = false;
    config.options.scales.x = monthScale();
    config.options.scales.y = percentScale();

    setChart(canvasId, config);
}

/* ---- 7.3) معدل التحصيلات من العملاء شهرياً ---- */
function buildCollectionsChart(rows, labels) {
    const collectedValues = [];
    const rateValues = [];

    for (let i = 0; i < rows.length; i++) {
        collectedValues[i] = rows[i].collected;
        rateValues[i] = roundTo(percentOf(rows[i].collected, rows[i].sales), 1);
    }

    const config = {
        data: {
            labels: labels,
            datasets: [
                { type: 'bar', label: textOf().collected, data: collectedValues, backgroundColor: PALETTE.soft, borderRadius: 6, maxBarThickness: 26, yAxisID: 'y', unit: 'SR' },
                { type: 'line', label: textOf().collectRate, data: rateValues, borderColor: PALETTE.sales, backgroundColor: PALETTE.sales, borderWidth: 2, tension: 0.35, pointRadius: 3, yAxisID: 'y1', unit: '%' },
            ],
        },
    };
    config.options = baseOptions();
    config.options.scales.x = monthScale();
    config.options.scales.y = valueScale('y', 'left', false, false);
    config.options.scales.y1 = valueScale('y1', 'right', true, true);

    setChart('collectionsChart', config);
}

/* ---- 7.4) التدفق النقدي: مقبوضات / مدفوعات / صافي التدفق ---- */
function buildCashflowChart(rows, labels) {
    const inflowValues = [];
    const outflowValues = [];
    const netValues = [];

    for (let i = 0; i < rows.length; i++) {
        inflowValues[i] = rows[i].collected;
        outflowValues[i] = rows[i].costs;
        netValues[i] = rows[i].collected - rows[i].costs;
    }

    const inflowSet = lineDataSet(textOf().inflow, inflowValues, PALETTE.sales, true);
    const outflowSet = lineDataSet(textOf().outflow, outflowValues, PALETTE.suppliers, true);
    const netSet = lineDataSet(textOf().net, netValues, PALETTE.costs, false);
    netSet.borderDash = [6, 4];

    const config = {
        type: 'line',
        data: {
            labels: labels,
            datasets: [inflowSet, outflowSet, netSet],
        },
    };
    config.options = baseOptions();
    config.options.scales.x = monthScale();
    config.options.scales.y = valueScale('y', 'left', false, false);

    setChart('cashflowChart', config);
}

/* dataset خطي مختصر — يُستخدم في رسم التدفق النقدي */
function lineDataSet(label, data, color, withFill) {
    return {
        type: 'line',
        label: label,
        data: data,
        unit: 'SR',
        borderColor: color,
        backgroundColor: color,
        borderWidth: 2,
        tension: 0.35,
        pointRadius: 2,
        fill: withFill,
    };
}

/* ---- 7.5) توزيع التكاليف حسب البند ---- */
function buildCostMixChart(rows) {
    const totalCosts = sumColumn(rows, 'costs');
    const mixLabels = [];
    const mixValues = [];

    for (let i = 0; i < COST_MIX.length; i++) {
        if (isRTL() === true) {
            mixLabels[i] = COST_MIX[i].ar;
        } else {
            mixLabels[i] = COST_MIX[i].en;
        }
        mixValues[i] = Math.round(totalCosts * COST_MIX[i].share);
    }

    const config = {
        type: 'doughnut',
        data: {
            labels: mixLabels,
            datasets: [
                {
                    data: mixValues,
                    backgroundColor: PALETTE.mix,
                    borderColor: '#ffffff',
                    borderWidth: 2,
                    hoverOffset: 8,
                },
            ],
        },
    };
    config.options = baseOptions();
    config.options.cutout = '62%';
    if (isRTL() === true) {
        config.options.plugins.legend.position = 'left';
    } else {
        config.options.plugins.legend.position = 'right';
    }
    config.options.plugins.legend.labels = { boxWidth: 10, usePointStyle: true, color: '#4b5563', font: { size: 12 } };
    config.options.plugins.tooltip.callbacks = {
        label: function (context) {
            const share = roundTo(percentOf(context.parsed, totalCosts), 1);
            return context.label + ': ' + formatNumber(context.parsed) + ' SR (' + share + '%)';
        },
    };

    setChart('costMixChart', config);
}

/* ---- 7.6) أعلى 5 عملاء بالمبيعات ---- */
function buildTopCustomersChart() {
    const names = [];
    const values = [];

    for (let i = 0; i < TOP_CUSTOMERS.length; i++) {
        if (isRTL() === true) {
            names[i] = TOP_CUSTOMERS[i].ar;
        } else {
            names[i] = TOP_CUSTOMERS[i].en;
        }
        values[i] = TOP_CUSTOMERS[i].v;
    }

    const config = {
        type: 'bar',
        data: {
            labels: names,
            datasets: [
                { label: textOf().sales, data: values, backgroundColor: PALETTE.sales, borderRadius: 6, maxBarThickness: 22, unit: 'SR' },
            ],
        },
    };
    config.options = baseOptions();
    config.options.indexAxis = 'y';
    config.options.plugins.legend.display = false;
    config.options.plugins.tooltip.callbacks = {
        label: function (context) {
            return textOf().sales + ': ' + formatNumber(context.parsed.x) + ' SR';
        },
    };
    config.options.scales.x = {
        reverse: isRTL(),
        grid: { color: '#eef2f7' },
        border: { display: false },
        ticks: { color: '#7f8c8d', font: { size: 11 }, callback: function (value) { return formatNumber(value); } },
    };
    config.options.scales.y = {
        grid: { display: false },
        border: { display: false },
        ticks: { color: '#4b5563', font: { size: 11 } },
    };

    setChart('topCustChart', config);
}

/* ---- 7.7) أعمار الذمم المدينة ---- */
function buildAgingChart() {
    const names = [];
    const values = [];
    const colors = [PALETTE.sales, PALETTE.cash, PALETTE.suppliers, PALETTE.danger];

    for (let i = 0; i < RECEIVABLE_AGING.length; i++) {
        if (isRTL() === true) {
            names[i] = RECEIVABLE_AGING[i].ar;
        } else {
            names[i] = RECEIVABLE_AGING[i].en;
        }
        values[i] = RECEIVABLE_AGING[i].v;
    }

    const config = {
        type: 'bar',
        data: {
            labels: names,
            datasets: [
                { label: textOf().amount, data: values, backgroundColor: colors, borderRadius: 6, maxBarThickness: 46, unit: 'SR' },
            ],
        },
    };
    config.options = baseOptions();
    config.options.plugins.legend.display = false;
    config.options.plugins.tooltip.callbacks = {
        label: function (context) {
            return textOf().amount + ': ' + formatNumber(context.parsed.y) + ' SR';
        },
    };
    config.options.scales.x = monthScale();
    config.options.scales.y = valueScale('y', 'left', false, false);

    setChart('agingChart', config);
}


/* =====================================================================
   8) الكروت + الشارات + الجدول + قراءات النظام
   ===================================================================== */
function setText(id, value) {
    const element = document.getElementById(id);
    if (element !== null) {
        element.textContent = value;
    }
}

/* كارت صغير أعلى اليمين: سهم فوق أو تحت + نسبة */
function setBadge(id, value, isPositive) {
    const element = document.getElementById(id);
    if (element === null) {
        return;
    }
    let icon = 'fa-arrow-down';
    let className = 'badge negative';
    if (isPositive === true) {
        icon = 'fa-arrow-up';
        className = 'badge positive';
    }
    element.className = className;
    element.innerHTML = '<i class="fa-solid ' + icon + '"></i> ' + value;
}

function renderKPIs() {
    const rows = getRangeRows();
    const lastRow = rows[rows.length - 1];
    const lastIndexOfRow = indexOfMonth(lastRow.m);

    const sales = sumColumn(rows, 'sales');
    const costs = sumColumn(rows, 'costs');
    const profit = sales - costs;
    const collected = sumColumn(rows, 'collected');
    const invoices = sumColumn(rows, 'invoices');
    const coverage = coverageOf(lastRow);

    /* نطاق الفترة كما يظهر أسفل عنوان كل كارت */
    let scope = rows.length + ' ' + textOf().monthsWordPl;
    if (rows.length === 1) {
        scope = textOf().singleMonth;
    }
    setText('kpi-scope-1', scope);
    setText('kpi-scope-2', scope);
    setText('kpi-scope-3', scope);
    setText('kpi-scope-4', scope);

    setText('kpi-sales-value', formatNumber(sales));
    setText('kpi-costs-value', formatNumber(costs));
    setText('kpi-profit-value', formatNumber(profit));
    setText('kpi-cash-value', formatDecimal(coverage));

    /* كارت المبيعات: نمو آخر شهر */
    let salesGrowth = growthAt(lastIndexOfRow, 'sales');
    if (salesGrowth === null) {
        salesGrowth = 0;
    }
    setBadge('kpi-sales-badge', formatDecimal(Math.abs(salesGrowth)) + '%', salesGrowth >= 0);

    /* كارت التكاليف: نسبة التكاليف من المبيعات */
    const costsBadge = document.getElementById('kpi-costs-badge');
    if (costsBadge !== null) {
        costsBadge.className = 'badge warning';
        costsBadge.innerHTML = '<i class="fa-solid fa-percent"></i> ' + formatDecimal(percentOf(costs, sales)) + '%';
    }

    /* كارت الأرباح: هامش الربح */
    setBadge('kpi-profit-badge', formatDecimal(percentOf(profit, sales)) + '%', profit >= 0);

    /* كارت النقدية: هل التغطية وصلت للهدف ولا لأ */
    const coverBadge = document.getElementById('kpi-cash-badge');
    if (coverBadge !== null) {
        let icon = 'fa-triangle-exclamation';
        let className = 'badge negative';
        if (coverage >= 2) {
            icon = 'fa-shield-halved';
            className = 'badge positive';
        }
        coverBadge.className = className;
        coverBadge.innerHTML = '<i class="fa-solid ' + icon + '"></i> ' + textOf().safeTarget;
    }

    /* الكروت المصغرة */
    let averageInvoice = 0;
    if (invoices > 0) {
        averageInvoice = sales / invoices;
    }
    setText('mini-invoices-value', formatNumber(invoices));
    setText('mini-avg-value', formatNumber(averageInvoice));
    setText('mini-collect-value', formatDecimal(percentOf(collected, sales)) + '%');
    setText('mini-receivable-value', formatNumber(sumColumn(RECEIVABLE_AGING, 'v')));
    setText('mini-customers-value', formatNumber(lastRow.customers));
}

/* الشارات العلوية لكل رسم نمو: حجم التغير خلال الفترة كلها */
function renderPills() {
    const rows = getRangeRows();
    const lastIndexOfRow = indexOfMonth(rows[rows.length - 1].m);

    const pills = [
        { id: 'pill-growth-sales', key: 'sales' },
        { id: 'pill-growth-profit', key: 'profit' },
        { id: 'pill-growth-cash', key: 'cash' },
        { id: 'pill-growth-customers', key: 'customers' },
        { id: 'pill-growth-suppliers', key: 'supplierDue' },
    ];

    for (let p = 0; p < pills.length; p++) {
        const element = document.getElementById(pills[p].id);
        if (element === null) {
            continue;
        }
        const key = pills[p].key;
        let total = 0;

        if (rows.length === 1) {
            const single = growthAt(lastIndexOfRow, key);
            if (single !== null) {
                total = single;
            }
        } else {
            const firstValue = metric(rows[0], key);
            const lastValue = metric(rows[rows.length - 1], key);
            total = percentOf(lastValue - firstValue, firstValue);
        }

        let className = 'pill down';
        let icon = 'fa-arrow-down';
        if (total >= 0) {
            className = 'pill up';
            icon = 'fa-arrow-up';
        }
        element.className = className;
        element.innerHTML = '<i class="fa-solid ' + icon + '"></i> ' + formatDecimal(Math.abs(total)) + '%';
    }
}

function renderTable() {
    const body = document.getElementById('monthly-table-body');
    const foot = document.getElementById('monthly-table-foot');
    if (body === null || foot === null) {
        return;
    }

    const rows = getRangeRows();

    /* أفضل شهر في الصافي — عشان نظلّل سطره في الجدول */
    let bestIndex = 0;
    let bestProfit = rows[0].sales - rows[0].costs;
    for (let i = 1; i < rows.length; i++) {
        const oneProfit = rows[i].sales - rows[i].costs;
        if (oneProfit > bestProfit) {
            bestProfit = oneProfit;
            bestIndex = i;
        }
    }

    let html = '';
    for (let i = 0; i < rows.length; i++) {
        const row = rows[i];
        const profit = row.sales - row.costs;
        const margin = percentOf(profit, row.sales);
        let rowClass = '';
        if (i === bestIndex) {
            rowClass = ' class="best-month"';
        }
        let marginClass = 'trend-down';
        if (margin >= 15) {
            marginClass = 'trend-up';
        }
        html = html + '<tr' + rowClass + '>';
        html = html + '<td>' + monthLabel(row.m, false) + '</td>';
        html = html + '<td>' + formatNumber(row.sales) + '</td>';
        html = html + '<td>' + formatNumber(row.costs) + '</td>';
        html = html + '<td>' + formatNumber(profit) + '</td>';
        html = html + '<td class="' + marginClass + '">' + formatDecimal(margin) + '%</td>';
        html = html + '<td>' + formatNumber(row.collected) + '</td>';
        html = html + '<td>' + formatDecimal(percentOf(row.collected, row.sales)) + '%</td>';
        html = html + '<td>' + row.customers + '</td>';
        html = html + '</tr>';
    }
    body.innerHTML = html;

    const sales = sumColumn(rows, 'sales');
    const costs = sumColumn(rows, 'costs');
    const collected = sumColumn(rows, 'collected');
    const totalProfit = sales - costs;

    let footHtml = '<tr>';
    footHtml = footHtml + '<td>' + textOf().total + '</td>';
    footHtml = footHtml + '<td>' + formatNumber(sales) + '</td>';
    footHtml = footHtml + '<td>' + formatNumber(costs) + '</td>';
    footHtml = footHtml + '<td>' + formatNumber(totalProfit) + '</td>';
    footHtml = footHtml + '<td>' + formatDecimal(percentOf(totalProfit, sales)) + '%</td>';
    footHtml = footHtml + '<td>' + formatNumber(collected) + '</td>';
    footHtml = footHtml + '<td>' + formatDecimal(percentOf(collected, sales)) + '%</td>';
    footHtml = footHtml + '<td>' + rows[rows.length - 1].customers + '</td>';
    footHtml = footHtml + '</tr>';
    foot.innerHTML = footHtml;
}

/* قراءات النظام السريعة — محسوبة من بيانات الفترة نفسها */
function renderAlerts() {
    const list = document.getElementById('alerts-list');
    if (list === null) {
        return;
    }

    const rows = getRangeRows();
    const titles = textOf().alertsTitles;
    const firstRow = rows[0];
    const lastRow = rows[rows.length - 1];

    const sales = sumColumn(rows, 'sales');
    const costs = sumColumn(rows, 'costs');
    const profit = sales - costs;
    const collected = sumColumn(rows, 'collected');
    const coverage = coverageOf(lastRow);

    /* أفضل شهر */
    let bestIndex = 0;
    let bestProfit = firstRow.sales - firstRow.costs;
    for (let i = 1; i < rows.length; i++) {
        const oneProfit = rows[i].sales - rows[i].costs;
        if (oneProfit > bestProfit) {
            bestProfit = oneProfit;
            bestIndex = i;
        }
    }

    const costsShare = percentOf(costs, sales);
    const coverageSafe = coverage >= 2;

    const items = [
        {
            tone: 'tone-good',
            icon: 'fa-trophy',
            title: titles.best,
            body: alertBest(monthLabel(rows[bestIndex].m, false), formatNumber(bestProfit)),
        },
        {
            tone: 'tone-info',
            icon: 'fa-percent',
            title: titles.margin,
            body: alertMargin(formatDecimal(percentOf(lastRow.sales - lastRow.costs, lastRow.sales)), formatDecimal(percentOf(profit, sales))),
        },
        {
            tone: 'tone-warn',
            icon: 'fa-hand-holding-dollar',
            title: titles.collect,
            body: alertCollect(formatDecimal(percentOf(collected, sales)), formatNumber(sales - collected)),
        },
        {
            tone: 'tone-risk',
            icon: 'fa-shield-halved',
            title: titles.cover,
            body: alertCover(formatDecimal(coverage), textOf().coverageLow),
        },
        {
            tone: 'tone-warn',
            icon: 'fa-industry',
            title: titles.supplier,
            body: alertSupplier(formatDecimal(Math.abs(percentOf(lastRow.supplierDue - firstRow.supplierDue, firstRow.supplierDue))), formatNumber(lastRow.supplierDue)),
        },
        {
            tone: 'tone-good',
            icon: 'fa-users',
            title: titles.customers,
            body: alertCustomers(firstRow.customers, lastRow.customers, lastRow.customers - firstRow.customers),
        },
        {
            tone: 'tone-info',
            icon: 'fa-fire',
            title: titles.cost,
            body: alertCost(formatDecimal(costsShare)),
        },
    ];

    /* لو التغطية آمنة نتعامل معها كملاحظة خضراء */
    if (coverageSafe === true) {
        items[3].tone = 'tone-good';
        items[3].body = alertCover(formatDecimal(coverage), textOf().coverageSafe);
    }

    /* لو التكاليف بتلتهم أكثر من 88% من المبيعات دي ملاحظة خطرة */
    if (costsShare > 88) {
        items[6].tone = 'tone-risk';
    }

    let html = '';
    for (let i = 0; i < items.length; i++) {
        html = html + '<li class="alert-item ' + items[i].tone + '">';
        html = html + '<span class="alert-icon"><i class="fa-solid ' + items[i].icon + '"></i></span>';
        html = html + '<span class="alert-texts">';
        html = html + '<span class="alert-title">' + items[i].title + '</span>';
        html = html + '<span class="alert-body">' + items[i].body + '</span>';
        html = html + '</span>';
        html = html + '</li>';
    }
    list.innerHTML = html;
}


/* =====================================================================
   9) التشغيل + الأحداث
   ===================================================================== */
function renderAll() {
    renderKPIs();
    renderPills();
    buildCharts();
    renderTable();
    renderAlerts();
}

/* إزالة حالة التفعيل من كل أزرار النطاق السريع */
function clearActiveRangeButtons() {
    const buttons = document.querySelectorAll('.range-btn');
    for (let i = 0; i < buttons.length; i++) {
        buttons[i].classList.remove('active');
    }
}

function onRangeButtonClick(event) {
    const button = event.currentTarget;
    clearActiveRangeButtons();
    button.classList.add('active');
    applyRange(button.dataset.range);
    renderAll();
}

function onApplyFilterClick() {
    const fromEl = document.getElementById('from-date');
    const toEl = document.getElementById('to-date');
    if (fromEl.value === '' || toEl.value === '') {
        return;
    }
    let fromIndex = monthIndexOf(fromEl.value);
    let toIndex = monthIndexOf(toEl.value);
    if (fromIndex > toIndex) {
        const backup = fromIndex;
        fromIndex = toIndex;
        toIndex = backup;
    }
    state.from = fromIndex;
    state.to = toIndex;
    clearActiveRangeButtons();
    renderAll();
}

document.addEventListener('DOMContentLoaded', function startDashboard() {
    if (typeof Chart !== 'undefined') {
        Chart.defaults.font.family = "'Cairo', sans-serif";
        Chart.defaults.color = '#4b5563';
    }

    applyRange('year');
    renderAll();

    /* أزرار النطاق السريع */
    const buttons = document.querySelectorAll('.range-btn');
    for (let i = 0; i < buttons.length; i++) {
        buttons[i].addEventListener('click', onRangeButtonClick);
    }

    /* زر تطبيق الفلتر اليدوي */
    const applyBtn = document.getElementById('btn-filter');
    if (applyBtn !== null) {
        applyBtn.addEventListener('click', onApplyFilterClick);
    }

    /* lang.js بيغيّر dir على وسم html — أي تغيير لغة يعيد بناء الرسوم */
    const observer = new MutationObserver(function onLanguageChange() {
        renderAll();
    });
    observer.observe(document.documentElement, { attributes: true, attributeFilter: ['dir', 'lang'] });
});
