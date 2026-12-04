// ==========================================
// 1. فتح وإغلاق النافذة المنبثقة
// ==========================================
function openModal() {
    document.getElementById("invoiceModal").style.display = "block";
}

function closeModal() {
    document.getElementById("invoiceModal").style.display = "none";
}

// تعيين التاريخ والوقت الحالي تلقائياً عند تحميل الصفحة
document.addEventListener("DOMContentLoaded", function() {
    const now = new Date();
    now.setMinutes(now.getMinutes() - now.getTimezoneOffset());
    const dateInput = document.getElementById("invoiceDate");
    if (dateInput) {
        dateInput.value = now.toISOString().slice(0, 16);
    }
});

// ==========================================
// 2. إدارة وقواعد البيانات (Arrays فارغة للربط بالـ API)
// ==========================================
let mockCustomers = []; // استبدلها ببياناتك أو اربطها بـ API العملاء
let mockProducts = [];  // استبدلها ببياناتك أو اربطها بـ API المنتجات

// ==========================================
// 3. إدارة العملاء والبحث
// ==========================================
function showCustomerDropdown() {
    filterCustomers();
    document.getElementById("customerDropdown").style.display = "block";
}

function filterCustomers() {
    const input = document.getElementById("customerSearch").value.toLowerCase();
    const dropdown = document.getElementById("customerDropdown");
    dropdown.innerHTML = "";

    const filtered = mockCustomers.filter(c => 
        c.name.toLowerCase().includes(input) || c.vat.includes(input)
    );

    if (filtered.length === 0) {
        dropdown.innerHTML = `<div class="dropdown-item" style="cursor:default; color:#9ca3af; justify-content:center;">لا يوجد عميل بهذه البيانات</div>`;
    } else {
        filtered.forEach(customer => {
            const item = document.createElement("div");
            item.className = "dropdown-item";
            item.innerHTML = `<span>${customer.name}</span>`;
            
            item.onclick = function() {
                selectCustomer(customer);
            };
            dropdown.appendChild(item);
        });
    }
}

function selectCustomer(customer) {
    document.getElementById("customerSearch").value = customer.name;
    document.getElementById("customerVat").value = customer.vat || "";
    document.getElementById("customerAddress").value = customer.address || "";
    document.getElementById("customerDropdown").style.display = "none";
}

// ==========================================
// 4. إدارة بنود الجدول والمنتجات
// ==========================================
function addRow() {
    const tableBody = document.getElementById("itemsTableBody");
    const newRow = document.createElement("tr");
    newRow.className = "item-row";
    newRow.innerHTML = `
        <td>
            <div class="product-search-container">
                <input 
                    type="text" 
                    class="item-desc" 
                    placeholder="ابحث عن المنتج أو الخدمة..." 
                    onkeyup="filterProducts(this)" 
                    onfocus="showProductDropdown(this)" 
                    autocomplete="off" 
                    required 
                />
                <div class="product-dropdown-menu"></div>
            </div>
        </td>
        <td><input type="number" class="item-qty" value="1" min="1" onchange="calculateInvoice()" required /></td>
        <td><input type="number" class="item-price" step="0.01" placeholder="0.00" onchange="calculateInvoice()" required /></td>
        <td><input type="number" class="item-discount" step="0.01" value="0.00" onchange="calculateInvoice()" /></td>
        <td>
            <select class="item-tax-rate" onchange="calculateInvoice()">
                <option value="0.15">15% (الأساسي)</option>
                <option value="0.00">0% (معفى/صفرية)</option>
            </select>
        </td>
        <td><input type="text" class="item-tax-amount" value="0.00" readonly /></td>
        <td><input type="text" class="item-total" value="0.00" readonly /></td>
        <td><button type="button" class="btn-remove-row" onclick="removeRow(this)">&times;</button></td>
    `;
    tableBody.appendChild(newRow);
}

function removeRow(btn) {
    const row = btn.closest("tr");
    const tableBody = document.getElementById("itemsTableBody");
    if (tableBody.childElementCount > 1) {
        row.remove();
        calculateInvoice();
    }
}

function showProductDropdown(inputElem) {
    filterProducts(inputElem);
    const dropdown = inputElem.nextElementSibling;
    dropdown.style.display = "block";
}

