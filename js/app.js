// قاموس الترجمة الموحد والمحدث بأيقونات وتعبيرات عصرية
const translations = {
    ar: {
        logoText: "First Hand",
        home: "<i class='fas fa-home'></i> الرئيسية",
        fav: "<i class='fas fa-heart'></i> المفضلة",
        cart: "<i class='fas fa-shopping-bag'></i> السلة",
        dash: "<i class='fas fa-sliders-h'></i> الإدارة",
        orders: "<i class='fas fa-box-open'></i> طلباتي",
        logout: "<i class='fas fa-sign-out-alt'></i> خروج",
        login: "<i class='fas fa-user-lock'></i> دخول",
        footerDesc: "منصتك الذكية لتجربة تسوق متكاملة وآمنة، مصممة بأحدث تقنيات الويب العالمية ومجهزة بالكامل ببيانات محلية.",
        footerLinks: "روابط سريعة",
        footerContact: "اتصل بنا",
        rights: "جميع الحقوق محفوظة © 2026 ل سعيد محمد"
    },
    en: {
        logoText: "First Hand",
        home: "<i class='fas fa-home'></i> Home",
        fav: "<i class='fas fa-heart'></i> Wishlist",
        cart: "<i class='fas fa-shopping-bag'></i> Cart",
        dash: "<i class='fas fa-sliders-h'></i> Dashboard",
        orders: "<i class='fas fa-box-open'></i> Orders",
        logout: "<i class='fas fa-sign-out-alt'></i> Logout",
        login: "<i class='fas fa-user-lock'></i> Login",
        footerDesc: "Your smart platform for a seamless and secure shopping experience, powered by local data structures.",
        footerLinks: "Quick Links",
        footerContact: "Contact Us",
        rights: "All Rights Reserved © 2026 | Dir with Said"
    }
};

// تشغيل البنية الأساسية فور تحميل الصفحة
document.addEventListener('DOMContentLoaded', () => {
    seedDemoProductsIfEmpty(); // تجهيز بيانات ملابس وهمية لأول مرة فقط
    initTheme();
    renderNavbarAndFooter();
    createToastContainer();
    setupGlobalEventListeners(); // ربط مستمعات الأحداث المركزية
    
    // تشغيل دالة التهيأة المستقلة الخاصة بالصفحة الحالية إن وجدت
    if (typeof initPage === 'function') {
        initPage();
    }
});

// 1. نظام الـ Dark Mode الحديث مع الحفظ التلقائي
function initTheme() {
    const savedTheme = localStorage.getItem('theme') || 'light';
    if (savedTheme === 'dark') {
        document.body.classList.add('dark-mode');
    } else {
        document.body.classList.remove('dark-mode');
    }
}

// 2. بناء الهيدر والـ Navbar العصري ديناميكياً
function renderNavbarAndFooter() {
    const header = document.querySelector('header');
    const footer = document.querySelector('footer');
    const lang = localStorage.getItem('lang') || 'ar';
    const t = translations[lang];

    const session = JSON.parse(localStorage.getItem('current_session')) || null;
    const cartCount = (JSON.parse(localStorage.getItem('cart_items')) || []).length;
    const favCount = (JSON.parse(localStorage.getItem('wishlist_items')) || []).length;

    if (header) {
        header.className = "modern-header";
        
        let navLinksHTML = `<li><a href="index.html" class="nav-link">${t.home}</a></li>`;
        
        if (session) {
            navLinksHTML += `<li><a href="wishlist.html" class="nav-link">${t.fav} <span class="badge badge-fav">${favCount}</span></a></li>`;
            navLinksHTML += `<li><a href="cart.html" class="nav-link">${t.cart} <span class="badge badge-cart">${cartCount}</span></a></li>`;
            navLinksHTML += `<li><a href="orders.html" class="nav-link">${t.orders}</a></li>`;
            
            if (session.role === 'admin') {
                navLinksHTML += `<li><a href="dashboard.html" class="nav-link admin-glow">${t.dash}</a></li>`;
            }
            navLinksHTML += `<li><button id="nav-logout-btn" class="btn-logout-nav">${t.logout}</button></li>`;
        } else {
            navLinksHTML += `<li><a href="login.html" class="btn-login-nav">${t.login}</a></li>`;
        }

        const isDark = document.body.classList.contains('dark-mode');

        header.innerHTML = `
            <div class="nav-container container">
                <a href="index.html" class="logo">${t.logoText}</a>
                <nav class="nav-menu" id="navMenu">
                    <ul>
                        ${navLinksHTML}
                    </ul>
                </nav>
                <div class="nav-actions">
                    <button id="theme-toggle-btn" class="action-circle-btn">
                        ${isDark ? "<i class='fas fa-sun'></i>" : "<i class='fas fa-moon'></i>"}
                    </button>
                    <button id="lang-toggle-btn" class="action-circle-btn lang-btn">
                        ${lang === 'ar' ? 'EN' : 'AR'}
                    </button>
                    <button id="menu-hamburger-btn" class="action-circle-btn menu-hamburger">
                        <i class="fas fa-bars"></i>
                    </button>
                </div>
            </div>
        `;
    }

    if (footer) {
        footer.className = "modern-footer";
        footer.innerHTML = `
            <div class="footer-grid container">
                <div class="footer-about">
                    <h3 class="footer-logo">${t.logoText}</h3>
                    <p>${t.footerDesc}</p>
                </div>
                <div class="footer-links">
                    <h4>${t.footerLinks}</h4>
                    <ul>
                        <li><a href="index.html"><i class="fas fa-chevron-left" style="font-size:0.75rem; margin-left:5px;"></i> الرئيسية</a></li>
                        <li><a href="cart.html"><i class="fas fa-chevron-left" style="font-size:0.75rem; margin-left:5px;"></i> عربة التسوق</a></li>
                    </ul>
                </div>
                <div class="footer-contact">
                    <h4>${t.footerContact}</h4>
                    <p><i class="fas fa-envelope"></i> sm2412200@gmail.com</p>
                    <p><i class="fas fa-database"></i>  Demo local: <span class="status-indicator">متصل أوفلاين</span></p>
                </div>
            </div>
            <div class="footer-bottom">
                <p>${t.rights}</p>
            </div>
        `;
    }
}

