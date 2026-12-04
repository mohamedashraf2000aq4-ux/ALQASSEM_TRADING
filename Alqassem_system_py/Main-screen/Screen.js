/* =====================================================================
   Screen.js — شاشة اللوحة الرئيسية (Main-screen)

   الغرض: كل أرقام الكروت وكل رسم بياني في الصفحة بيتحسبوا من مصفوفة
          allMonths لوحدها. يعني لو غيّرت رقم شهر هنا، الشاشة كلها
          تتحدّث لوحدها بدون شغل يدوي.

   ترتيب الملف:
     1) البيانات             -> أرقام الشهور الـ 12 (نوفمبر 2025 → أكتوبر 2026)
     2) متغير الرسم          -> chart = حارس ضد تراكُم الرسوم
     3) دالة render          -> القلب: مجموع + كروت + رسم من نفس المصفوفة
     4) أزرار الفلترة        -> كل زر يختار شهور ويرسلها لـ render
     5) التشغيل عند الفتح    -> ملء القوائم + أول رسم

   جدول التعديلات السريعة (لو عايز تغيّر حاجة مستقبلاً):
   | عايز تغيّر                 | المكان                                        |
   | -------------------------- | --------------------------------------------- |
   | أرقام الشهور               | allMonths                                     |
   | لون عمود في الرسم          | backgroundColor داخل datasets                 |
   | شكل الرسم (تلميح/محاور)    | options داخل new Chart                         |
   | رقم في كارت علوي           | بلوك "الكروت العلوية" جوه render              |
   | رقم في كارت مصغّر          | بلوك "الكروت المصغّرة" جوه render             |
   | الشهور اللي يعرضها زر      | دالة الزر في قسم 4 (showMonth / showQuarter …)|
   ===================================================================== */


/* =====================================================================
   0) الترجمة للإنجليزي — كود مضاف بالكامل (مفيش أي سطر اتغير أو اتحذف)

   الغرض: لما اللغة تبقى إنجليزي، كل النصوص اللي Screen.js بيكتبها
          (أسماء الشهور، أسماء الأعمدة في الرسم، صندوق التلميح، جدول
          الشهور، القراءات السريعة) تتحول إنجليزي.
          ولما اللغة ترجع عربي، كل حاجة ترجع زي ما كانت.

   فيه 5 حاجات بس، بالترتيب:
   | #  | الاسم            | وظيفته                                        |
   | -- | ---------------- | --------------------------------------------- |
   | 1) | EN_LIST          | قائمة استبدال: [عربي , إنجليزي]               |
   | 2) | toEnglish()      | تاخد نص وتبدّل كل عربي جواه حسب القائمة       |
   | 3) | isEnglish()      | بتقول اللغة الحالية إنجليزي ولا عربي          |
   | 4) | window.Chart     | غلاف على مكتبة الرسم يترجم قبل ما الرسم يتبني |
   | 5) | translateTexts() | بيلف على الصفحة ويبدّل النصوص                 |

   طريقة الاستبدال: بنلف على القائمة من فوق لتحت، وكل نص عربي بنلاقيه
   جوه النص الكبير بنستبدله بالإنجليزي.
   عشان كده لازم الترتيب يكون: الجمل الطويلة أول، بعدين العبارات،
   وفي الآخر الكلمات القصيرة (لو "الأرباح" اتبدلت قبل "صافي الأرباح"
   النتيجة تتكسر).

   ملاحظة: النصوص الثابتة في الـ HTML (القائمة الجانبية والعناوين) دي
           شغل lang.js — الكود ده بيتعامل مع اللي Screen.js بيكتبه بس.
   ===================================================================== */


/* ---- 1) قائمة الاستبدال: [عربي , إنجليزي] ---- */
const EN_LIST = [

    // ===== أ) الجمل الطويلة (نص الكلام والأرقام في النص) =====
    ["حقق شهر ", "Best month: "],
    [" أعلى صافي ربح في الفترة بـ ج.م ", " — highest net profit: EGP "],
    ["هامش آخر شهر ", "Last month margin "],
    [" مقابل متوسط ", " vs average "],
    [" لكل الفترة", " over the period"],
    ["نسبة التحصيل ", "Collection rate "],
    [" — ما زال ج.م ", " — still EGP "],
    [" في ذمة العملاء", " outstanding with customers"],
    ["النقدية تغطي مستحقات الموردين ", "Cash covers supplier payables "],
    [" — المستوى آمن", " — safe level"],
    ["نمت إلتزامات الموردين ", "Supplier payables grew "],
    [" خلال الفترة لتصل إلى ج.م ", " over the period to EGP "],
    ["العملاء النشطون من ", "Active customers: "],
    [" إلى ", " to "],
    [" (زيادة ", " (up "],
    [" عميل)", " customers)"],
    ["التكاليف تلتهم ", "Costs consume "],
    [" من المبيعات — راجع أعلى بنود المصاريف", " of sales — check the top expense lines"],
    ["تحسن في التحصيل بمعدل ", "Collections improved by "],
    ["تراجع في التحصيل بمعدل ", "Collections dropped by "],
    [" مقارنة بشهر ", " vs month "],
    ["ارتفاع عن شهر ", "Up vs month "],
    ["انخفاض عن شهر ", "Down vs month "],
    ["لا توجد بيانات متاحة حالياً", "No data available yet"],
    ["لا توجد بيانات متاحة", "No data available"],
    ["شهر البداية يجب أن يكون قبل أو يساوي شهر النهاية", "The start month must be before or equal to the end month"],

    // ===== ب) أسماء الشهور =====
    ["2025 نوف", "Nov 2025"],
    ["2025 ديس", "Dec 2025"],
    ["2026 ينا", "Jan 2026"],
    ["2026 فبر", "Feb 2026"],
    ["2026 مار", "Mar 2026"],
    ["2026 أبر", "Apr 2026"],
    ["2026 ماي", "May 2026"],
    ["2026 يون", "Jun 2026"],
    ["2026 يول", "Jul 2026"],
    ["2026 أغس", "Aug 2026"],
    ["2026 سبت", "Sep 2026"],
    ["2026 أكت", "Oct 2026"],

    // ===== ج) أسماء العملاء =====
    ["شركة الأفق للتجارة", "Al-Ufuq Trading Co."],
    ["مؤسسة النور الحديثة", "Al-Nour Modern Est."],
    ["شركة القمة للمقاولات", "Al-Qmma Contracting Co."],
    ["مجموعة الوفاق", "Al-Wefaq Group"],
    ["شركة الرؤية الذكية", "Al-Ruya Smart Co."],

    // ===== د) العبارات المركبة (لازم قبل الكلمات المفردة) =====
    ["تكلفة البضاعة المباعة", "Cost of Goods Sold"],
    ["مصاريف إدارية وتشغيلية", "Admin & Operations"],
    ["الرواتب والأجور", "Salaries & Wages"],
    ["الإيجار والمرافق", "Rent & Utilities"],
    ["التسويق والمبيعات", "Marketing & Sales"],
    ["صافي التدفق النقدي", "Net Cash Flow"],
    ["إجمالي المبيعات", "Total Sales"],
    ["مستحقات الموردين", "Supplier Payables"],
    ["إلتزامات الموردين", "Supplier Payables"],
    ["المبلغ المحصّل", "Collected"],
    ["المحصّل فعلياً", "Collected"],
    ["نسبة التحصيل", "Collection Rate"],
    ["نسبة النمو", "Growth"],
    ["معدل التغير", "Change Rate"],
    ["عدد العملاء", "Customers"],
    ["رصيد النقدية", "Cash Balance"],
    ["صافي الأرباح", "Net Profit"],
    ["صافي الربح", "Net Profit"],
    ["هامش الربح", "Profit Margin"],
    ["قاعدة العملاء", "Customer Base"],
    ["تغطية السيولة", "Liquidity Coverage"],
    ["ضغط التكاليف", "Cost Pressure"],
    ["أقل من 30 يوم", "Under 30 days"],
    ["31 - 60 يوم", "31 - 60 days"],
    ["61 - 90 يوم", "61 - 90 days"],
    ["91 - 120 يوم", "91 - 120 days"],
    ["+120 يوم", "+120 days"],

    // ===== هـ) الكلمات المفردة =====
    ["المبيعات", "Sales"],
    ["التكاليف", "Costs"],
    ["الأرباح", "Profit"],
    ["المقبوضات", "Cash In"],
    ["المدفوعات", "Cash Out"],
    ["المستحقات", "Receivables"],
    ["الالتزامات", "Payables"],
    ["المستحق", "Due"],
    ["التحصيلات", "Collections"],
    ["التغير", "Change"],
    ["أفضل شهر", "Best Month"],
    ["الإجمالي", "Total"],
    ["عميل", "customers"],
    ["ج.م", "EGP"]
];


/* ---- 2) toEnglish: بدل كل عربي في النص حسب القائمة ---- */
function toEnglish(text) {

    let result = text;

    for (let i = 0; i < EN_LIST.length; i++) {
        let arabic = EN_LIST[i][0];
        let english = EN_LIST[i][1];

        // split + join = استبدال كل مرة بيحصل فيها النص مش مرة واحدة بس
        if (result.indexOf(arabic) !== -1) {
            result = result.split(arabic).join(english);
        }
    }

    return result;
}


/* ---- 3) اللغة الحالية: إنجليزي ولا عربي؟ ---- */
// lang.js هو اللي بيحط اللغة في <html lang="..."> فبنقرأ منها
function isEnglish() {
    return document.documentElement.lang === "en";
}

// هل النص ده فيه حروف عربية؟ (كود الحروف العربية من 1536 لـ 1791)
function hasArabic(text) {
    return /[\u0600-\u06FF]/.test(text);
}


/* ---- 4) غلاف Chart.js: يترجم الرسم قبل ما يتبني ---- */
// بنحتفظ بالدالة الأصل وبنلفّها، فأي new Chart(...) في الملف
// بيمر علينا الأول نترجم أسماء الشهور والأسطر والتلميح.
const ChartOriginal = window.Chart;