function filterProducts(inputElem) {
    const input = inputElem.value.toLowerCase();
    const dropdown = inputElem.nextElementSibling;
    dropdown.innerHTML = "";

    const filtered = mockProducts.filter(p => p.name.toLowerCase().includes(input));

    if (filtered.length === 0) {
        dropdown.innerHTML = `<div class="product-dropdown-item" style="cursor:default; color:#9ca3af; justify-content:center;">لا يوجد منتج بهذا الاسم</div>`;
    } else {
        filtered.forEach(product => {
            const item = document.createElement("div");
            item.className = "product-dropdown-item";
            item.innerHTML = `
                <span>${product.name}</span>
                <span class="price-tag">${parseFloat(product.price).toFixed(2)} ر.س</span>
            `;
            item.onclick = function() {
                selectProduct(inputElem, product);
            };
            dropdown.appendChild(item);
        });
    }
}

function selectProduct(inputElem, product) {
    const row = inputElem.closest("tr");
    inputElem.value = product.name;
    
    const priceInput = row.querySelector(".item-price");
    priceInput.value = parseFloat(product.price).toFixed(2);

    inputElem.nextElementSibling.style.display = "none";
    calculateInvoice();
}

// ==========================================
// 5. العمليات الحسابية وإغلاق القوائم
// ==========================================
function calculateInvoice() {
    const rows = document.querySelectorAll(".item-row");
    let subTotal = 0;
    let totalDiscount = 0;
    let totalVat = 0;

    rows.forEach(row => {
        const qty = parseFloat(row.querySelector(".item-qty").value) || 0;
        const price = parseFloat(row.querySelector(".item-price").value) || 0;
        const discount = parseFloat(row.querySelector(".item-discount").value) || 0;
        const taxRate = parseFloat(row.querySelector(".item-tax-rate").value) || 0;

        const netAmount = (qty * price) - discount;
        const taxAmount = netAmount * taxRate;
        const totalAmount = netAmount + taxAmount;

        row.querySelector(".item-tax-amount").value = taxAmount.toFixed(2);
        row.querySelector(".item-total").value = totalAmount.toFixed(2);

        subTotal += (qty * price);
        totalDiscount += discount;
        totalVat += taxAmount;
    });

    const grandTotal = (subTotal - totalDiscount) + totalVat;

    document.getElementById("subTotal").innerText = subTotal.toFixed(2) + " ر.س";
    document.getElementById("discountTotal").innerText = totalDiscount.toFixed(2) + " ر.س";
    document.getElementById("vatTotal").innerText = totalVat.toFixed(2) + " ر.س";
    document.getElementById("grandTotal").innerText = grandTotal.toFixed(2) + " ر.س";
}

// إغلاق أي قائمة منبثقة عند الضغط خارجها
document.addEventListener("click", function(e) {
    const customerContainer = document.querySelector(".search-container");
    if (customerContainer && !customerContainer.contains(e.target)) {
        const dropdown = document.getElementById("customerDropdown");
        if (dropdown) dropdown.style.display = "none";
    }

    if (!e.target.closest(".product-search-container")) {
        document.querySelectorAll(".product-dropdown-menu").forEach(d => d.style.display = "none");
    }
});


// متغيّر لحفظ عدّاد أرقام الفواتير (توليد أوتوماتيكي)
let invoiceCounter = 3;

