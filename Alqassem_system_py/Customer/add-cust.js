//====================================================
// 0. متغيرات عامة (بنستخدمها في كل الأقسام)
//====================================================
let customers = [];        // مصفوفة فيها كل العملاء
let editIndex = -1;        // -1 معناها إضافة عميل جديد، ورقم معناها بنعدل على العميل دا

// جلب العناصر بالمعرّفات (id) الخاصة بها
let openBtn = document.querySelector("#openModalBtn");
let modal = document.querySelector("#addCustomerModal");
let statementModal = document.querySelector("#statementModal");
let form = document.querySelector("#addCustomerForm");

// تحميل العملاء المحفوظين من المتصفح
function loadCustomers() {
    let savedCustomers = localStorage.getItem('customers');
    // اختبار وجود البيانات في المتصفح 
    if (savedCustomers) {
        customers = JSON.parse(savedCustomers);
    }
}

// حفظ المصفوفة في المتصفح
function saveToStorage() {
    localStorage.setItem('customers', JSON.stringify(customers));
}

// 1. عند الضغط على زر "إضافة عميل جديد" -> إظهار النافذة
function openCustomerModal() {
    modal.style.display = "flex";
};

// 2. دالة لإغلاق النافذة
function closeCustomerModal() {
    modal.style.display = "none";
}

// 3. تجهيز النافذة لوضع "إضافة عميل جديد"
function resetFormMode() {
    editIndex = -1;                 // دا معناه إضافة جديدة مش تعديل
    form.reset();                   // تفريغ كل الحقول
    setModalMode(false);            // عنوان النافذة وزر الحفظ
    toggleTaxFields();              // نرجع نعطل الرقم الضريبي لو فردي
    fileNameText.innerText = "لم يتم اختيار أي ملف";
}

// 4. تغيير عنوان النافذة ونص زر الحفظ حسب الوضع
function setModalMode(isEdit) {
    let isEnglish = localStorage.getItem('siteLang') === 'en';
    let title = document.querySelector('#cust-modal-title');
    let saveBtn = document.querySelector('#cust-btn-save');

    if (isEdit === true) {
        title.textContent = isEnglish ? 'Edit Customer' : 'تعديل بيانات العميل';
        saveBtn.textContent = isEnglish ? 'Save Changes' : 'حفظ التعديلات';
    } else {
        title.textContent = isEnglish ? 'Add New Customer' : 'إضافة عميل جديد';
        saveBtn.textContent = isEnglish ? 'Save Customer' : 'حفظ العميل';
    }
}

// 5. زر "إضافة عميل جديد" -> نجهز الفورم ونفتحه
openBtn.addEventListener('click', function () {
    resetFormMode();
    openCustomerModal();
});

// 6. إغلاق النافذة عند الضغط خارج المربع الأبيض
window.onclick = function (event) {
    if (event.target === modal) {
        closeCustomerModal();
    }
    if (event.target === statementModal) {
        closeStatementModal();
    }
};

//====================================================
// 2. تعطيل حقول الادخال الرقم الضريبي والسجل التجاري اذا تم اختيار عميل فردي 
//====================================================
// جلب زري الاختيار (الراديو)
var commercialRadio = document.querySelector('input[name="customerType"][value="commercial"]');
var individualRadio = document.querySelector('input[name="customerType"][value="individual"]');

// جلب حقلي الإدخال
var vatInput = document.querySelector("#vatNum");
var crInput = document.querySelector("#crNum");

// دالة لتحديث حالة الحقول
function toggleTaxFields() {
    if (individualRadio.checked) {
        // إذا تم اختيار فردي: تعطيل الحقول ومسح ما بداخلها
        vatInput.disabled = true;
        crInput.disabled = true;
        vatInput.value = "";
        crInput.value = "";
    } else {
        // إذا تم اختيار تجاري: إعادة التفعيل
        vatInput.disabled = false;
        crInput.disabled = false;
    }
}

// تشغيل الدالة فور الضغط على أي من الخيارين
commercialRadio.onchange = toggleTaxFields;
individualRadio.onchange = toggleTaxFields;

// استدعاء الدالة فورا تحميل الصفحة 
toggleTaxFields();

//====================================================
// 3. تحميل ملفات العميل 
//====================================================
let fileNameText = document.querySelector("#fileNameDisplay");
let fileInput = document.querySelector("#customerFiles");

