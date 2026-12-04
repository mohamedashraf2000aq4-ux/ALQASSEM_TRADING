//==========================================================================
// 1. إدارة النافذة المنبثقة للعملاء (إضافة / تعديل / تصفير)
//========================================================================== 

// متغير العام للتحفظ بصف العميل المُراد تعديله
let currentRowEditing = null;


// فتح نافذة إضافة عميل جديد وتصفير الحقول

function openCustomerModal() {
  if (!currentRowEditing) {
    resetModalState();
  }

  const modal = document.getElementById('addCustomerModal');
  if (modal) {
    modal.style.display = 'flex';
  } else {
    console.error('عنصر النافذة المنبثقة addCustomerModal غير موجود في الـ HTML');
  }
}


// إغلاق نافذة إضافة/تعديل العميل

function closeCustomerModal() {
  const modal = document.getElementById('addCustomerModal');
  if (modal) {
    modal.style.display = 'none';
  }
  resetModalState();
}


// إعادت النافذة المنبثقة لحالتها الافتراضية الخالية من البيانات

function resetModalState() {
  const form = document.getElementById('addCustomerForm');
  if (form) {
    form.reset();
  }

  const modalTitle = document.querySelector('.modal-header h2');
  const submitBtn = document.querySelector('.btn-submit');

  if (modalTitle) modalTitle.textContent = 'إضافة عميل جديد';
  if (submitBtn) submitBtn.textContent = 'حفظ العميل';

  currentRowEditing = null;

  if (typeof toggleTaxSection === 'function') {
    toggleTaxSection();
  }
}

//
// إظهار/إخفاء قسم البيانات الضريبية حسب نوع العميل (تجاري / فردي)
//
function toggleTaxSection() {
  const isCommercial = document.querySelector('input[name="customerType"]:checked')?.value === 'commercial';
  const taxSection = document.getElementById('taxSection');
  const vatInput = document.getElementById('vatNumber');
  const crInput = document.getElementById('crNumber');

  if (!taxSection) return;

  if (isCommercial) {
    taxSection.style.display = 'block';
    if (vatInput) vatInput.disabled = false;
    if (crInput) crInput.disabled = false;
  } else {
    taxSection.style.display = 'none';
    if (vatInput) {
      vatInput.value = '';
      vatInput.disabled = true;
    }
    if (crInput) {
      crInput.value = '';
      crInput.disabled = true;
    }
  }
}


/* ==========================================================================
   2. معالجة نموذج الحفظ والإضافة/التعديل في الجدول
   ========================================================================== */

/**
 * معالجة حفظ البيانات من النموذج وسحب القيمة وإدراجها أو تحديثها بالجدول
 */
function handleFormSubmit(event) {
  event.preventDefault();

  try {
    const form = event.target;
    const inputs = form.querySelectorAll('input');

    // قراءة البيانات من المدخلات
    const nameInput = form.querySelector('input[placeholder="اسم العميل أو الشركة"]') || inputs[0];
    const phoneInput = form.querySelector('input[placeholder="05xxxxxxxx"]') || form.querySelector('input[type="tel"]');
    const cityInput = form.querySelector('#userCityDisplay');

    const name = nameInput && nameInput.value.trim() !== '' ? nameInput.value.trim() : 'عميل';
    const phone = phoneInput && phoneInput.value.trim() !== '' ? phoneInput.value.trim() : '---';
    const city = cityInput && cityInput.value.trim() !== '' ? cityInput.value.trim() : 'الرياض';
    const firstLetter = name.charAt(0);

    // حالة التعديل: تحديث بيانات الصف الحالي دون تغيير المالية
    if (currentRowEditing) {
      const avatarEl = currentRowEditing.querySelector('.avatar');
      const nameEl = currentRowEditing.querySelector('strong');
      const cityEl = currentRowEditing.querySelector('small');

      if (avatarEl) avatarEl.textContent = firstLetter;
      if (nameEl) nameEl.textContent = name;
      if (cityEl) cityEl.textContent = city;

      if (currentRowEditing.children[1]) {
        currentRowEditing.children[1].textContent = phone;
      }

  
    } 
    // حالة الإضافة: إنشاء صف جديد وإدراجه بأعلى الجدول
    else {
      const newRow = document.createElement('tr');
      newRow.innerHTML = `
        <td>
          <div class="client-info">
            <div class="avatar">${firstLetter}</div>
            <div>
              <strong>${name}</strong>
              <small>${city}</small>
            </div>
          </div>
        </td>
        <td>${phone}</td>
        <td>SR 0.00</td>
        <td class="text-green">SR 0.00</td>
        <td><span class="badge badge-success">مكتمل السداد</span></td>
        <td>
          <div class="actions">
            <button class="btn-action" onclick="openStatementModal(this)">
              <i class="fa-regular fa-file-lines"></i> كشف حساب
            </button>
            <button class="btn-action" onclick="editCustomer(this)">
              <i class="fa-solid fa-pen"></i> تعديل
            </button>
            <button class="btn-action btn-delete" onclick="deleteCustomer(this)">
              <i class="fa-regular fa-trash-can"></i> حذف
            </button>
          </div>
        </td>
      `;

      const tableBody = document.getElementById('customersTableBody') || document.querySelector('table tbody');
      if (tableBody) {
        tableBody.insertBefore(newRow, tableBody.firstChild);
      }
    }
  } catch (error) {
    console.error('حدث خطأ أثناء الحفظ:', error);
  } finally {
    currentRowEditing = null;
    closeCustomerModal();
  }
}