window.Chart = function (canvas, config) {

    if (isEnglish() && config && config.data) {

        // أ) أسماء الشهور / العملاء على المحور
        if (config.data.labels) {
            for (let i = 0; i < config.data.labels.length; i++) {
                config.data.labels[i] = toEnglish(config.data.labels[i]);
            }
        }

        // ب) أسماء الأسطر (المبيعات / التكاليف …)
        if (config.data.datasets) {
            for (let d of config.data.datasets) {
                if (d.label) d.label = toEnglish(d.label);
            }
        }

        // ج) صندوق التلميح: نص LTR + ترجمة السطر اللي بيظهر
        let tooltip = config.options && config.options.plugins && config.options.plugins.tooltip;
        if (tooltip) {
            tooltip.rtl = false;

            if (tooltip.callbacks && tooltip.callbacks.label) {
                let oldLabel = tooltip.callbacks.label;
                tooltip.callbacks.label = function (context) {
                    return toEnglish(oldLabel(context));
                };
            }
        }
    }

    return new ChartOriginal(canvas, config);
};

// خصائص المكتبة الأصلية نخليها موجودة زي ما هي
// (لو يوم من الأيام احتجت Chart.defaults أو Chart.register)
window.Chart.defaults = ChartOriginal.defaults;
window.Chart.register = ChartOriginal.register;
window.Chart.getChart = ChartOriginal.getChart;
window.Chart.instances = ChartOriginal.instances;


/* ---- 5) translateTexts: يلف على الصفحة ويبدّل النصوص ---- */
// بنشتغل على العناصر الصغيرة (اللي جواها نص بس):
//   - أول ما نلاقي عنصر فيه عربي بنخزّن نصه في data-ar-en ونترجمه.
//   - لما اللغة ترجع عربي بنرجّع النص المحفوظ ونمسح الخزن.
// كده بنسيب أي عنصر lang.js مترجمه (مفيش فيه عربي) من غير ما نتدخل فيه.
function translateTexts() {

    let elements = document.querySelectorAll("body *");

    for (let el of elements) {

        // نتجاهل أي عنصر جواها عناصر (شغلنا على النص لوحده)
        if (el.children.length > 0) continue;
        if (el.tagName === "SCRIPT" || el.tagName === "STYLE") continue;

        // أ) عنصر محفوظ عندنا عربيته من قبل
        if (el.dataset.arEn !== undefined) {
            if (isEnglish()) {
                el.textContent = toEnglish(el.dataset.arEn);
            } else {
                el.textContent = el.dataset.arEn;
                delete el.dataset.arEn;      // رجعنا عربي → نقفل الملف ده
            }
            continue;
        }

        // ب) عنصر جديد: نتعامل معاه بس لو فيه عربي فعلاً
        let text = el.textContent;
        if (!hasArabic(text)) continue;

        let translated = toEnglish(text);
        if (translated === text) continue;   // مش في القائمة → سيبه لـ lang.js

        el.dataset.arEn = text;
        if (isEnglish()) el.textContent = translated;
    }
}


/* ---- 6) الشغل المستمر: حفظ آخر شهور + متابعة اللغة ---- */
// بنلف على دالة render عشان نعرف الشهور المعروضة دلوقتي،
// ولو اللغة اتغيرت نعيد بناء الرسوم بيها (الرسوم على Canvas
// مفيش طريقة تترجمها غير إننا نرسمها من جديد).
let lastMonths = null;
let renderOriginal = render;

render = function (month) {
    lastMonths = month;
    return renderOriginal(month);
};

// رسائل alert
let alertOriginal = window.alert;

window.alert = function (message) {
    if (isEnglish()) message = toEnglish(message);
    return alertOriginal(message);
};

// كل نص ثانية: لو اللغة اتغيرت نعيد الرسم، وبعدين نترجم النصوص
let wasEnglish = isEnglish();

setInterval(function () {

    let nowEnglish = isEnglish();

    if (nowEnglish !== wasEnglish) {
        wasEnglish = nowEnglish;
        if (lastMonths) render(lastMonths);
    }

    translateTexts();

}, 500);


/* =====================================================================
   1) البيانات الشهرية — مصدر الحقيقة الوحيد للوحة
   sales: المبيعات | costs: التكاليف | invoices: عدد الفواتير
   acr: تغطية الكاش للالتزامات | collectionRate: نسبة التحصيل %
   ar: الذمم المدينة | customers: العملاء النشطون
   ===================================================================== */
const allMonths = [
    {
        name: "2025 نوف", sales: 137000, costs: 120500, invoices: 90, acr: 1.4, collectionRate: 80, ar: 35000, customers: 32, cash: 125000, suppliers: 89300, collected: 109600,
        inflow: 112000, outflow: 98000, netFlow: 14000,
        costBreakdown: { cogs: 68000, salaries: 28000, rent: 11000, marketing: 6500, admin: 7000 },
        topCustomers: [
            { name: "شركة الأفق للتجارة", sales: 34000 },
            { name: "مؤسسة النور الحديثة", sales: 27500 },
            { name: "شركة القمة للمقاولات", sales: 21000 },
            { name: "مجموعة الوفاق", sales: 16800 },
            { name: "شركة الرؤية الذكية", sales: 12500 }
        ],
        arAging: { current: 18000, d31_60: 9500, d61_90: 4500, d91_120: 2000, over120: 1000 }
    },
    {
        name: "2025 ديس", sales: 148500, costs: 129000, invoices: 98, acr: 1.5, collectionRate: 83, ar: 37500, customers: 35, cash: 132000, suppliers: 88000, collected: 123255,
        inflow: 125000, outflow: 106000, netFlow: 19000,
        costBreakdown: { cogs: 73000, salaries: 29000, rent: 11000, marketing: 8000, admin: 8000 },
        topCustomers: [
            { name: "شركة الأفق للتجارة", sales: 36500 },
            { name: "مؤسسة النور الحديثة", sales: 29000 },
            { name: "شركة القمة للمقاولات", sales: 23500 },
            { name: "مجموعة الوفاق", sales: 18200 },
            { name: "شركة الرؤية الذكية", sales: 14000 }
        ],
        arAging: { current: 20000, d31_60: 10000, d61_90: 4500, d91_120: 1800, over120: 1200 }
    },
    {
        name: "2026 ينا", sales: 141000, costs: 125500, invoices: 95, acr: 1.5, collectionRate: 82, ar: 38000, customers: 34, cash: 128000, suppliers: 85300, collected: 115620,
        inflow: 118000, outflow: 102000, netFlow: 16000,
        costBreakdown: { cogs: 71000, salaries: 29000, rent: 11000, marketing: 6500, admin: 8000 },
        topCustomers: [
            { name: "شركة الأفق للتجارة", sales: 35000 },
            { name: "مؤسسة النور الحديثة", sales: 28000 },
            { name: "شركة القمة للمقاولات", sales: 22000 },
            { name: "مجموعة الوفاق", sales: 17500 },
            { name: "شركة الرؤية الذكية", sales: 13200 }
        ],
        arAging: { current: 19500, d31_60: 10500, d61_90: 5000, d91_120: 1800, over120: 1200 }
    },
    {
        name: "2026 فبر", sales: 158700, costs: 136200, invoices: 104, acr: 1.7, collectionRate: 85, ar: 41000, customers: 38, cash: 140000, suppliers: 82400, collected: 134895,
        inflow: 137000, outflow: 112000, netFlow: 25000,
        costBreakdown: { cogs: 78000, salaries: 31000, rent: 11000, marketing: 8200, admin: 8000 },
        topCustomers: [
            { name: "شركة الأفق للتجارة", sales: 39000 },
            { name: "مؤسسة النور الحديثة", sales: 31500 },
            { name: "شركة القمة للمقاولات", sales: 25000 },
            { name: "مجموعة الوفاق", sales: 19800 },
            { name: "شركة الرؤية الذكية", sales: 15400 }
        ],
        arAging: { current: 22000, d31_60: 11000, d61_90: 5000, d91_120: 1800, over120: 1200 }
    },
    {
        name: "2026 مار", sales: 170000, costs: 145000, invoices: 110, acr: 1.5, collectionRate: 88, ar: 45000, customers: 42, cash: 153000, suppliers: 102000, collected: 149600,
        inflow: 151000, outflow: 124000, netFlow: 27000,
        costBreakdown: { cogs: 83000, salaries: 33000, rent: 11000, marketing: 9000, admin: 9000 },
        topCustomers: [
            { name: "شركة الأفق للتجارة", sales: 42000 },
            { name: "مؤسسة النور الحديثة", sales: 34000 },
            { name: "شركة القمة للمقاولات", sales: 27000 },
            { name: "مجموعة الوفاق", sales: 21500 },
            { name: "شركة الرؤية الذكية", sales: 16800 }
        ],
        arAging: { current: 24500, d31_60: 12000, d61_90: 5200, d91_120: 2000, over120: 1300 }
    },
    {
        name: "2026 أبر", sales: 163900, costs: 142100, invoices: 106, acr: 1.8, collectionRate: 81, ar: 39500, customers: 40, cash: 147000, suppliers: 81700, collected: 132759,
        inflow: 135000, outflow: 119000, netFlow: 16000,
        costBreakdown: { cogs: 81000, salaries: 33000, rent: 11000, marketing: 8100, admin: 9000 },
        topCustomers: [
            { name: "شركة الأفق للتجارة", sales: 40500 },
            { name: "مؤسسة النور الحديثة", sales: 32500 },
            { name: "شركة القمة للمقاولات", sales: 26000 },
            { name: "مجموعة الوفاق", sales: 20400 },
            { name: "شركة الرؤية الذكية", sales: 16000 }
        ],
        arAging: { current: 21000, d31_60: 10500, d61_90: 4800, d91_120: 2000, over120: 1200 }
    },
    {
        name: "2026 ماي", sales: 181000, costs: 153800, invoices: 118, acr: 1.9, collectionRate: 86, ar: 47000, customers: 45, cash: 162000, suppliers: 85300, collected: 155660,
        inflow: 158000, outflow: 128000, netFlow: 30000,
        costBreakdown: { cogs: 88000, salaries: 35000, rent: 11000, marketing: 9800, admin: 10000 },
        topCustomers: [
            { name: "شركة الأفق للتجارة", sales: 45000 },
            { name: "مؤسسة النور الحديثة", sales: 36000 },
            { name: "شركة القمة للمقاولات", sales: 29000 },
            { name: "مجموعة الوفاق", sales: 23000 },
            { name: "شركة الرؤية الذكية", sales: 17800 }
        ],
        arAging: { current: 25500, d31_60: 12500, d61_90: 5500, d91_120: 2100, over120: 1400 }
    },
    {
        name: "2026 يون", sales: 195000, costs: 162000, invoices: 125, acr: 1.4, collectionRate: 90, ar: 52000, customers: 48, cash: 175000, suppliers: 125000, collected: 175500,
        inflow: 176000, outflow: 142000, netFlow: 34000,
        costBreakdown: { cogs: 94000, salaries: 36000, rent: 11000, marketing: 10500, admin: 10500 },
        topCustomers: [
            { name: "شركة الأفق للتجارة", sales: 48500 },
            { name: "مؤسسة النور الحديثة", sales: 39000 },
            { name: "شركة القمة للمقاولات", sales: 31000 },
            { name: "مجموعة الوفاق", sales: 24500 },
            { name: "شركة الرؤية الذكية", sales: 19200 }
        ],
        arAging: { current: 28500, d31_60: 13500, d61_90: 6000, d91_120: 2400, over120: 1600 }
    },
    {
        name: "2026 يول", sales: 187500, costs: 160200, invoices: 121, acr: 2.0, collectionRate: 84, ar: 46000, customers: 46, cash: 168000, suppliers: 84000, collected: 157500,
        inflow: 160000, outflow: 136000, netFlow: 24000,
        costBreakdown: { cogs: 92000, salaries: 36000, rent: 11000, marketing: 10200, admin: 11000 },
        topCustomers: [
            { name: "شركة الأفق للتجارة", sales: 46500 },
            { name: "مؤسسة النور الحديثة", sales: 37500 },
            { name: "شركة القمة للمقاولات", sales: 30000 },
            { name: "مجموعة الوفاق", sales: 23800 },
            { name: "شركة الرؤية الذكية", sales: 18500 }
        ],
        arAging: { current: 24500, d31_60: 12500, d61_90: 5400, d91_120: 2200, over120: 1400 }
    },
    {
        name: "2026 أغس", sales: 204000, costs: 171500, invoices: 130, acr: 1.1, collectionRate: 89, ar: 55000, customers: 52, cash: 184000, suppliers: 167300, collected: 181560,
        inflow: 183000, outflow: 152000, netFlow: 31000,
        costBreakdown: { cogs: 99000, salaries: 38000, rent: 11000, marketing: 11500, admin: 12000 },
        topCustomers: [
            { name: "شركة الأفق للتجارة", sales: 51000 },
            { name: "مؤسسة النور الحديثة", sales: 41000 },
            { name: "شركة القمة للمقاولات", sales: 33000 },
            { name: "مجموعة الوفاق", sales: 26000 },
            { name: "شركة الرؤية الذكية", sales: 20500 }
        ],
        arAging: { current: 30000, d31_60: 14500, d61_90: 6200, d91_120: 2500, over120: 1800 }
    },
    {
        name: "2026 سبت", sales: 214000, costs: 179500, invoices: 135, acr: 2.1, collectionRate: 91, ar: 58000, customers: 55, cash: 193000, suppliers: 91900, collected: 194740,
        inflow: 196000, outflow: 158000, netFlow: 38000,
        costBreakdown: { cogs: 104000, salaries: 40000, rent: 11000, marketing: 12000, admin: 12500 },
        topCustomers: [
            { name: "شركة الأفق للتجارة", sales: 53500 },
            { name: "مؤسسة النور الحديثة", sales: 43000 },
            { name: "شركة القمة للمقاولات", sales: 34500 },
            { name: "مجموعة الوفاق", sales: 27500 },
            { name: "شركة الرؤية الذكية", sales: 21500 }
        ],
        arAging: { current: 31500, d31_60: 15500, d61_90: 6500, d91_120: 2600, over120: 1900 }
    },
    {
        name: "2026 أكت", sales: 225000, costs: 189000, invoices: 140, acr: 1.5, collectionRate: 93, ar: 62000, customers: 58, cash: 205000, suppliers: 136700, collected: 209250,
        inflow: 210000, outflow: 168000, netFlow: 42000,
        costBreakdown: { cogs: 110000, salaries: 42000, rent: 11000, marketing: 13000, admin: 13000 },
        topCustomers: [
            { name: "شركة الأفق للتجارة", sales: 56000 },
            { name: "مؤسسة النور الحديثة", sales: 45000 },
            { name: "شركة القمة للمقاولات", sales: 36000 },
            { name: "مجموعة الوفاق", sales: 29000 },
            { name: "شركة الرؤية الذكية", sales: 23000 }
        ],
        arAging: { current: 33500, d31_60: 16500, d61_90: 7200, d91_120: 2800, over120: 2000 }
    }
];