// 3. مستمعات الأحداث المركزية (تغني تماماً عن استخدام onclick في الـ HTML)
function setupGlobalEventListeners() {
    document.body.addEventListener('click', (e) => {
        // زر تبديل الثيم
        if (e.target.closest('#theme-toggle-btn')) {
            document.body.classList.toggle('dark-mode');
            const isDark = document.body.classList.contains('dark-mode');
            localStorage.setItem('theme', isDark ? 'dark' : 'light');
            const btn = document.getElementById('theme-toggle-btn');
            if(btn) btn.innerHTML = isDark ? "<i class='fas fa-sun'></i>" : "<i class='fas fa-moon'></i>";
        }
        
        // زر تبديل اللغة
        if (e.target.closest('#lang-toggle-btn')) {
            const currentLang = localStorage.getItem('lang') || 'ar';
            const nextLang = currentLang === 'ar' ? 'en' : 'ar';
            localStorage.setItem('lang', nextLang);
            document.documentElement.dir = nextLang === 'ar' ? 'rtl' : 'ltr';
            document.documentElement.lang = nextLang;
            window.location.reload();
        }

        // زر همبرغر القائمة المتجاوبة
        if (e.target.closest('#menu-hamburger-btn')) {
            const navMenu = document.getElementById('navMenu');
            if (navMenu) navMenu.classList.toggle('active');
        }

        // زر تسجيل الخروج في النافبار
        if (e.target.closest('#nav-logout-btn')) {
            localStorage.removeItem('current_session');
            showToast(localStorage.getItem('lang') === 'ar' ? "تم تسجيل الخروج بنجاح 🚪" : "Logged out successfully 🚪", "danger");
            setTimeout(() => { window.location.href = "index.html"; }, 1000);
        }
    });
}

// 4. محرك الإشعارات المتقدم (Advanced Toast System)
function createToastContainer() {
    if (!document.getElementById('toast-container')) {
        const container = document.createElement('div');
        container.id = 'toast-container';
        document.body.appendChild(container);
    }
}

