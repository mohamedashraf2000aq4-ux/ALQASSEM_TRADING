//==========================================================================
// 1. إدارة النافذة المنبثقة للعملاء (إضافة / تعديل / تصفير)
//========================================================================== 

// المتغير العام للنافذة
let currentWindoEditing = null ;

// دالة فتح النافذة 
function openSupplierModal(){
  if(!currentWindoEditing) {
    resetModalState();
  }

  // ربط المعادلة مع HTML عن طريق ID
  const modal = document.getElementById("addSupplierModal") ;
  // لو Modal موجود اظهر النافذة المنثبقة
  if(modal) {
    modal.style.display="flex" ;
  }
  // لو مش موجود اظهر ايررور واطبع الرسالة في Consol
  else{
    console.error("عنصر النافذة المنثبقة غير موجود في HTML")
  }
}

// دالة غلق النافذة 
function closeSupplierModal() {
  // ربط المعادلة مع HTML عن طريق ID
  const modal = document.getElementById("addSupplierModal") ;
  // لو المودل موجود اخفيه وسوي ريسيت للحقول
  if(modal) {
    modal.style.display = "none" ;

    resetModalState();
  }
}

// دالة اعاد تفريغ النافذة لاستقبال اضافة بيانات عميل جديد
function resetModalState() {
  const form = document.getElementById('addSupplierForm');
  if (form) {
    form.reset();
  }

  const modalTitle = document.querySelector('.modal-header h2');
  const submitBtn = document.querySelector('.btn-submit');

  if (modalTitle) modalTitle.textContent = 'إضافة مورد جديد';
  if (submitBtn) submitBtn.textContent = 'حفظ المورد';

  currentRowEditing = null;

 
  if (typeof toggleTaxSection === 'function') {
    toggleTaxSection();
  }

}

// إظهار/إخفاء قسم البيانات الضريبية حسب نوع العميل (تجاري / فردي)
function toggleTaxSection() {
  // متغير معرفة نوع العميل
  const isCommerical = document.querySelector("input[name=supplierType];checked")?.value === "commercial"
  // متغير قسم الضرائب 
  const taxSection = document.querySelector("taxSection");
  // متغير الرقم الرضيبي
  const vatInput = document.querySelector("")
}