/* =====================================================================
   2) متغير الرسم — منعم تداخل وتراكم الرسوم (Chart Overlapping)
   الرسم القديم لازم يتمسح قبل ما نبني واحد جديد.
   ===================================================================== */
let chart = null;


/* =====================================================================
   3) دالة render — تستقبل مصفوفة شهور وتعمل كل حاجة
   month: مصفوفة (شهر واحد أو أكتر)
   الترتيب جوه الدالة:
     3.1) تصفير المجاميع والمصفوفات
     3.2) لوب واحد يجمّع الأرقام ويملّا مصفوفات الرسم
     3.3) الكروت العلوية (4 كروت)
     3.4) المتوسطات + الكروت المصغّرة (5 كروت)
     3.5) مسح الرسم القديم ثم بناء الرسم الجديد
   ===================================================================== */
function render(month) {

    /* ---- 3.1) المجاميع تبدأ من صفر + مصفوفات توزيع البيانات ---- */
    let totalSales = 0;
    let totalCost = 0;
    let totalAcr = 0;
    let totalInv = 0;
    let totalCollectionRatio = 0;
    let totaAr = 0;
    let totalCustomer = 0;
    let labels = [];
    let sales = [];
    let costs = [];
    let profit = [];
    let margin = [];
    // let acr = [] ;

    /* ---- 3.2) تجميع وتوزيع البيانات — شهر شهر ---- */
    for (let i = 0; i < month.length; i++) {

        // أ) قيم هذا الشهر الجاهزة للاستخدام
        let currentSales = month[i].sales;
        let currentCosts = month[i].costs;
        let currentProfit = currentSales - currentCosts;
        let currentMargin = currentSales > 0 ? Number(((currentProfit / currentSales) * 100).toFixed(1)) : 0;
        let acrRation = Number(month[i].acr) || 0;
        let currentInv = Number(month[i].invoices) || 0;
        let currentCollection = Number(month[i].collectionRate) || 0;
        let currentAr = Number(month[i].ar) || 0;
        let currentCustomer = Number(month[i].customers) || 0;

        // ب) إضافة قيم الشهر إلى الإجماليات العامة
        totalSales += currentSales;
        totalCost += currentCosts;
        totalAcr += acrRation;
        totalInv += currentInv;
        totalCollectionRatio += currentCollection;
        totaAr += currentAr;
        totalCustomer += currentCustomer;

        // ج) نفس القيم تروح لمصفوفات الرسم البياني
        labels.push(month[i].name);
        sales.push(currentSales);
        costs.push(currentCosts);
        profit.push(currentProfit);
        // acr.push(acrRation) ;
        margin.push(currentMargin);
    }

    /* ---- 3.3) الكروت العلوية: متوسط تغطية الكاش + نصوص الصفحة ---- */
    let finalAcr = month.length > 0 ? (totalAcr / month.length).toFixed(1) : 0;

    document.querySelector("#kpi-sales-value").innerHTML = totalSales.toLocaleString();
    document.querySelector("#kpi-costs-value").innerHTML = totalCost.toLocaleString();
    document.querySelector("#kpi-profit-value").innerHTML = (totalSales - totalCost).toLocaleString();
    document.querySelector("#kpi-cash-value").innerHTML = finalAcr;

    /* ---- 3.4) المتوسطات + الكروت المصغّرة الخمسة ---- */
    let monthCount = month.length > 0 ? month.length : 1;
    let avgInvoiceTotal = totalInv > 0 ? Math.round(totalSales / totalInv) : 0;
    let avgCollectionRate = (totalCollectionRatio / monthCount).toFixed(1);
    let avgCustomers = Math.round(totalCustomer / monthCount);

    // 1. عدد الفواتير
    let invoicesEl = document.querySelector("#mini-invoices-value");
    if (invoicesEl) invoicesEl.innerHTML = totalInv.toLocaleString();

    // 2. متوسط قيمة الفاتورة
    let avgInvoiceEl = document.querySelector("#mini-avg-value");
    if (avgInvoiceEl) avgInvoiceEl.innerHTML = avgInvoiceTotal.toLocaleString();

    // 3. معدل التحصيل
    let collectionEl = document.querySelector("#mini-collect-value");
    if (collectionEl) collectionEl.innerHTML = avgCollectionRate + "%";

    // 4. الذمم المدينة
    let arEl = document.querySelector("#mini-receivable-value");
    if (arEl) arEl.innerHTML = totaAr.toLocaleString();

    // 5. عملاء نشطون (تم تصحيح كلمة querySelector هنا)
    let customersEl = document.querySelector("#mini-customers-value");
    if (customersEl) customersEl.innerHTML = avgCustomers.toLocaleString();

    /* ---- 3.5) الرسم البياني: مسح القديم ثم بناء الجديد ---- */
    if (chart) {
        chart.destroy();
    }

    chart = new Chart(document.querySelector("#monthlyChart"), {
        data: {
            labels: labels,
            datasets: [
                // عمود المبيعات
                {
                    type: "bar",
                    label: "المبيعات",
                    data: sales,
                    backgroundColor: "#1976d2",
                    borderRadius: 6,
                    yAxisID: "yAmount",
                    order: 2
                },
                // عمود التكاليف
                {
                    type: "bar",
                    label: "التكاليف",
                    data: costs,
                    backgroundColor: "#15325b",
                    borderRadius: 6,
                    yAxisID: "yAmount",
                    order: 3
                },
                // عمود الأرباح
                {
                    type: "bar",
                    label: "الأرباح",
                    data: profit,
                    backgroundColor: "#00a8b5",
                    borderRadius: 6,
                    yAxisID: "yAmount",
                    order: 4
                },
                // خط هامش الربح
                {
                    type: "line",
                    label: "هامش الربح",
                    data: margin,
                    borderColor: "#f59e0b",
                    backgroundColor: "#f59e0b",
                    tension: 0.4,
                    yAxisID: "yPercent",
                    order: 1
                }
            ]
        },
        options: {
            responsive: true,
            maintainAspectRatio: false,

            // 1. تجميع كل عناصر الشهر معاً في نافذة واحدة
            interaction: {
                mode: 'index',
                intersect: false
            },

            plugins: {
                // 2. تنسيق صندوق التلميح (Tooltip)
                tooltip: {
                    backgroundColor: "#111827",
                    titleColor: "#ffffff",
                    bodyColor: "#e5e7eb",
                    padding: 12,
                    cornerRadius: 8,
                    rtl: true, // لدعم المحاذاة من اليمين لليسار

                    // ترتيب العناصر: جعل خط هامش الربح ينزل في الأسفل
                    itemSort: function (a, b) {
                        if (a.dataset.type === "line") return 1;
                        if (b.dataset.type === "line") return -1;
                        return 0;
                    },
                    callbacks: {
                        label: function (context) {
                            let label = context.dataset.label || '';
                            let val = context.parsed.y;

                            // إذا كان الخط الخاص بهامش الربح
                            if (context.dataset.type === "line") {
                                return label + ": %" + Number(val).toFixed(1);
                            }
                            // باقي الأعمدة (مبالغ مالية)
                            return label + ": ج.م " + Number(val).toLocaleString();
                        }
                    }
                }
            },

            scales: {
                // المحور الأيسر: المبالغ المالية (مبيعات / تكاليف / أرباح)
                yAmount: {
                    type: "linear",
                    position: "left",
                    beginAtZero: true
                },
                // المحور الأيمن: النسب المئوية (هامش الربح) بدون شبكة فوق الرسم
                yPercent: {
                    type: "linear",
                    position: "right",
                    ticks: {
                        callback: function (val) {
                            return Number(val).toFixed(1) + "%";
                        }
                    },
                    grid: {
                        drawOnChartArea: false
                    }
                }
            }
        }
    });

    updateGrowth(month);
    updateProfitGrowth(month);
    updateCashGrowth(month);
    updateCustomersGrowth(month);
    updateSuppliersGrowth(month);
    drawCollectionChart(month);
    drawCashflowChart(month);
    drawCostMixChart(month);
    drawTopCustomersChart(month);
    drawArAgingChart(month);
    renderMonthlyTable(month);
    renderQuickInsights(month);
}


