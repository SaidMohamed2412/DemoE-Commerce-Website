// بيانات الأدمن الثابتة للنظام الافتراضي أوفلاين
const ADMIN_EMAIL = "admin@store.com";
const ADMIN_PASSWORD = "admin1234";

// متغير داخلي لمتابعة حالة الشاشة الحالية
let currentAuthMode = 'login';

const authTranslations = {
    ar: {
        loginTab: "تسجيل الدخول",
        registerTab: "إنشاء حساب جديد",
        loginTitle: "مرحباً بك مجدداً",
        registerTitle: "إنشاء حساب جديد",
        loginBtn: "دخول 🔐",
        registerBtn: "تسجيل حساب جديد ✨",
        toRegisterMsg: "ليس لديك حساب؟ <span onclick=\"switchAuthMode('register')\">أنشئ حساباً الآن</span>",
        toLoginMsg: "لديك حساب بالفعل؟ <span onclick=\"switchAuthMode('login')\">سجل دخولك هنا</span>",
        successLoginAdmin: "أهلاً بك يا سيادة الأدمن! تم التحقق بنجاح. جاري توجيهك للوحة التحكم...",
        successLoginUser: "مرحباً بك مجدداً! تم تسجيل دخولك بنجاح.",
        successRegister: "تم إنشاء حسابك بنجاح! يمكنك الآن تسجيل الدخول بكامل الصلاحيات.",
        errorAuth: "خطأ! البريد الإلكتروني أو كلمة المرور غير صحيحة، يرجى المحاولة مرة أخرى.",
        errorExists: "خطأ: هذا البريد الإلكتروني مسجل بالفعل في النظام مسبقاً!",
        errorEmptyName: "برجاء كتابة الاسم الكامل أولاً لإنشاء الحساب!"
    },
    en: {
        loginTab: "Login",
        registerTab: "Register",
        loginTitle: "Welcome Back",
        registerTitle: "Create New Account",
        loginBtn: "Login 🔐",
        registerBtn: "Register Account ✨",
        toRegisterMsg: "Don't have an account? <span onclick=\"switchAuthMode('register')\">Create one now</span>",
        toLoginMsg: "Already have an account? <span onclick=\"switchAuthMode('login')\">Login here</span>",
        successLoginAdmin: "Welcome back Admin! Redirecting to Dashboard...",
        successLoginUser: "Welcome back! Logged in successfully.",
        successRegister: "Account created successfully! You can login now.",
        errorAuth: "Error! Incorrect email or password, please try again.",
        errorExists: "Error: This email is already registered in our system!",
        errorEmptyName: "Please write your full name to register!"
    }
};

// دالة التهيأة التلقائية المستدعاة من app.js
function initPage() {
    applyAuthTranslations();
    
    // ربط حدث تقديم الفورم
    const form = document.getElementById('authForm');
    if (form) {
        form.addEventListener('submit', handleAuthSubmit);
    }
}

// دالة التبديل السلس بين شاشة الدخول والتسجيل
window.switchAuthMode = function(mode) {
    currentAuthMode = mode;
    const nameGroup = document.getElementById('nameGroup');
    const authTitle = document.getElementById('authTitle');
    const submitAuthBtn = document.getElementById('submitAuthBtn');
    const toggleMsg = document.getElementById('toggleMsg');
    const tabLogin = document.getElementById('tabLogin');
    const tabRegister = document.getElementById('tabRegister');
    
    const lang = localStorage.getItem('lang') || 'ar';
    const t = authTranslations[lang];

    if (mode === 'register') {
        nameGroup.style.display = 'flex';
        authTitle.textContent = t.registerTitle;
        submitAuthBtn.textContent = t.registerBtn;
        toggleMsg.innerHTML = t.toLoginMsg;
        tabRegister.classList.add('active');
        tabLogin.classList.remove('active');
        document.getElementById('authName').required = true;
    } else {
        nameGroup.style.display = 'none';
        authTitle.textContent = t.loginTitle;
        submitAuthBtn.textContent = t.loginBtn;
        toggleMsg.innerHTML = t.toRegisterMsg;
        tabLogin.classList.add('active');
        tabRegister.classList.remove('active');
        document.getElementById('authName').required = false;
    }
}

// تطبيق تراجم العناوين الثابتة في الصفحة
function applyAuthTranslations() {
    const lang = localStorage.getItem('lang') || 'ar';
    const t = authTranslations[lang];
    
    document.getElementById('tabLogin').textContent = t.loginTab;
    document.getElementById('tabRegister').textContent = t.registerTab;
    switchAuthMode(currentAuthMode);
}

// معالجة تشغيل الدخول والتسجيل
function handleAuthSubmit(e) {
    e.preventDefault();
    
    const lang = localStorage.getItem('lang') || 'ar';
    const t = authTranslations[lang];

    const name = document.getElementById('authName').value.trim();
    const email = document.getElementById('authEmail').value.trim().toLowerCase();
    const password = document.getElementById('authPassword').value;

    let users = JSON.parse(localStorage.getItem('store_users')) || [];

    if (currentAuthMode === 'register') {
        // حالة إنشاء حساب جديد
        if (!name) {
            showToast(t.errorEmptyName, 'danger');
            return;
        }
        if (users.some(u => u.email === email) || email === ADMIN_EMAIL) {
            showToast(t.errorExists, 'danger');
            return;
        }

        users.push({ name, email, password });
        localStorage.setItem('store_users', JSON.stringify(users));
        showToast(t.successRegister, 'success');
        
        // تحويل المستخدم تلقائياً لواجهة الدخول بعد ثانية من التسجيل
        setTimeout(() => { switchAuthMode('login'); }, 1200);

    } else {
        // حالة تسجيل الدخول

        // 1. فحص بيانات حساب الأدمن الثابتة أولاً
        if (email === ADMIN_EMAIL && password === ADMIN_PASSWORD) {
            const adminSession = { name: "المدير العام", email: email, role: "admin" };
            localStorage.setItem('current_session', JSON.stringify(adminSession));
            showToast(t.successLoginAdmin, 'success');
            setTimeout(() => { window.location.href = "dashboard.html"; }, 1000);
            return;
        }

        // 2. فحص الحسابات المسجلة بالمخزن المحلي
        const foundUser = users.find(u => u.email === email && u.password === password);
        if (foundUser) {
            const userSession = { name: foundUser.name, email: foundUser.email, role: "user" };
            localStorage.setItem('current_session', JSON.stringify(userSession));
            showToast(t.successLoginUser, 'success');
            setTimeout(() => { window.location.href = "index.html"; }, 1000);
        } else {
            showToast(t.errorAuth, 'danger');
        }
    }
}

// دالة حماية أمنية خارجية لحظر المتطفلين (سيتم استدعاؤها في صفحات الإدارة الحساسة)
window.secureAdminArea = function() {
    const session = JSON.parse(localStorage.getItem('current_session'));
    if (!session || session.role !== 'admin') {
        alert(localStorage.getItem('lang') === 'en' ? "Access Denied: Admin only!" : "🚨 خطأ أمني: هذه الصفحة مخصصة للمدير (الأدمن) فقط!");
        window.location.href = "login.html";
    }
}