// استماع لحدث تقديم النموذج (Submit)
document.getElementById("invoiceForm").addEventListener("submit", function(e) {
    e.preventDefault(); // منع إعادة تحميل الصفحة

    // 1. قراءة البيانات العلوية من النافذة المنبثقة
    const customerName = document.getElementById("customerSearch").value || "عميل عام";
    const customerAddress = document.getElementById("customerAddress").value || "";
    const rawDate = document.getElementById("invoiceDate").value;
    const formattedDate = rawDate ? rawDate.split("T")[0] : new Date().toISOString().split("T")[0];
    
    // 2. قراءة إجمالي المبلغ المستحق النهائي
    const grandTotalText = document.getElementById("grandTotal").innerText;

    // 3. توليد رقم فاتورة تسلسلي جديد (مثال: #INV-2026-003)
    const formattedCounter = String(invoiceCounter).padStart(3, '0');
    const invoiceNumber = `#INV-2026-${formattedCounter}`;
    invoiceCounter++;

    // 4. تحديد أول حرف من اسم العميل للأيقونة الدائرية
    const firstLetter = customerName.trim().charAt(0);

    // 5. إنشاء عنصر صف جديد <tr> في الجدول الرئيسي
    const newRow = document.createElement("tr");

    // بناء الهيكل الداخلي للصف ليكون مطابقاً تماماً للجدول الظاهر في واجهتك
    newRow.innerHTML = `
        <td><strong>${invoiceNumber}</strong></td>
        <td>
            <div style="display: flex; align-items: center; gap: 10px;">
                <span style="background: #e0f2fe; color: #0369a1; width: 32px; height: 32px; border-radius: 50%; display: flex; align-items: center; justify-content: center; font-weight: bold;">
                    ${firstLetter}
                </span>
                <div>
                    <div><strong>${customerName}</strong></div>
                    <small style="color: #6b7280; font-size: 0.75rem;">${customerAddress}</small>
                </div>
            </div>
        </td>
        <td>${formattedDate}</td>
        <td><strong>${grandTotalText}</strong></td>
        <td><span style="color: #059669; font-weight: bold;">SR 0.00</span></td>
        <td><span style="background: #d1fae5; color: #059669; padding: 4px 12px; border-radius: 20px; font-size: 0.8rem; font-weight: bold;">مدفوعة بالكامل</span></td>
        <td>
            <div style="display: flex; gap: 5px;">
                <button type="button" style="border: 1px solid #d1d5db; background: #fff; padding: 4px 10px; border-radius: 6px; cursor: pointer;" onclick="alert('عرض الفاتورة ${invoiceNumber}')">عرض</button>
                <button type="button" style="border: 1px solid #d1d5db; background: #fff; padding: 4px 10px; border-radius: 6px; cursor: pointer;" onclick="window.print()">طباعة</button>
            </div>
        </td>
    `;

    // 6. إضافة الصف الجديد في بداية الجدول الرئيسي (تحديد مكان الجدول)
    // تأكد من إضافة id="mainTableBody" لوسم <tbody> الخاص بالجدول الرئيسي في ملف HTML
    const mainTableBody = document.querySelector(".table-container table tbody") || document.getElementById("mainTableBody");
    
    if (mainTableBody) {
        mainTableBody.insertBefore(newRow, mainTableBody.firstChild);
    }

    // 7. تفريغ مدخلات النافذة وإعادة تعيين الحسابات وإغلاقها
    resetInvoiceForm();
    closeModal();

    alert(`تم حفظ وتصدير الفاتورة ${invoiceNumber} بنجاح!`);
});

// دالة لتفريغ بيانات نموذج النافذة
function resetInvoiceForm() {
    document.getElementById("invoiceForm").reset();
    document.getElementById("customerVat").value = "";
    document.getElementById("customerAddress").value = "";
    document.getElementById("subTotal").innerText = "0.00 ر.س";
    document.getElementById("discountTotal").innerText = "0.00 ر.س";
    document.getElementById("vatTotal").innerText = "0.00 ر.س";
    document.getElementById("grandTotal").innerText = "0.00 ر.س";
    
    // إعادة البنود لصف واحد فقط فارغ
    const tableBody = document.getElementById("itemsTableBody");
    if (tableBody) {
        tableBody.innerHTML = `
            <tr class="item-row">
                <td>
                    <div class="product-search-container">
                        <input type="text" class="item-desc" placeholder="ابحث عن المنتج أو الخدمة..." onkeyup="filterProducts(this)" onfocus="showProductDropdown(this)" autocomplete="off" required />
                        <div class="product-dropdown-menu"></div>
                    </div>
                </td>
                <td><input type="number" class="item-qty" value="1" min="1" onchange="calculateInvoice()" required /></td>
                <td><input type="number" class="item-price" step="0.01" placeholder="0.00" onchange="calculateInvoice()" required /></td>
                <td><input type="number" class="item-discount" step="0.01" value="0.00" onchange="calculateInvoice()" /></td>
                <td>
                    <select class="item-tax-rate" onchange="calculateInvoice()">
                        <option value="0.15">15% (الأساسي)</option>
                        <option value="0.00">0% (معفى/صفرية)</option>
                    </select>
                </td>
                <td><input type="text" class="item-tax-amount" value="0.00" readonly /></td>
                <td><input type="text" class="item-total" value="0.00" readonly /></td>
                <td><button type="button" class="btn-remove-row" onclick="removeRow(this)">&times;</button></td>
            </tr>
        `;
    }
}