// معادلة فحص نوع الملفات
function uploadFile() {
    // تحويل الملفات الى مصفوفة 
    let files = Array.from(fileInput.files);
    // فحص باستخدام some 
    let hasInvalidFile = files.some(function (file) {
        // تقسيم الامتدادات باستخدام split 
        let parts = file.name.toLowerCase().split(".");
        let ext = parts[parts.length - 1];

        // لو كان الامتداد لا يساوي اي قيمة من الامتدادات المختاره رجع True
        return ext !== "pdf" && ext !== "png" && ext !== "jpg" && ext !== "jpeg";
    });

    // لو لقيت ملف غير صالح 
    if (hasInvalidFile === true) {
        alert("عفواً! يُسمح فقط برفع ملفات PDF أو الصور (JPG, PNG).");
        fileInput.value = "";
        fileNameText.innerText = "لم يتم اختيار أي ملف";
        return;
    }

    // لو الملفات تمام سليمه الامتداد
    // إذا كانت كل الملفات سليمة
    if (files.length === 1) {
        fileNameText.innerText = files[0].name;
    } else if (files.length > 1) {
        fileNameText.innerText = "تم اختيار " + files.length + " ملفات بنجاح";
    } else {
        fileNameText.innerText = "لم يتم اختيار أي ملف";
    }
}

//====================================================
// 4. حفظ العميل (إضافة جديدة أو حفظ تعديل)
//====================================================
function saveCustomer(event) {
    event.preventDefault(); // منع إعادة تحميل الصفحة

    let typeInput = document.querySelector('input[name="customerType"]:checked');

    // قراءة البيانات من الحقول
    let client = {
        customerType: typeInput ? typeInput.value : 'individual',
        name: document.querySelector('input[name="name"]').value,
        email: document.querySelector('input[name="email"]').value,
        mobile: document.querySelector('input[name="mobile"]').value,
        vatNum: document.getElementById('vatNum').value,
        crNum: document.getElementById('crNum').value,
        country: document.querySelector('input[name="country"]').value,
        city: document.getElementById('userCityDisplay').value,
        district: document.querySelector('input[name="district"]').value,
        street: document.querySelector('input[name="street"]').value,
        building: document.querySelector('input[name="building"]').value,
        subStreet: document.querySelector('input[name="subStreet"]').value,
        zipCode: document.querySelector('input[name="zipCode"]').value,
        status: document.getElementById('customerStatus').value
    };

    if (editIndex === -1) {
        // إضافة جديدة: نضيف في آخر المصفوفة
        customers.push(client);
    } else {
        // تعديل: نستبدل بيانات العميل القديم بالجديدة
        customers[editIndex] = client;
    }

    saveToStorage();      // حفظ في المتصفح
    showData();           // تحديث الجدول
    closeCustomerModal(); // غلق النافذة
    resetFormMode();      // تفريغ الفورم للاستخدام الجاي
    // استدعاء دالة ربط KPIs
    updateStats();
}

//====================================================
// 5. عرض العملاء داخل الجدول
//====================================================
// دالة صغيرة بتأمن النص قبل ما نحطه في الجدول
function escapeText(text) {
    let div = document.createElement('div');
    div.textContent = text;
    return div.innerHTML;
}

function showData() {
    let tableBody = document.querySelector('#customersTableBody');
    tableBody.innerHTML = ""; // مسح القديم

    // لو مفيش عملاء
    if (customers.length === 0) {
        tableBody.innerHTML = '<tr><td colspan="6" style="text-align:center; padding:20px;">لا يوجد عملاء حتى الآن</td></tr>';
        return;
    }

    // لفة على كل العملاء
    for (let i = 0; i < customers.length; i++) {
        // حالة الحساب: نشط أخضر / غير نشط أحمر
        let statusText = "نشط";
        let statusClass = "status-active";
        let statusEn = "Active";

        if (customers[i].status === "inactive") {
            statusText = "غير نشط";
            statusClass = "status-inactive";
            statusEn = "Inactive";
        }

        let row = `
        <tr>
            <td>${escapeText(customers[i].name)}</td>
            <td>${escapeText(customers[i].mobile)}</td>
            <td>0 ج.م</td>
            <td>0 ج.م</td>
            <td>
                <span class="status-badge ${statusClass}" data-en="${statusEn}">${statusText}</span>
            </td>
            <td>
                <div class="actions">
                    <button type="button" class="btn-action edit" data-en="Edit"
                        onclick="editCustomer(${i})">تعديل</button>
                    <button type="button" class="btn-action delete" data-en="Delete"
                        onclick="deleteCustomer(${i})">حذف</button>
                    <button type="button" class="btn-action statement" data-en="Statement"
                        onclick="openStatement(${i})">كشف حساب</button>
                </div>
            </td>
        </tr>
        `;
        tableBody.innerHTML += row;
    }

    // لو اللغة إنجليزي نترجم الأزرار والشارات الجديدة
    if (typeof applyLang === 'function') {
        applyLang();
    }
}

