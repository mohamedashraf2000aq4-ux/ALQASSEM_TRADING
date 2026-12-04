// ==========================================
// 1. فتح وإغلاق النافذة المنبثقة
// ==========================================
function openModal() {
    document.getElementById("invoiceModal").style.display = "block";
}

function closeModal() {
    document.getElementById("invoiceModal").style.display = "none";
}

// ==========================================
// 2. جلب بيانات العملاء من موديول العملاء 
// ==========================================

// جلب البيانات من  Local Storage 
const clientsData = JSON.parse(localStorage.getItem("customers")) || [];

// الإمساك بعناصر HTML
const customersSerch = document.querySelector("#customersSerch");
const customersList = document.querySelector("#customersList");
const customerDropdown = document.querySelector("#customerDropdown");
const customerVat = document.querySelector("#customerVat");
const customerAddress = document.querySelector("#customerAddress");


// قائمة اقتراحات اسماء العملاء
clientsData.forEach(client => {
    const option = document.createElement("option");
    option.value = client.name;
    customersList.appendChild(option);
});

function serch() {
    // ناخد النص الموجود في customersSerch ونضعه في متغير 
    const name = customersSerch.value.trim();
    // البحث عن العميل المطابق 
    const selectedClient = clientsData.find(client => client.name.trim() === name.trim());

    if (selectedClient) {
        const addressParts = [
            selectedClient.country,
            selectedClient.city,
            selectedClient.district,
            selectedClient.street,
            selectedClient.subStreet,
            selectedClient.building,
            selectedClient.zipCode
        ].filter(Boolean); // بيحذف أي خانة فاضية أو undefined تلقائياً

        customerDropdown.value = selectedClient.name;
        customerVat.value = selectedClient.vatNum;
        customerAddress.value = addressParts.join(" - ");
    } else {
        customerDropdown.value = "";
        customerVat.value = "";
        customerAddress.value = "";


    }
}