/* =====================================================================
   4) أزرار الفلترة الزمنية — كل زر يختار شهور ويرسلها لـ render
   ملاحظة: أرقام العناصر جوه allMonths ثابتة (0 = نوف 2025 … 11 = أكت 2026)
   ===================================================================== */
function setActiveButton(btn) {
    if (!btn) return;

    // إزالة كلاس active من جميع أزرار الفلترة دفعة واحدة
    document.querySelectorAll(".quick-ranges .range-btn").forEach(el => {
        el.classList.remove("active");
    });

    // إضافة الكلاس للزر الذي ضغطت عليه فقط
    btn.classList.add("active");
}
// عرض شهر الاخير
function showMonth(btn) {
    setActiveButton(btn);
    render([allMonths[11]]);

    // استدعاء دالة تفريغ فترة التاريخ
    clearDateInput();
}

// زر: ربع سنة (آخر 3 شهور)
function showQuarter(btn) {
    setActiveButton(btn);
    render([allMonths[9], allMonths[10], allMonths[11]]);

    // استدعاء دالة تفريغ فترة التاريخ
    clearDateInput();
}

// زر: نصف سنة (آخر6  شهور)
function showMid(btn) {
    setActiveButton(btn);
    render([allMonths[2], allMonths[3], allMonths[4], allMonths[5], allMonths[6], allMonths[7]]);

    // استدعاء دالة تفريغ فترة التاريخ
    clearDateInput();
}

// زر: السنة كاملة
function showYear(btn) {
    setActiveButton(btn);
    render([allMonths[2], allMonths[3], allMonths[4], allMonths[5], allMonths[6], allMonths[7], allMonths[8], allMonths[9], allMonths[10], allMonths[11]]);

    // استدعاء دالة تفريغ فترة التاريخ
    clearDateInput();
}

// زر: الشهور كاملة
function showAllMontns(btn) {
    setActiveButton(btn);
    render(allMonths);

    // استدعاء دالة تفريغ فترة التاريخ
    clearDateInput();
}

// زر: من شهر إلى شهر — يقرأ القوائم ويبني مصفوفة الشهور المختارة
// دالة مساعدة لتحويل تاريخ الإدخال إلى الإندكس الصحيح في allMonths
function getMonthIndex(dateString) {
    let day = new Date(dateString);
    let year = day.getFullYear();
    let month = day.getMonth();
    // لو كان التاريخ في سنة 2025
    if (year === 2025) {
        return month - 10;
    }
    // لو كان التاريخ في 2026
    if (year === 2026) {
        return month + 2;
    }
    // اشارة خطأ اذا كان التاريخ خارج النطاق 
    return -1;
}
// معادلة تحديد النطاق
function showRange() {
    let from_date = document.querySelector("#from-date").value;
    let to_date = document.querySelector("#to-date").value;
    // تحويل الشهور الى Index
    let fromIndex = getMonthIndex(from_date);
    let toIndex = getMonthIndex(to_date);
    // في حالة تحديد نطاق من اكبر الى 
    if (fromIndex > toIndex) {
        alert("شهر البداية يجب أن يكون قبل أو يساوي شهر النهاية");
    }
    // إزالة اللون الأزرق من أزرار الاختصارات
    document.querySelectorAll(".range-btn .active").forEach(el => el.classList.remove("active"));

    // جمع الشهور المطلوبة بناء على اندكس في مصفوفة Select 
    let select = [];
    for (i = fromIndex; i <= toIndex; i++) {
        if (allMonths[i]) {
            select.push(allMonths[i]);
        }
    }
    render(select);

}

// تفريغ الفترة المحددة بعد اختيار فلتر 
function clearDateInput() {
    let fromDate = document.querySelector("#from-date");
    let toDate = document.querySelector("#to-date");

    if (fromDate) {
        fromDate.value = "";
    }
    if (toDate) {
        toDate.value = "";
    }
}

/* =====================================================================
   5) التشغيل عند فتح الصفحة — ملء القوائم ثم أول رسم
   ===================================================================== */
showYear();

/* =====================================================================
   6) معدل نمو الأرباح
   ===================================================================== */
// let salesGrowthChart = null; // متغير لحفظ الرسم البياني القديم ومسحه

// 1. دالة رسم المخطط البياني
function drawChart(monthsList) {
    let canvas = document.getElementById("growthSalesChart");
    let ctx = canvas.getContext("2d");

    // استخراج أسماء الشهور وقيم المبيعات
    let monthNames = [];
    let salesValues = [];

    for (let i = 0; i < monthsList.length; i++) {
        monthNames.push(monthsList[i].name);
        salesValues.push(monthsList[i].sales);
    }

    // إذا كان هناك رسم بياني قديم، نحذفه أولاً
    if (window.salesGrowthChart) {
        window.salesGrowthChart.destroy();
    }

    // إنشاء الرسم البياني
    salesGrowthChart = new Chart(ctx, {
        type: "line",
        data: {
            labels: monthNames,
            datasets: [{
                label: "المبيعات",
                data: salesValues,
                borderColor: "#0284c7",
                backgroundColor: "rgba(2, 132, 199, 0.1)",
                borderWidth: 2,
                fill: true,
                tension: 0.3
            }]
        },
        options: {
            responsive: true,
            maintainAspectRatio: false,
            interaction: {
                mode: 'index',
                intersect: false // يظهر البيانات بمجرد الاقتراب من النقطة على الخط
            },
            plugins: {
                legend: { display: false },
                tooltip: {
                    enabled: true,
                    rtl: true,
                    callbacks: {
                        label: function (context) {
                            let val = context.parsed.y;
                            let lines = [" المبيعات: " + val.toLocaleString() + " ج.م"];

                            // حساب نسبة التغير وقيمة الفرق مقارنة بالنقطة السابقة على الخط
                            let index = context.dataIndex;
                            if (index > 0) {
                                let prevVal = context.dataset.data[index - 1];
                                let diff = val - prevVal;
                                let percent = ((diff / prevVal) * 100).toFixed(1);

                                let sign = diff >= 0 ? "+" : "";
                                lines.push(" التغير: " + sign + diff.toLocaleString() + " ج.م");
                                lines.push(" نسبة النمو: " + sign + percent + "%");
                            }

                            return lines;
                        }
                    }
                }
            }
        }
    });
}

// 2. دالة حساب نسبة النمو وتحديث البطاقة
function updateGrowth(monthsList) {
    // التأكد من وجود بيانات
    if (!monthsList || monthsList.length === 0) {
        return;
    }

    // جلب عناصر الصفحة
    let badge = document.getElementById("pill-growth-sales");
    let text = document.getElementById("panel-growth-sales-sub");

    // تحديد آخر شهر تم اختياره
    let currentMonth = monthsList[monthsList.length - 1];

    // معرفة ترتيب هذا الشهر في القائمة الكلية لجلب الشهر الذي قبله
    let currentIndex = allMonths.indexOf(currentMonth);

    // إذا كان للشهر شهر سابق نقوم بالحساب
    if (currentIndex > 0) {
        let prevMonth = allMonths[currentIndex - 1];

        // حساب نسبة التغير
        let diff = currentMonth.sales - prevMonth.sales;
        let percent = (diff / prevMonth.sales) * 100;
        let finalPercent = Math.abs(percent).toFixed(1) + "%";

        // إذا كان هناك نمو (موجب)
        if (percent >= 0) {
            badge.textContent = "↑ +" + finalPercent;
            badge.style.color = "#047857";
            badge.style.backgroundColor = "#d1fae5";
            text.textContent = "ارتفاع عن شهر " + prevMonth.name;
        }
        // إذا كان هناك هبوط (سالب)
        else {
            badge.textContent = "↓ -" + finalPercent;
            badge.style.color = "#b91c1c";
            badge.style.backgroundColor = "#fee2e2";
            text.textContent = "انخفاض عن شهر " + prevMonth.name;
        }
    }

    // رسم المنحنى بناءً على الشهور المفلترة
    drawChart(monthsList);
}