//====================================================
// 6. زر التعديل: نفتح الفورم ونحط فيه بيانات العميل
//====================================================
function editCustomer(index) {
    editIndex = index;               // بنعدل على العميل دا
    let client = customers[index];

    // نوع العميل
    let radio = document.querySelector('input[name="customerType"][value="' + (client.customerType || 'individual') + '"]');
    if (radio) {
        radio.checked = true;
    }

    // الحقول الأساسية
    document.querySelector('input[name="name"]').value = client.name || '';
    document.querySelector('input[name="email"]').value = client.email || '';
    document.querySelector('input[name="mobile"]').value = client.mobile || '';

    // بعد ما نحدد النوع ننادي الدالة (بتعطل الضريبي لو فردي)
    toggleTaxFields();

    // بيانات ضريبية
    document.getElementById('vatNum').value = client.vatNum || '';
    document.getElementById('crNum').value = client.crNum || '';

    // العنوان
    document.querySelector('input[name="country"]').value = client.country || '';
    document.getElementById('userCityDisplay').value = client.city || '';
    document.querySelector('input[name="district"]').value = client.district || '';
    document.querySelector('input[name="street"]').value = client.street || '';
    document.querySelector('input[name="building"]').value = client.building || '';
    document.querySelector('input[name="subStreet"]').value = client.subStreet || '';
    document.querySelector('input[name="zipCode"]').value = client.zipCode || '';

    // حالة الحساب
    document.getElementById('customerStatus').value = client.status || 'active';

    // العنوان وزر الحفظ يتغيروا لوضع التعديل
    setModalMode(true);
    fileNameText.innerText = "لم يتم اختيار أي ملف";

    openCustomerModal();
}

//====================================================
// 7. زر الحذف
//====================================================
function deleteCustomer(index) {
    let ok = confirm('هل تريد حذف العميل: ' + customers[index].name + ' ؟');
    if (ok === false) {
        return;
    }
    //نحذف عميل واحد من المصفوفة
    customers.splice(index, 1);
    // نحفظ التغيير
    saveToStorage();
    // نحدث الجدول       
    showData();
    // استدعاء دالة ربط KPIs
    updateStats();
}


//====================================================
// 8. زر كشف الحساب
//====================================================
function openStatement(index) {
    let client = customers[index];

    // اسم العميل ورقم الجوال في رأس كشف الحساب
    document.querySelector('#statementCustomerName').textContent = 'كشف حساب - ' + client.name;
    document.querySelector('#statementCustomerPhone').textContent = client.mobile;

    // الأرقام (مفيش مبيعات أو مدفوعات مسجلة لحد الآن)
    document.querySelector('#modalTotalSales').textContent = '0.00 ج.م';
    document.querySelector('#modalTotalPaid').textContent = '0.00 ج.م';
    document.querySelector('#modalRemaining').textContent = '0.00 ج.م';

    // جدول الحركات
    document.querySelector('#statementTableBody').innerHTML =
        '<tr><td colspan="6" style="text-align:center; padding:20px;">لا توجد حركات مالية مسجلة لهذا العميل</td></tr>';

    statementModal.style.display = 'flex';
}

function closeStatementModal() {
    statementModal.style.display = 'none';
}

//====================================================
// 9. تشغيل أول ما الصفحة تفتح
//====================================================
loadCustomers();   // تحميل العملاء من المتصفح
showData();        // عرضهم في الجدول
toggleTaxFields(); // ضبط حقول الضريبي

//====================================================
//10. ربط بيانات العملاء مع KPIs
//====================================================
function updateStats() {
    // نجيب بيانات العملاء من الـ Local Storage
    let stored = localStorage.getItem('customers');

    // نتأكد إن في بيانات موجودة فعلاً
    if (stored !== null) {
        customers = JSON.parse(stored);
    }

    // 2. إجمالي العملاء هو عدد العناصر في المصفوفة كلها
    let totalCount = customers.length;
    const cus = document.querySelector("#cus");

    let activeCount = customers.filter(cus => ['active', 'نشط'].includes(cus.status)).length;

    // 4. نظهر الأرقام في الصفحة داخل الـ span الخاص بكل كارت
    document.querySelector('.card-value').innerHTML = `${totalCount} <small data-en="customers" id="cus">عميل</small>`;
    document.querySelector('.customet-act').innerHTML = `${activeCount} <small data-en="customers" id="cus">عميل</small>`;
}

// تشغيل الدالة أول ما الصفحة تفتح
document.addEventListener('DOMContentLoaded', updateStats);