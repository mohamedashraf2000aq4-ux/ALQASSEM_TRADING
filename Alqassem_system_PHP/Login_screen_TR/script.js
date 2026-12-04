// قاموس الكلمات 
const translation = {
    ar: {
        dir: `rtl`,
        lang: `ar`,
        btntext: `English 🌐`,
        texts: {
            'welcome-text': 'اهلا بك في نظام القاسم',
            'login-title': 'تسجيل الدخول',
            'sub-title': 'أدخل بياناتك للمتابعة',
            'email-label': 'البريد الإلكتروني',
            'password-label': 'كلمة المرور',
            'submit-btn': 'دخول'
        }
    }
    ,
    en: {
        dir: `ltr`,
        lang: `en`,
        btntext: `Arabic 🌐`,
        texts: {
            'welcome-text': 'Welcome to the Al-Qassem System.',
            'login-title': 'Log In',
            'sub-title': 'Enter your details to continue',
            'email-label': 'Email Address',
            'password-label': 'Password',
            'submit-btn': 'Log In'
        }
    }
}

// تحديد اللغة الحالية 
let currentLang = `ar`;
const langBtn = document.querySelector(`#langBtn`);

function langchange() {
    if (currentLang === `ar`) {
        currentLang = `en`;
    } else {
        currentLang = `ar`;
    }

    const data = translation[currentLang];
    document.documentElement.dir = data.dir ;
    document.documentElement.lang = data.lang ; 

    if(langBtn) {
        langBtn.textContent = data.btntext ;
    }

    for(let id in data.texts) {
        let element = document.getElementById(id) ; 
        if (element) {
            element.textContent = data.texts[id] ; 
        }
    }
}

//========================================================
// ايقونة الباسورد 
const passwordInput = document.querySelector(`#passwordInput`) ; 
const togglePassword = document.querySelector(`#togglePassword`) ; 

function iqon() {
    //GET
    const currentType = passwordInput.getAttribute(`type`)

    //SET 
    if(currentType===`password`) {
        passwordInput.setAttribute(`type` , `text`) ;
        togglePassword.classList.remove(`fa-eye`) ; 
        togglePassword.classList.add(`fa-eye-slash`) ; 
    }
    else {
        passwordInput.setAttribute(`type` , `password`) ;
        togglePassword.classList.remove(`fa-eye-slash`) ; 
        togglePassword.classList.add(`fa-eye`) ;
    }
} 