// 3. تشغيل الكود تلقائياً عند فتح الصفحة
window.onload = function () {
    updateGrowth(allMonths);
};

/* =====================================================================
   7) معدل نمو الأرباح
   ===================================================================== */
// دالة رسم منحنى الأرباح
function drawProfitChart(monthsList) {
    let canvas = document.getElementById("growthProfitChart");
    if (!canvas) return;

    let ctx = canvas.getContext("2d");

    let monthNames = [];
    let profitValues = [];

    for (let i = 0; i < monthsList.length; i++) {
        monthNames.push(monthsList[i].name);

        // جلب الربح سواء كان اسمه profit أو profits، أو حسابه بطرح التكاليف من المبيعات
        let p = monthsList[i].profit ?? monthsList[i].profits ?? (monthsList[i].sales - monthsList[i].costs);
        profitValues.push(p);
    }

    if (window.profitGrowthChart) {
        window.profitGrowthChart.destroy();
    }

    window.profitGrowthChart = new Chart(ctx, {
        type: "line",
        data: {
            labels: monthNames,
            datasets: [{
                label: "صافي الأرباح",
                data: profitValues,
                borderColor: "#10b981",
                backgroundColor: "rgba(16, 185, 129, 0.1)",
                borderWidth: 2,
                fill: true,
                tension: 0.35,
                pointRadius: 3,
                pointHoverRadius: 6
            }]
        },
        options: {
            responsive: true,
            maintainAspectRatio: false,
            interaction: {
                mode: 'index',
                intersect: false
            },
            plugins: {
                legend: { display: false },
                tooltip: {
                    enabled: true,
                    rtl: true,
                    callbacks: {
                        label: function (context) {
                            let val = context.parsed.y;
                            let lines = [" صافي الربح: " + Number(val).toLocaleString() + " ج.م"];

                            let index = context.dataIndex;
                            if (index > 0) {
                                let prevVal = context.dataset.data[index - 1];
                                let diff = val - prevVal;
                                let percent = ((diff / prevVal) * 100).toFixed(1);
                                let sign = diff >= 0 ? "+" : "";
                                lines.push(" التغير: " + sign + Number(diff).toLocaleString() + " ج.م");
                                lines.push(" نسبة النمو: " + sign + percent + "%");
                            }
                            return lines;
                        }
                    }
                }
            }
        }
    });
}

// دالة حساب نسبة نمو الأرباح وتحديث الكارت
function updateProfitGrowth(monthsList) {
    if (!monthsList || monthsList.length === 0) return;

    let badge = document.getElementById("pill-growth-profit");
    let text = document.getElementById("panel-growth-profit-sub");

    let currentMonth = monthsList[monthsList.length - 1];
    let currentIndex = allMonths.findIndex(m => m.name === currentMonth.name);

    if (currentIndex > 0) {
        let prevMonth = allMonths[currentIndex - 1];

        // قراءة الربح بدقة للشهر الحالي والشهر السابق
        let curProfit = currentMonth.profit ?? currentMonth.profits ?? (currentMonth.sales - currentMonth.costs);
        let prvProfit = prevMonth.profit ?? prevMonth.profits ?? (prevMonth.sales - prevMonth.costs);

        if (prvProfit && prvProfit !== 0) {
            let diff = curProfit - prvProfit;
            let percent = (diff / prvProfit) * 100;
            let finalPercent = Math.abs(percent).toFixed(1) + "%";

            if (percent >= 0) {
                if (badge) {
                    badge.textContent = "↑ +" + finalPercent;
                    badge.style.color = "#047857";
                    badge.style.backgroundColor = "#d1fae5";
                }
                if (text) text.textContent = "ارتفاع عن شهر " + prevMonth.name;
            } else {
                if (badge) {
                    badge.textContent = "↓ -" + finalPercent;
                    badge.style.color = "#b91c1c";
                    badge.style.backgroundColor = "#fee2e2";
                }
                if (text) text.textContent = "انخفاض عن شهر " + prevMonth.name;
            }
        }
    }

    drawProfitChart(monthsList);
}

/* =====================================================================
   8) معدل نمو النقدية
   ===================================================================== */

// رسم منحنى رصيد النقدية
function drawCashChart(monthsList) {
    let canvas = document.getElementById("growthCashChart");
    if (!canvas) return;
    let ctx = canvas.getContext("2d");

    let monthNames = [];
    let cashValues = [];

    for (let i = 0; i < monthsList.length; i++) {
        monthNames.push(monthsList[i].name);
        // قراءة قيمة النقدية المتاحة في الشهر
        let val = monthsList[i].cash ?? monthsList[i].totalCash ?? monthsList[i].treasury ?? 0;
        cashValues.push(val);
    }

    if (window.cashGrowthChart) {
        window.cashGrowthChart.destroy();
    }

    window.cashGrowthChart = new Chart(ctx, {
        type: "line",
        data: {
            labels: monthNames,
            datasets: [{
                label: "رصيد النقدية",
                data: cashValues,
                borderColor: "#000945",
                backgroundColor: "rgba(2, 132, 199, 0.1)",
                borderWidth: 2,
                fill: true,
                tension: 0.35,
                pointRadius: 3,
                pointHoverRadius: 6
            }]
        },
        options: {
            responsive: true,
            maintainAspectRatio: false,
            interaction: { mode: 'index', intersect: false },
            plugins: {
                legend: { display: false },
                tooltip: {
                    enabled: true,
                    rtl: true,
                    callbacks: {
                        label: function (context) {
                            let val = context.parsed.y;
                            let lines = [" رصيد النقدية: " + Number(val).toLocaleString() + " ج.م"];
                            let index = context.dataIndex;
                            if (index > 0) {
                                let prevVal = context.dataset.data[index - 1];
                                let diff = val - prevVal;
                                let percent = prevVal !== 0 ? ((diff / prevVal) * 100).toFixed(1) : 0;
                                let sign = diff >= 0 ? "+" : "";
                                lines.push(" التغير: " + sign + Number(diff).toLocaleString() + " ج.م");
                                lines.push(" نسبة النمو: " + sign + percent + "%");
                            }
                            return lines;
                        }
                    }
                }
            }
        }
    });
}

// حساب نسبة نمو النقدية وتحديث الكارت
function updateCashGrowth(monthsList) {
    if (!monthsList || monthsList.length === 0) return;

    let badge = document.getElementById("pill-growth-cash");
    let text = document.getElementById("panel-growth-cash-sub");

    let currentMonth = monthsList[monthsList.length - 1];
    let currentIndex = allMonths.findIndex(m => m.name === currentMonth.name);

    if (currentIndex > 0) {
        let prevMonth = allMonths[currentIndex - 1];
        let curVal = currentMonth.cash ?? currentMonth.totalCash ?? currentMonth.treasury ?? 0;
        let prvVal = prevMonth.cash ?? prevMonth.totalCash ?? prevMonth.treasury ?? 0;

        if (prvVal && prvVal !== 0) {
            let diff = curVal - prvVal;
            let percent = (diff / prvVal) * 100;
            let finalPercent = Math.abs(percent).toFixed(1) + "%";

            if (percent >= 0) {
                if (badge) {
                    badge.textContent = "↑ +" + finalPercent;
                    badge.style.color = "#047857";
                    badge.style.backgroundColor = "#d1fae5";
                }
                if (text) text.textContent = "ارتفاع عن شهر " + prevMonth.name;
            } else {
                if (badge) {
                    badge.textContent = "↓ -" + finalPercent;
                    badge.style.color = "#b91c1c";
                    badge.style.backgroundColor = "#fee2e2";
                }
                if (text) text.textContent = "انخفاض عن شهر " + prevMonth.name;
            }
        }
    }

    drawCashChart(monthsList);
}

/* =====================================================================
   9) معدل نمو العملاء
   ===================================================================== */

// رسم منحنى عدد العملاء
function drawCustomersChart(monthsList) {
    let canvas = document.getElementById("growthCustChart"); // المعرف مطابق لـ HTML
    if (!canvas) return;
    let ctx = canvas.getContext("2d");

    let monthNames = [];
    let customerValues = [];

    for (let i = 0; i < monthsList.length; i++) {
        monthNames.push(monthsList[i].name);
        // قراءة عدد العملاء من كائن الشهر (customer أو customers أو totalCustomer)
        let val = monthsList[i].customer ?? monthsList[i].customers ?? monthsList[i].totalCustomer ?? 0;
        customerValues.push(val);
    }

    if (window.custGrowthChart) {
        window.custGrowthChart.destroy();
    }

    window.custGrowthChart = new Chart(ctx, {
        type: "line",
        data: {
            labels: monthNames,
            datasets: [{
                label: "عدد العملاء",
                data: customerValues,
                borderColor: "#6366f1", // بنفسجي مميز
                backgroundColor: "rgba(99, 102, 241, 0.1)",
                borderWidth: 2,
                fill: true,
                tension: 0.35,
                pointRadius: 3,
                pointHoverRadius: 6
            }]
        },
        options: {
            responsive: true,
            maintainAspectRatio: false,
            interaction: { mode: 'index', intersect: false },
            plugins: {
                legend: { display: false },
                tooltip: {
                    enabled: true,
                    rtl: true,
                    callbacks: {
                        label: function (context) {
                            let val = context.parsed.y;
                            let lines = [" عدد العملاء: " + Number(val).toLocaleString() + " عميل"];
                            let index = context.dataIndex;
                            if (index > 0) {
                                let prevVal = context.dataset.data[index - 1];
                                let diff = val - prevVal;
                                let percent = prevVal !== 0 ? ((diff / prevVal) * 100).toFixed(1) : 0;
                                let sign = diff >= 0 ? "+" : "";
                                lines.push(" التغير: " + sign + Number(diff).toLocaleString() + " عميل");
                                lines.push(" نسبة النمو: " + sign + percent + "%");
                            }
                            return lines;
                        }
                    }
                }
            }
        }
    });
}