// 5. تجهيز بيانات وهمية (Demo Data) لمنتجات ملابس عند أول تشغيل للموقع فقط
//    لو فيه منتجات محفوظة بالفعل (سواء من الأدمن أو من تشغيل سابق) الدالة متعملش حاجة
//    وميحصلش أي مسح أو استبدال للداتا الموجودة
function seedDemoProductsIfEmpty() {
    const existing = JSON.parse(localStorage.getItem('custom_products'));
    if (existing && existing.length > 0) return; // فيه داتا بالفعل، منلمسهاش

    const demoProducts = [
        {
            id: 1001,
            title_ar: "تيشيرت قطن أوفر سايز",
            title_en: "Oversized Cotton T-Shirt",
            price: 250,
            stock: 18,
            category_ar: "رجالي",
            category_en: "Men",
            desc_ar: "تيشيرت قطن 100% بقصة أوفر سايز مريحة، مثالي للاستخدام اليومي ومتوفر بعدة ألوان.",
            desc_en: "100% cotton oversized fit t-shirt, perfect for everyday wear, available in multiple colors.",
            image: "https://images.unsplash.com/photo-1521572163474-6864f9cf17ab?w=500&q=80",
            images: [
                "https://images.unsplash.com/photo-1521572163474-6864f9cf17ab?w=500&q=80",
                "https://images.unsplash.com/photo-1576566588028-4147f3842f27?w=500&q=80"
            ]
        },
        {
            id: 1002,
            title_ar: "جينز رجالي سليم فيت",
            title_en: "Men's Slim Fit Jeans",
            price: 480,
            stock: 12,
            category_ar: "رجالي",
            category_en: "Men",
            desc_ar: "بنطلون جينز سليم فيت بخامة عالية الجودة ومرونة ممتازة تدوم طويلاً مع الغسيل المتكرر.",
            desc_en: "High quality slim fit jeans with excellent stretch that lasts through frequent washing.",
            image: "https://images.unsplash.com/photo-1542272604-787c3835535d?w=500&q=80",
            images: ["https://images.unsplash.com/photo-1542272604-787c3835535d?w=500&q=80"]
        },
        {
            id: 1003,
            title_ar: "جاكيت شتوي رجالي",
            title_en: "Men's Winter Jacket",
            price: 850,
            stock: 6,
            category_ar: "رجالي",
            category_en: "Men",
            desc_ar: "جاكيت شتوي دافئ مقاوم للرياح بتصميم عصري يناسب الإطلالة الكاجوال والرسمية.",
            desc_en: "Warm wind-resistant winter jacket with a modern design suitable for casual and formal looks.",
            image: "https://images.unsplash.com/photo-1551028719-00167b16eac5?w=500&q=80",
            images: ["https://images.unsplash.com/photo-1551028719-00167b16eac5?w=500&q=80"]
        },
        {
            id: 1004,
            title_ar: "فستان صيفي حريمي",
            title_en: "Women's Summer Dress",
            price: 420,
            stock: 10,
            category_ar: "حريمي",
            category_en: "Women",
            desc_ar: "فستان صيفي خفيف بقماش تنفسي وألوان زاهية، مناسب للخروجات والمناسبات النهارية.",
            desc_en: "Light breathable summer dress with vibrant colors, perfect for outings and daytime events.",
            image: "https://images.unsplash.com/photo-1595777457583-95e059d581b8?w=500&q=80",
            images: ["https://images.unsplash.com/photo-1595777457583-95e059d581b8?w=500&q=80"]
        },
        {
            id: 1005,
            title_ar: "بلوزة حريمي كاجوال",
            title_en: "Women's Casual Blouse",
            price: 290,
            stock: 0,
            category_ar: "حريمي",
            category_en: "Women",
            desc_ar: "بلوزة أنيقة بقصة كاجوال تناسب العمل واليومي، خامة ناعمة وسهلة العناية.",
            desc_en: "Elegant casual-cut blouse suitable for work and everyday wear, soft and easy-care fabric.",
            image: "https://images.unsplash.com/photo-1551163943-3f6a855d1153?w=500&q=80",
            images: ["https://images.unsplash.com/photo-1551163943-3f6a855d1153?w=500&q=80"]
        },
        {
            id: 1006,
            title_ar: "كارديجان حريمي صوف",
            title_en: "Women's Wool Cardigan",
            price: 380,
            stock: 9,
            category_ar: "حريمي",
            category_en: "Women",
            desc_ar: "كارديجان صوف دافئ بتصميم بسيط وأنيق، خيار مثالي لطبقات الشتاء.",
            desc_en: "Warm wool cardigan with a simple elegant design, perfect for winter layering.",
            image: "https://images.unsplash.com/photo-1576871337622-98d48d1cf531?w=500&q=80",
            images: ["https://images.unsplash.com/photo-1576871337622-98d48d1cf531?w=500&q=80"]
        },
        {
            id: 1007,
            title_ar: "حذاء رياضي سنيكرز",
            title_en: "Sneakers",
            price: 650,
            stock: 14,
            category_ar: "أحذية",
            category_en: "Shoes",
            desc_ar: "حذاء رياضي خفيف الوزن بنعل مريح يدعم القدم طوال اليوم، مناسب للمشي والاستخدام اليومي.",
            desc_en: "Lightweight sneakers with a comfortable supportive sole, great for walking and daily use.",
            image: "https://images.unsplash.com/photo-1542291026-7eec264c27ff?w=500&q=80",
            images: ["https://images.unsplash.com/photo-1542291026-7eec264c27ff?w=500&q=80"]
        },
        {
            id: 1008,
            title_ar: "حذاء كلاسيك جلد",
            title_en: "Classic Leather Shoes",
            price: 720,
            stock: 3,
            category_ar: "أحذية",
            category_en: "Shoes",
            desc_ar: "حذاء جلد طبيعي بتصميم كلاسيك أنيق مناسب للمناسبات الرسمية والعمل.",
            desc_en: "Genuine leather classic shoes, elegant design suitable for formal occasions and work.",
            image: "https://images.unsplash.com/photo-1614252369475-531eba835eb1?w=500&q=80",
            images: ["https://images.unsplash.com/photo-1614252369475-531eba835eb1?w=500&q=80"]
        },
        {
            id: 1009,
            title_ar: "طقم ملابس أطفال",
            title_en: "Kids Clothing Set",
            price: 220,
            stock: 16,
            category_ar: "أطفال",
            category_en: "Kids",
            desc_ar: "طقم ملابس قطن مريح للأطفال بألوان مبهجة وخامة آمنة على البشرة الحساسة.",
            desc_en: "Comfortable cotton kids clothing set in cheerful colors, safe for sensitive skin.",
            image: "https://images.unsplash.com/photo-1622290291468-a28f7a7dc6a8?w=500&q=80",
            images: ["https://images.unsplash.com/photo-1622290291468-a28f7a7dc6a8?w=500&q=80"]
        },
        {
            id: 1010,
            title_ar: "حقيبة يد حريمي",
            title_en: "Women's Handbag",
            price: 540,
            stock: 7,
            category_ar: "إكسسوارات",
            category_en: "Accessories",
            desc_ar: "حقيبة يد عملية وأنيقة بخامة جلد صناعي عالي الجودة، تتسع لكل مستلزماتك اليومية.",
            desc_en: "Practical and elegant handbag in high quality faux leather, spacious for your daily essentials.",
            image: "https://images.unsplash.com/photo-1584917865442-de89df76afd3?w=500&q=80",
            images: ["https://images.unsplash.com/photo-1584917865442-de89df76afd3?w=500&q=80"]
        },
        {
            id: 1011,
            title_ar: "ساعة يد كلاسيك",
            title_en: "Classic Wrist Watch",
            price: 990,
            stock: 5,
            category_ar: "إكسسوارات",
            category_en: "Accessories",
            desc_ar: "ساعة يد بتصميم كلاسيك أنيق، حزام جلد طبيعي ومينا بسيط يناسب كل الإطلالات.",
            desc_en: "Elegant classic wrist watch with genuine leather strap and simple dial, suits every look.",
            image: "https://images.unsplash.com/photo-1524592094714-0f0654e20314?w=500&q=80",
            images: ["https://images.unsplash.com/photo-1524592094714-0f0654e20314?w=500&q=80"]
        },
        {
            id: 1012,
            title_ar: "نظارة شمس عصرية",
            title_en: "Modern Sunglasses",
            price: 310,
            stock: 0,
            category_ar: "إكسسوارات",
            category_en: "Accessories",
            desc_ar: "نظارة شمس بتصميم عصري وعدسات حامية من الأشعة فوق البنفسجية، إضافة أنيقة لإطلالتك.",
            desc_en: "Modern sunglasses with UV-protective lenses, a stylish addition to your outfit.",
            image: "https://images.unsplash.com/photo-1572635196237-14b3f281503f?w=500&q=80",
            images: ["https://images.unsplash.com/photo-1572635196237-14b3f281503f?w=500&q=80"]
        }
    ];

    localStorage.setItem('custom_products', JSON.stringify(demoProducts));
}