/**
 * فتح النافذة المنبثقة وتعبئة الحقول ببيانات العميل المُراد تعديله
 */
function editCustomer(buttonElement) {
  currentRowEditing = buttonElement.closest('tr');
  if (!currentRowEditing) return;

  const nameText = currentRowEditing.querySelector('strong')?.textContent.trim() || '';
  const locationText = currentRowEditing.querySelector('small')?.textContent.trim() || '';
  const phoneText = currentRowEditing.children[1]?.textContent.trim() || '';

  const form = document.getElementById('addCustomerForm');
  if (!form) return;

  const nameInput = form.querySelector('input[placeholder="اسم العميل أو الشركة"]') || form.querySelectorAll('input[type="text"]')[0];
  const phoneInput = form.querySelector('input[placeholder="05xxxxxxxx"]') || form.querySelector('input[type="tel"]');
  const cityInput = form.querySelector('input[placeholder="الرياض"]');

  if (nameInput) nameInput.value = nameText;
  if (phoneInput) phoneInput.value = phoneText;
  if (cityInput) cityInput.value = locationText;

  const modalTitle = document.querySelector('.modal-header h2');
  const submitBtn = form.querySelector('.btn-submit');

  if (modalTitle) modalTitle.textContent = 'تعديل بيانات العميل';
  if (submitBtn) submitBtn.textContent = 'حفظ التعديلات';

  openCustomerModal();
}

/**
 * حذف صف العميل المحدد من الجدول بعد التأكيد
 */
function deleteCustomer(buttonElement) {
  if (confirm('هل أنت تأكد من رغبتك في حذف هذا العميل؟')) {
    const row = buttonElement.closest('tr');
    if (row) {
      row.remove();
    }
  }
}


/* ==========================================================================
   3. إدارة نافذة كشف الحساب وتصدير البيانات
   ========================================================================== */

/**
 * فتح نافذة كشف الحساب وتعبئة ملخص الحركات المالية للعميل المحدد
 */
function openStatementModal(buttonElement) {
  try {
    const row = buttonElement.closest('tr');
    if (!row) return;

    const nameEl = row.querySelector('.client-info strong') || row.querySelector('strong');
    const customerName = nameEl ? nameEl.textContent.trim() : 'عميل';
    const phone = row.children[1] ? row.children[1].textContent.trim() : '---';
    const totalSales = row.children[2] ? row.children[2].textContent.trim() : 'SR 0.00';
    const remaining = row.children[3] ? row.children[3].textContent.trim() : 'SR 0.00';

    const nameHolder = document.getElementById('statementCustomerName');
    const phoneHolder = document.getElementById('statementCustomerPhone');
    const salesHolder = document.getElementById('modalTotalSales');
    const remainingHolder = document.getElementById('modalRemaining');

    if (nameHolder) nameHolder.textContent = `كشف حساب - ${customerName}`;
    if (phoneHolder) phoneHolder.textContent = `رقم الجوال: ${phone}`;
    if (salesHolder) salesHolder.textContent = totalSales;
    if (remainingHolder) remainingHolder.textContent = remaining;

    const statementBody = document.getElementById('statementTableBody');
    if (statementBody) {
      statementBody.innerHTML = `
        <tr>
          <td>2026-08-01</td>
          <td>فاتورة مبيعات</td>
          <td>#INV-1001</td>
          <td>${totalSales}</td>
          <td>SR 0.00</td>
          <td>${totalSales}</td>
        </tr>
        <tr>
          <td>2026-08-15</td>
          <td>سند قبض</td>
          <td>#REC-502</td>
          <td>SR 0.00</td>
          <td>${remaining === 'SR 0.00' ? totalSales : 'SR 0.00'}</td>
          <td>${remaining}</td>
        </tr>
      `;
    }

    const modal = document.getElementById('statementModal');
    if (modal) {
      modal.style.display = 'flex';
    }
  } catch (error) {
    console.error('حدث خطأ أثناء فتح كشف الحساب:', error);
  }
}

/**
 * إغلاق نافذة كشف الحساب
 */
function closeStatementModal() {
  const modal = document.getElementById('statementModal');
  if (modal) {
    modal.style.display = 'none';
  }
}

/**
 * تصدير جدول كشف الحساب الحالي إلى ملف Excel (CSV) بترميز عربي
 */
function exportStatementToExcel() {
  const customerName = document.getElementById('statementCustomerName')?.textContent.trim() || 'كشف_حساب';
  const table = document.querySelector('#statementModal table');

  if (!table) return;

  let csvContent = "\uFEFF"; // UTF-8 BOM لدعم اللغة العربية في إكسل
  const rows = table.querySelectorAll('tr');

  rows.forEach(row => {
    const cols = row.querySelectorAll('th, td');
    const rowData = [];
    cols.forEach(col => {
      rowData.push(`"${col.textContent.trim()}"`);
    });
    csvContent += rowData.join(",") + "\n";
  });

  const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");

  link.setAttribute("href", url);
  link.setAttribute("download", `${customerName}.csv`);
  document.body.appendChild(link);

  link.click();
  document.body.removeChild(link);
}