// حساب نسبة نمو العملاء وتحديث الكارت
function updateCustomersGrowth(monthsList) {
    if (!monthsList || monthsList.length === 0) return;

    let badge = document.getElementById("pill-growth-customers");
    let text = document.getElementById("panel-growth-customers-sub");

    let currentMonth = monthsList[monthsList.length - 1];
    let currentIndex = allMonths.findIndex(m => m.name === currentMonth.name);

    if (currentIndex > 0) {
        let prevMonth = allMonths[currentIndex - 1];
        let curVal = currentMonth.customer ?? currentMonth.customers ?? currentMonth.totalCustomer ?? 0;
        let prvVal = prevMonth.customer ?? prevMonth.customers ?? prevMonth.totalCustomer ?? 0;

        if (prvVal && prvVal !== 0) {
            let diff = curVal - prvVal;
            let percent = (diff / prvVal) * 100;
            let finalPercent = Math.abs(percent).toFixed(1) + "%";

            if (percent >= 0) {
                if (badge) {
                    badge.textContent = "↑ +" + finalPercent;
                    badge.style.color = "#047857";
                    badge.style.backgroundColor = "#d1fae5";
                }
                if (text) text.textContent = "ارتفاع عن شهر " + prevMonth.name;
            } else {
                if (badge) {
                    badge.textContent = "↓ -" + finalPercent;
                    badge.style.color = "#b91c1c";
                    badge.style.backgroundColor = "#fee2e2";
                }
                if (text) text.textContent = "انخفاض عن شهر " + prevMonth.name;
            }
        }
    }

    drawCustomersChart(monthsList);
}

/* =====================================================================
   10) معدل نمو الموردين 
   ===================================================================== */
function drawSuppliersChart(monthsList) {
    let canvas = document.getElementById("growthSupChart");
    if (!canvas) return;
    let ctx = canvas.getContext("2d");

    let monthNames = [];
    let supValues = [];
    let growthRates = [];

    for (let i = 0; i < monthsList.length; i++) {
        monthNames.push(monthsList[i].name);

        // جلب مستحقات الموردين مباشرة أو حسابها من (cash ÷ acr)
        let curMonth = monthsList[i];
        let val = curMonth.suppliers ?? (curMonth.acr ? Math.round(curMonth.cash / curMonth.acr) : 0);
        supValues.push(val);

        // حساب نسبة التغير عن الشهر السابق لمسار الخط
        let globalIndex = allMonths.findIndex(m => m.name === curMonth.name);
        if (globalIndex > 0) {
            let prev = allMonths[globalIndex - 1];
            let prevVal = prev.suppliers ?? (prev.acr ? Math.round(prev.cash / prev.acr) : 0);
            let rate = prevVal !== 0 ? (((val - prevVal) / prevVal) * 100).toFixed(1) : 0;
            growthRates.push(Number(rate));
        } else {
            growthRates.push(0);
        }
    }

    if (window.suppliersGrowthChart) {
        window.suppliersGrowthChart.destroy();
    }

    window.suppliersGrowthChart = new Chart(ctx, {
        type: "bar",
        data: {
            labels: monthNames,
            datasets: [
                {
                    type: "line",
                    label: "معدل التغير",
                    data: growthRates,
                    borderColor: "#e11d48", // خط التغير باللون الأحمر
                    backgroundColor: "#e11d48",
                    borderWidth: 2.5,
                    tension: 0.35,
                    pointRadius: 3,
                    pointHoverRadius: 6,
                    yAxisID: "yRate",
                    order: 1
                },
                {
                    type: "bar",
                    label: "مستحقات الموردين",
                    data: supValues,
                    backgroundColor: "rgba(184, 38, 2, 0.15)", // كحلي أنيق نصف شفاف
                    borderColor: "rgba(30, 41, 59, 0.3)",
                    borderWidth: 1,
                    borderRadius: 4,
                    yAxisID: "yAmount",
                    order: 2
                }
            ]
        },
        options: {
            responsive: true,
            maintainAspectRatio: false,
            interaction: {
                mode: 'index',
                intersect: false
            },
            plugins: {
                legend: { display: false },
                tooltip: {
                    rtl: true,
                    callbacks: {
                        label: function (context) {
                            if (context.dataset.type === "line") {
                                let sign = context.parsed.y >= 0 ? "+" : "";
                                return " معدل النمو: " + sign + context.parsed.y + "%";
                            } else {
                                return " الالتزامات: " + Number(context.parsed.y).toLocaleString() + " ج.م";
                            }
                        }
                    }
                }
            },
            scales: {
                yAmount: {
                    type: "linear",
                    position: "left",
                    beginAtZero: true,
                    grid: { drawOnChartArea: true }
                },
                yRate: {
                    type: "linear",
                    position: "right",
                    grid: { drawOnChartArea: false },
                    ticks: {
                        callback: function (val) {
                            return val + "%";
                        }
                    }
                }
            }
        }
    });
}

function updateSuppliersGrowth(monthsList) {
    if (!monthsList || monthsList.length === 0) return;

    let badge = document.getElementById("pill-growth-suppliers");
    let text = document.getElementById("panel-growth-suppliers-sub");

    let currentMonth = monthsList[monthsList.length - 1];
    let currentIndex = allMonths.findIndex(m => m.name === currentMonth.name);

    if (currentIndex > 0) {
        let prevMonth = allMonths[currentIndex - 1];

        let curVal = currentMonth.suppliers ?? (currentMonth.acr ? Math.round(currentMonth.cash / currentMonth.acr) : 0);
        let prevVal = prevMonth.suppliers ?? (prevMonth.acr ? Math.round(prevMonth.cash / prevMonth.acr) : 0);

        if (prevVal !== 0) {
            let diff = curVal - prevVal;
            let percent = (diff / prevVal) * 100;
            let finalPercent = Math.abs(percent).toFixed(1) + "%";

            // في الالتزامات: الزيادة تنبيه سلبي (أحمر) والانخفاض إيجابي (أخضر)
            if (percent >= 0) {
                if (badge) {
                    badge.textContent = "↑ +" + finalPercent;
                    badge.style.color = "#b91c1c";
                    badge.style.backgroundColor = "#fee2e2";
                }
                if (text) text.textContent = "ارتفاع عن شهر " + prevMonth.name;
            } else {
                if (badge) {
                    badge.textContent = "↓ -" + finalPercent;
                    badge.style.color = "#047857";
                    badge.style.backgroundColor = "#d1fae5";
                }
                if (text) text.textContent = "انخفاض عن شهر " + prevMonth.name;
            }
        }
    }

    drawSuppliersChart(monthsList);
}

/* =====================================================================
   11) معدل نمو العملاء 
   ===================================================================== */
// ==========================================
//  حساب المبالغ المحصلة تلقائياً في مصفوفة البيانات
// ==========================================
allMonths.forEach(month => {
    // المبلغ المحصل = المبيعات × (نسبة التحصيل ÷ 100)
    month.collected = Math.round(month.sales * (month.collectionRate / 100));
});

// ==========================================
//  دالة رسم المخطط المختلط للتحصيلات (أعمدة + خط)
// ==========================================
function drawCollectionChart(monthsList) {
    // معرف الكانفاس مطابق لملف الـ HTML لديك (collectionsChart)
    let canvas = document.getElementById("collectionsChart");
    if (!canvas) return;
    let ctx = canvas.getContext("2d");

    let monthNames = [];
    let collectedAmounts = [];
    let collectionRates = [];

    for (let i = 0; i < monthsList.length; i++) {
        monthNames.push(monthsList[i].name);
        collectedAmounts.push(monthsList[i].collected);       // المبالغ المحصلة بالجنيه
        collectionRates.push(monthsList[i].collectionRate);   // النسبة المئوية للتحصيل
    }

    // حذف الرسم القديم من الذاكرة لمنع تداخل الشارتات
    if (window.collectionRateChart) {
        window.collectionRateChart.destroy();
    }

    // إنشاء الشارت المختلط
    window.collectionRateChart = new Chart(ctx, {
        type: "bar",
        data: {
            labels: monthNames,
            datasets: [
                {
                    type: "line",
                    label: "نسبة التحصيل",
                    data: collectionRates,
                    borderColor: "#0284c7",              // خط أزرق مميز
                    backgroundColor: "#0284c7",
                    borderWidth: 2.5,
                    tension: 0.35,
                    pointRadius: 3.5,
                    pointHoverRadius: 6,
                    pointBackgroundColor: "#0284c7",
                    yAxisID: "yRate",                   // مربوط بمحور النسبة المئوية
                    order: 1
                },
                {
                    type: "bar",
                    label: "المحصّل فعلياً",
                    data: collectedAmounts,
                    backgroundColor: "rgba(14, 165, 233, 0.35)", // أعمدة زرقاء نصف شفافة
                    borderColor: "#0284c7",
                    borderWidth: 1.2,
                    borderRadius: 4,
                    yAxisID: "yAmount",                 // مربوط بمحور المبالغ المالية
                    order: 2
                }
            ]
        },
        options: {
            responsive: true,
            maintainAspectRatio: false,
            interaction: {
                mode: 'index',
                intersect: false
            },
            plugins: {
                legend: { display: false },
                tooltip: {
                    rtl: true,
                    callbacks: {
                        label: function (context) {
                            if (context.dataset.type === "line") {
                                return " نسبة التحصيل: " + context.parsed.y + "%";
                            } else {
                                return " المبلغ المحصّل: " + Number(context.parsed.y).toLocaleString() + " ج.م";
                            }
                        }
                    }
                }
            },
            scales: {
                yAmount: {
                    type: "linear",
                    position: "left",
                    beginAtZero: true,
                    grid: { drawOnChartArea: true }
                },
                yRate: {
                    type: "linear",
                    position: "right",
                    min: 0,
                    max: 100,                           // الحد الأقصى للنسبة المئوية 100%
                    grid: { drawOnChartArea: false },   // منع تشابك خطوط الشبكة
                    ticks: {
                        callback: function (val) {
                            return val + "%";
                        }
                    }
                }
            }
        }
    });
}