// 6. دالة حماية مشتركة: تتأكد إن المستخدم مسجل دخول قبل أي عملية إضافة للسلة/المفضلة
//    لو مش مسجل دخول بترجعه لصفحة تسجيل الدخول وتوقف العملية
window.requireLogin = function() {
    const session = JSON.parse(localStorage.getItem('current_session')) || null;
    if (!session) {
        const lang = localStorage.getItem('lang') || 'ar';
        showToast(
            lang === 'ar'
                ? "🔐 يجب تسجيل الدخول أولاً للقيام بهذه العملية!"
                : "🔐 You must log in first to do this!",
            "warning"
        );
        setTimeout(() => { window.location.href = "login.html"; }, 1200);
        return false;
    }
    return true;
};

window.showToast = function(message, type = 'success') {
    const container = document.getElementById('toast-container');
    if (!container) return;
    
    const toast = document.createElement('div');
    toast.className = `toast-card ${type}`;
    
    let icon = "<i class='fas fa-check-circle'></i>";
    if (type === 'danger') icon = "<i class='fas fa-exclamation-circle'></i>";
    if (type === 'warning') icon = "<i class='fas fa-exclamation-triangle'></i>";
    
    toast.innerHTML = `
        <div class="toast-icon">${icon}</div>
        <div class="toast-message">${message}</div>
    `;
    
    container.appendChild(toast);
    
    setTimeout(() => {
        toast.classList.add('fade-out');
        setTimeout(() => toast.remove(), 400);
    }, 3500);
}