// ==========================================
//  دالة الحساب والمقارنة وتحديث الكارت
// ==========================================
function updateCollectionGrowth(monthsList) {
    if (!monthsList || monthsList.length === 0) return;

    let subText = document.getElementById("panel-collections-sub");

    let currentMonth = monthsList[monthsList.length - 1];
    let currentIndex = allMonths.findIndex(m => m.name === currentMonth.name);

    if (currentIndex > 0) {
        let prevMonth = allMonths[currentIndex - 1];

        let curRate = currentMonth.collectionRate || 0;
        let prevRate = prevMonth.collectionRate || 0;
        let diffRate = (curRate - prevRate).toFixed(1);

        if (subText) {
            if (diffRate >= 0) {
                subText.textContent = `تحسن في التحصيل بمعدل +${diffRate}% مقارنة بشهر ${prevMonth.name}`;
            } else {
                subText.textContent = `تراجع في التحصيل بمعدل ${diffRate}% مقارنة بشهر ${prevMonth.name}`;
            }
        }
    }

    // استدعاء دالة الرسم
    drawCollectionChart(monthsList);
}

/* =====================================================================
   12) التدفق النقدي
   ===================================================================== */
function drawCashflowChart(monthsList) {
    let canvas = document.getElementById("cashflowChart");
    if (!canvas) return;
    let ctx = canvas.getContext("2d");

    let labels = [];
    let inflowData = [];
    let outflowData = [];
    let netFlowData = [];

    for (let i = 0; i < monthsList.length; i++) {
        let m = monthsList[i];
        labels.push(m.name);
        inflowData.push(m.inflow || 0);
        outflowData.push(m.outflow || 0);
        netFlowData.push(m.netFlow ?? (m.inflow - m.outflow));
    }

    if (window.cashflowChartInstance) {
        window.cashflowChartInstance.destroy();
    }

    window.cashflowChartInstance = new Chart(ctx, {
        type: "bar",
        data: {
            labels: labels,
            datasets: [
                {
                    label: "المقبوضات",
                    data: inflowData,
                    backgroundColor: "#15325b", // أزرق للأموال الداخلة
                    borderRadius: 4,
                    barPercentage: 0.8,
                    categoryPercentage: 0.8
                },
                {
                    label: "المدفوعات",
                    data: outflowData,
                    backgroundColor: "#842029", // أحمر/وردي للمصروفات الخارجة
                    borderRadius: 4,
                    barPercentage: 0.8,
                    categoryPercentage: 0.8
                },
                {
                    label: "صافي التدفق النقدي",
                    data: netFlowData,
                    backgroundColor: "#0F5132", // أخضر لصافي النقد المتبقي
                    borderRadius: 4,
                    barPercentage: 0.8,
                    categoryPercentage: 0.8
                }
            ]
        },
        options: {
            responsive: true,
            maintainAspectRatio: false,
            interaction: {
                mode: 'index',
                intersect: false
            },
            plugins: {
                legend: {
                    display: true,
                    position: "top",
                    labels: {
                        boxWidth: 12,
                        usePointStyle: true,
                        font: { family: "inherit", size: 12 }
                    }
                },
                tooltip: {
                    rtl: true,
                    callbacks: {
                        label: function (context) {
                            return ` ${context.dataset.label}: ${Number(context.parsed.y).toLocaleString()} ج.م`;
                        }
                    }
                }
            },
            scales: {
                y: {
                    beginAtZero: true,
                    ticks: {
                        callback: function (val) {
                            return Number(val).toLocaleString();
                        }
                    },
                    grid: { color: "rgba(0, 0, 0, 0.05)" }
                },
                x: {
                    grid: { display: false }
                }
            }
        }
    });
}


/* =====================================================================
   13) هيكل التكاليف
   ===================================================================== */
function drawCostMixChart(monthsList) {
    let canvas = document.getElementById("costMixChart");
    if (!canvas) return;
    let ctx = canvas.getContext("2d");

    // تجميع بنود التكاليف للفترة المختارة
    let totals = {
        cogs: 0,
        salaries: 0,
        rent: 0,
        marketing: 0,
        admin: 0
    };

    monthsList.forEach(m => {
        if (m.costBreakdown) {
            totals.cogs += m.costBreakdown.cogs || 0;
            totals.salaries += m.costBreakdown.salaries || 0;
            totals.rent += m.costBreakdown.rent || 0;
            totals.marketing += m.costBreakdown.marketing || 0;
            totals.admin += m.costBreakdown.admin || 0;
        } else {
            // توزيع تقديري تلقائي إذا لم يوجد تفصيل
            let c = m.costs || 0;
            totals.cogs += Math.round(c * 0.55);
            totals.salaries += Math.round(c * 0.22);
            totals.rent += Math.round(c * 0.08);
            totals.marketing += Math.round(c * 0.08);
            totals.admin += Math.round(c * 0.07);
        }
    });

    let totalCostsSum = totals.cogs + totals.salaries + totals.rent + totals.marketing + totals.admin;

    if (window.costMixChartInstance) {
        window.costMixChartInstance.destroy();
    }

    window.costMixChartInstance = new Chart(ctx, {
        type: "doughnut", // رسم دائري مجوف أنيق
        data: {
            labels: ["تكلفة البضاعة المباعة", "الرواتب والأجور", "الإيجار والمرافق", "التسويق والمبيعات", "مصاريف إدارية وتشغيلية"],
            datasets: [{
                data: [totals.cogs, totals.salaries, totals.rent, totals.marketing, totals.admin],
                backgroundColor: [
                    "#0284c7", // أزرق
                    "#6366f1", // بنفسجي
                    "#f59e0b", // كهرماني
                    "#10b981", // أخضر
                    "#64748b"  // رمادي أنيق
                ],
                borderWidth: 2,
                borderColor: "#ffffff",
                hoverOffset: 6
            }]
        },
        options: {
            responsive: true,
            maintainAspectRatio: false,
            plugins: {
                legend: {
                    position: "right", // وضع أسماء البنود بجانب الدائرة
                    rtl: true,
                    labels: {
                        boxWidth: 12,
                        usePointStyle: true,
                        font: { family: "inherit", size: 12 },
                        padding: 14
                    }
                },
                tooltip: {
                    rtl: true,
                    callbacks: {
                        label: function (context) {
                            let value = context.parsed;
                            let percentage = totalCostsSum > 0 ? ((value / totalCostsSum) * 100).toFixed(1) : 0;
                            return ` ${context.label}: ${Number(value).toLocaleString()} ج.م (${percentage}%)`;
                        }
                    }
                }
            },
            cutout: "68%" // نسبة التجويف الداخلي لشكل الدونت العصري
        }
    });
}

/* =====================================================================
   14) اعلى العملاء
   ===================================================================== */
function drawTopCustomersChart(monthsList) {
    let canvas = document.getElementById("topCustChart");
    if (!canvas) return;
    let ctx = canvas.getContext("2d");

    // 1. تجميع مبيعات العملاء للفترة المحددة
    let customerTotals = {};

    monthsList.forEach(m => {
        if (m.topCustomers && Array.isArray(m.topCustomers)) {
            m.topCustomers.forEach(c => {
                customerTotals[c.name] = (customerTotals[c.name] || 0) + c.sales;
            });
        }
    });

    // 2. ترتيب العملاء تنازلياً واختيار أعلى 5
    let sortedCustomers = Object.keys(customerTotals)
        .map(name => ({ name: name, sales: customerTotals[name] }))
        .sort((a, b) => b.sales - a.sales)
        .slice(0, 5);

    let customerNames = sortedCustomers.map(c => c.name);
    let salesAmounts = sortedCustomers.map(c => c.sales);

    // 3. حذف الرسم القديم من الذاكرة
    if (window.topCustChartInstance) {
        window.topCustChartInstance.destroy();
    }

    // 4. إنشاء الشارت كأعمدة رأسية قياسية
    window.topCustChartInstance = new Chart(ctx, {
        type: "bar",
        data: {
            labels: customerNames,
            datasets: [{
                label: "إجمالي المبيعات",
                data: salesAmounts,
                backgroundColor: [
                    "#15325b",
                ],
                borderRadius: 4,
                barPercentage: 0.6,
                categoryPercentage: 0.7
            }]
        },
        options: {
            responsive: true,
            maintainAspectRatio: false,
            plugins: {
                legend: {
                    display: false
                },
                tooltip: {
                    rtl: true,
                    callbacks: {
                        label: function (context) {
                            return ` المبيعات: ${Number(context.parsed.y).toLocaleString()} ج.م`;
                        }
                    }
                }
            },
            scales: {
                y: {
                    beginAtZero: true,
                    grid: {
                        color: "rgba(0, 0, 0, 0.05)"
                    },
                    ticks: {
                        callback: function (val) {
                            return Number(val).toLocaleString();
                        }
                    }
                },
                x: {
                    grid: {
                        display: false
                    },
                    ticks: {
                        font: {
                            family: "inherit",
                            size: 11,
                            weight: "bold"
                        }
                    }
                }
            }
        }
    });
}

/* =====================================================================
   15) اعمار العملاء
   ===================================================================== */
function drawArAgingChart(monthsList) {
    // المعرف مطابق لملف الـ HTML لديك
    let canvas = document.getElementById("agingChart");
    if (!canvas) return;
    let ctx = canvas.getContext("2d");

    if (!monthsList || monthsList.length === 0) return;

    // أخذ آخر شهر في الفلتر لعرض اللقطة الآنية للذمم
    let targetMonth = monthsList[monthsList.length - 1];

    let agingData = targetMonth.arAging || {
        current: Math.round(targetMonth.ar * 0.54),
        d31_60: Math.round(targetMonth.ar * 0.26),
        d61_90: Math.round(targetMonth.ar * 0.12),
        d91_120: Math.round(targetMonth.ar * 0.05),
        over120: Math.round(targetMonth.ar * 0.03)
    };

    let labels = ["أقل من 30 يوم", "31 - 60 يوم", "61 - 90 يوم", "91 - 120 يوم", "+120 يوم"];
    let values = [
        agingData.current,
        agingData.d31_60,
        agingData.d61_90,
        agingData.d91_120,
        agingData.over120
    ];

    if (window.arAgingChartInstance) {
        window.arAgingChartInstance.destroy();
    }

    window.arAgingChartInstance = new Chart(ctx, {
        type: "bar",
        data: {
            labels: labels,
            datasets: [{
                label: "المستحقات",
                data: values,
                // ألوان متناسقة بنفس ستايل شارت العملاء
                backgroundColor: [
                    "#0f172a",
                    "#1e293b",
                    "#334155",
                    "#64748b",
                    "#cbd5e1"
                ],
                borderRadius: 4,
                barPercentage: 0.6,
                categoryPercentage: 0.7
            }]
        },
        options: {
            responsive: true,
            maintainAspectRatio: false,
            plugins: {
                legend: {
                    display: false
                },
                tooltip: {
                    rtl: true,
                    callbacks: {
                        label: function (context) {
                            return ` المستحق: ${Number(context.parsed.y).toLocaleString()} ج.م`;
                        }
                    }
                }
            },
            scales: {
                y: {
                    beginAtZero: true,
                    grid: {
                        color: "rgba(0, 0, 0, 0.05)"
                    },
                    ticks: {
                        callback: function (val) {
                            return Number(val).toLocaleString();
                        }
                    }
                },
                x: {
                    grid: {
                        display: false
                    },
                    ticks: {
                        font: {
                            family: "inherit",
                            size: 11,
                            weight: "bold"
                        }
                    }
                }
            }
        }
    });
}

/* =====================================================================
   16)  التفصيل الشهري للمبيعات والتكاليف والأرباح
   ===================================================================== */

// دالة عرض جدول الشهور وحساب الإجماليات
function renderMonthlyTable(monthsList) {
    // 1. الوصول لأماكن الجدول في الـ HTML
    let tableBody = document.getElementById("monthly-table-body");
    let tableFoot = document.getElementById("monthly-table-foot");

    // إذا لم يجد الجدول في الصفحة نوقف الدالة
    if (!tableBody) return;

    // تفريغ الجدول من أي صفوف سابقة قبل وضع البيانات الجديدة
    tableBody.innerHTML = "";
    if (tableFoot) {
        tableFoot.innerHTML = "";
    }

    // إذا كانت مصفوفة الشهور فارغة نكتب تنبيه
    if (!monthsList || monthsList.length === 0) {
        tableBody.innerHTML = "<tr><td colspan='8'>لا توجد بيانات متاحة</td></tr>";
        return;
    }

    // 2. متغيرات بسيطة لجمع الأرقام في نهاية الجدول
    let totalSales = 0;
    let totalCosts = 0;
    let totalCollected = 0;
    let lastMonthCustomers = 0;

    // 3. المرور على الشهور شهراً بشهر باستخدام حلقة تكرار عادية
    for (let i = 0; i < monthsList.length; i++) {
        let month = monthsList[i];

        // قراءة القيم من كائن الشهر الحالي
        let name = month.name;
        let sales = month.sales;
        let costs = month.costs;
        let collectionRate = month.collectionRate;
        let customers = month.customers;

        // العمليات الحسابية للشهر:
        let profit = sales - costs; // الربح = المبيعات - التكاليف

        // حساب هامش الربح بالنسبة المئوية
        let margin = (profit / sales) * 100;
        let marginText = margin.toFixed(1) + "%";

        // حساب المبلغ المحصل بالجنيه
        let collected = month.collected;
        if (!collected) {
            collected = Math.round(sales * (collectionRate / 100));
        }

        // إضافة أرقام هذا الشهر إلى مجموع الإجماليات
        totalSales = totalSales + sales;
        totalCosts = totalCosts + costs;
        totalCollected = totalCollected + collected;
        lastMonthCustomers = customers; // تسجيل عملاء آخر شهر

        // تحديد اللون (أخضر إذا كسبان، أحمر إذا خسران)
        let profitColor = "green";
        let badgeBackground = "#d1fae5"; // خلفية خضراء فاتحة

        if (profit < 0) {
            profitColor = "red";
            badgeBackground = "#fee2e2"; // خلفية حمراء فاتحة
        }

        // 4. إنشاء صف الشهر وإضافته داخل الجدول
        let row = document.createElement("tr");
        row.innerHTML = `
            <td><strong>${name}</strong></td>
            <td>${sales.toLocaleString()} ج.م</td>
            <td>${costs.toLocaleString()} ج.م</td>
            <td style="color: ${profitColor}; font-weight: bold;">${profit.toLocaleString()} ج.م</td>
            <td><span style="background: ${badgeBackground}; color: ${profitColor}; padding: 2px 8px; border-radius: 4px; font-weight: bold;">${marginText}</span></td>
            <td>${collected.toLocaleString()} ج.م</td>
            <td>${collectionRate}%</td>
            <td>${customers}</td>
        `;
        tableBody.appendChild(row);
    }

    // 5. حساب وإضافة صف المجموع في أسفل الجدول (tfoot)
    if (tableFoot) {
        let totalProfit = totalSales - totalCosts;

        let totalMargin = (totalProfit / totalSales) * 100;
        let totalMarginText = totalMargin.toFixed(1) + "%";

        let averageRate = (totalCollected / totalSales) * 100;
        let averageRateText = averageRate.toFixed(1) + "%";

        let footProfitColor = "green";
        if (totalProfit < 0) {
            footProfitColor = "red";
        }

        let footRow = document.createElement("tr");
        footRow.style.fontWeight = "bold";
        footRow.innerHTML = `
            <td>الإجمالي</td>
            <td>${totalSales.toLocaleString()} ج.م</td>
            <td>${totalCosts.toLocaleString()} ج.م</td>
            <td style="color: ${footProfitColor};">${totalProfit.toLocaleString()} ج.م</td>
            <td>${totalMarginText}</td>
            <td>${totalCollected.toLocaleString()} ج.م</td>
            <td>${averageRateText}</td>
            <td>${lastMonthCustomers}</td>
        `;
        tableFoot.appendChild(footRow);
    }
}

/* =====================================================================
   17)  قراءات النظام السريعة
   ===================================================================== */

// دالة بناء قراءات النظام السريعة بنفس الشكل المطلوب

function renderQuickInsights(monthsList) {
    let listContainer = document.getElementById("alerts-list");
    if (!listContainer) return;

    listContainer.innerHTML = "";

    if (!monthsList || monthsList.length === 0) {
        listContainer.innerHTML = "<li class='alert-item'><div class='alert-body'>لا توجد بيانات متاحة حالياً</div></li>";
        return;
    }

    // 1. تحديد أول وآخر شهر وحساب الإجماليات
    let firstMonth = monthsList[0];
    let lastMonth = monthsList[monthsList.length - 1];

    let bestProfitMonth = monthsList[0];
    let bestProfitValue = (bestProfitMonth.sales || 0) - (bestProfitMonth.costs || 0);

    let totalSales = 0;
    let totalCosts = 0;
    let totalCollected = 0;

    for (let i = 0; i < monthsList.length; i++) {
        let m = monthsList[i];
        let sales = m.sales || 0;
        let costs = m.costs || 0;
        let profit = sales - costs;

        // تحديد أعلى شهر في صافي الربح
        if (profit > bestProfitValue) {
            bestProfitValue = profit;
            bestProfitMonth = m;
        }

        totalSales = totalSales + sales;
        totalCosts = totalCosts + costs;

        let col = m.collected;
        if (!col) {
            col = Math.round(sales * ((m.collectionRate || 0) / 100));
        }
        totalCollected = totalCollected + col;
    }

    // 2. العمليات الحسابية للمؤشرات
    let lastMargin = (((lastMonth.sales - lastMonth.costs) / lastMonth.sales) * 100).toFixed(1);
    let avgMargin = (((totalSales - totalCosts) / totalSales) * 100).toFixed(1);

    let avgCollectionRate = ((totalCollected / totalSales) * 100).toFixed(1);
    let remainingAR = totalSales - totalCollected;

    let liquidityRatio = ((lastMonth.cash || 0) / (lastMonth.suppliers || 1)).toFixed(1);
    let supGrowth = (((lastMonth.suppliers - firstMonth.suppliers) / (firstMonth.suppliers || 1)) * 100).toFixed(1);
    let custGrowth = (lastMonth.customers || 0) - (firstMonth.customers || 0);
    let costRatio = ((lastMonth.costs / lastMonth.sales) * 100).toFixed(1);

    // 3. مصفوفة البطاقات بنفس الكلاسات الخاصة بك
    let alertsData = [
        {
            title: "أفضل شهر",
            body: `حقق شهر ${bestProfitMonth.name} أعلى صافي ربح في الفترة بـ ج.م ${bestProfitValue.toLocaleString()}.`,
            icon: "🏆",
            tone: "tone-good"
        },
        {
            title: "هامش الربح",
            body: `هامش آخر شهر ${lastMargin}% مقابل متوسط ${avgMargin}% لكل الفترة.`,
            icon: "%",
            tone: "tone-info"
        },
        {
            title: "التحصيلات",
            body: `نسبة التحصيل ${avgCollectionRate}% — ما زال ج.م ${remainingAR.toLocaleString()} في ذمة العملاء.`,
            icon: "📥",
            tone: "tone-warn"
        },
        {
            title: "تغطية السيولة",
            body: `النقدية تغطي مستحقات الموردين ${liquidityRatio}x — المستوى آمن.`,
            icon: "🛡️",
            tone: "tone-good"
        },
        {
            title: "إلتزامات الموردين",
            desc: `نمت إلتزامات الموردين ${supGrowth}% خلال الفترة لتصل إلى ج.م ${(lastMonth.suppliers || 0).toLocaleString()}.`,
            icon: "🏭",
            tone: "tone-warn"
        },
        {
            title: "قاعدة العملاء",
            body: `العملاء النشطون من ${firstMonth.customers} إلى ${lastMonth.customers} (زيادة ${custGrowth} عميل).`,
            icon: "👥",
            tone: "tone-good"
        },
        {
            title: "ضغط التكاليف",
            body: `التكاليف تلتهم ${costRatio}% من المبيعات — راجع أعلى بنود المصاريف.`,
            icon: "⏱️",
            tone: "tone-risk"
        }
    ];

    // 4. بناء الـ HTML بنفس الهيكل والـ Classes للـ CSS
    for (let k = 0; k < alertsData.length; k++) {
        let item = alertsData[k];
        let textBody = item.body || item.desc;

        let li = document.createElement("li");
        li.className = "alert-item " + item.tone;

        li.innerHTML = `
            <div class="alert-icon">${item.icon}</div>
            <div class="alert-texts">
                <div class="alert-title">${item.title}</div>
                <div class="alert-body">${textBody}</div>
            </div>
        `;

        listContainer.appendChild(li);
    }
}