// نصوص الترجمة الخاصة بالصفحة الرئيسية
const mainTranslations = {
    ar: {
        heroTitle: "مرحباً بك في متجرنا  ",
        heroSub: "اكتشف أفضل المنتجات الموزعة حسب التصنيفات بدعم كامل للمخزون أوفلاين",
        allBtn: "الكل 🌐",
        stockIn: "متاح بالمخزن",
        stockLow: "مخزون محدود جداً!",
        stockOut: "نفد من المخزن ❌",
        addToCartBtn: "🛒 إضافة للسلة",
        addedToCart: "تم إضافة المنتج للسلة! 🛒",
        addedToWishlist: "تم إضافة المنتج للمفضلة! ❤️",
        alreadyInWishlist: "المنتج موجود بالفعل في المفضلة! ✨",
        outOfStockAlert: "عذراً، هذا المنتج غير متوفر في المخزن حالياً!"
    },
    en: {
        heroTitle: "Welcome to Our Smart ",
        heroSub: "Discover best products grouped by category with full offline stock support",
        allBtn: "All 🌐",
        stockIn: "In Stock",
        stockLow: "Low Stock!",
        stockOut: "Out of Stock ❌",
        addToCartBtn: "🛒 Add to Cart",
        addedToCart: "Product added to cart! 🛒",
        addedToWishlist: "Product added to wishlist! ❤️",
        alreadyInWishlist: "Product is already in wishlist! ✨",
        outOfStockAlert: "Sorry, this product is currently out of stock!"
    }
};

// متغيرات التحكم بالصفحات والفلترة النشطة
let currentSelectedCategory = 'all';
let currentPage = 1;
const productsPerPage = 3; // عدد المنتجات الأقصى في الصفحة الواحدة لتفعيل الـ Pagination

function initPage() {
    updateMainTexts();
    buildCategoriesFilterButtons();
    renderStoreProducts();
    setupMainPageListeners();
}

// تحديث النصوص والترجمات في الواجهة
function updateMainTexts() {
    const lang = localStorage.getItem('lang') || 'ar';
    const t = mainTranslations[lang];
    if (document.getElementById('heroTitle')) document.getElementById('heroTitle').textContent = t.heroTitle;
    if (document.getElementById('heroSub')) document.getElementById('heroSub').textContent = t.heroSub;
}

// بناء أزرار تصنيفات المنتجات ديناميكياً
function buildCategoriesFilterButtons() {
    const filterContainer = document.getElementById('categoriesFilter');
    if (!filterContainer) return;

    const lang = localStorage.getItem('lang') || 'ar';
    const products = JSON.parse(localStorage.getItem('custom_products')) || [];
    const t = mainTranslations[lang];

    // استخراج التصنيفات الفريدة الموجودة في المنتجات حالياً
    const categories = new Set();
    products.forEach(p => {
        const cat = lang === 'ar' ? p.category_ar : p.category_en;
        if(cat) categories.add(cat);
    });

    let buttonsHTML = `<button class="category-btn ${currentSelectedCategory === 'all' ? 'active' : ''}" data-category="all">${t.allBtn}</button>`;
    
    categories.forEach(cat => {
        buttonsHTML += `<button class="category-btn ${currentSelectedCategory === cat ? 'active' : ''}" data-category="${cat}">📂 ${cat}</button>`;
    });

    filterContainer.innerHTML = buttonsHTML;
}

// محرك العرض الرئيسي المدمج بالفلاتر، البحث الحي (Live Search)، والـ Pagination
function renderStoreProducts() {
    const wrapper = document.getElementById('sectionsWrapper');
    if (!wrapper) return;

    const lang = localStorage.getItem('lang') || 'ar';
    let products = JSON.parse(localStorage.getItem('custom_products')) || [];
    const t = mainTranslations[lang];

    // لقط قيم الفلاتر والبحث اللحظي أثناء الكتابة
    const searchQuery = (document.getElementById('searchInput')?.value || '').toLowerCase().trim();
    const sortValue = document.getElementById('sortSelect')?.value;
    const priceLimit = document.getElementById('priceFilter')?.value;

    // 1. تصفية المنتجات حسب الزر النشط (Category Filter)
    if (currentSelectedCategory !== 'all') {
        products = products.filter(p => (lang === 'ar' ? p.category_ar : p.category_en) === currentSelectedCategory);
    }

    // 2. [الـ Live Search المطور]: البحث بالاسم أو بالتصنيف
    if (searchQuery !== '') {
        products = products.filter(p => {
            const titleAr = (p.title_ar || '').toLowerCase();
            const titleEn = (p.title_en || '').toLowerCase();
            const catAr = (p.category_ar || '').toLowerCase();
            const catEn = (p.category_en || '').toLowerCase();
            return titleAr.includes(searchQuery) || titleEn.includes(searchQuery) || catAr.includes(searchQuery) || catEn.includes(searchQuery);
        });
    }

    // 3. التصفية بناءً على سقف السعر المحدد
    if (priceLimit) {
        products = products.filter(p => p.price <= parseInt(priceLimit));
    }

    // 4. فرز وترتيب المنتجات (السعر / الأحدث عبر استخدام الـ timestamp الخاص بالـ id كبديل لتاريخ الإنشاء)
    if (sortValue === 'low') {
        products.sort((a, b) => a.price - b.price);
    } else if (sortValue === 'high') {
        products.sort((a, b) => b.price - a.price);
    } else if (sortValue === 'latest') {
        products.sort((a, b) => b.id - a.id); // جلب الأحدث المضاف حديثاً أولاً
    }

    // 5. تطبيق الـ Pagination على مصفوفة المنتجات بعد تصفيتها بشكل كامل
    const totalProducts = products.length;
    const totalPages = Math.ceil(totalProducts / productsPerPage);
    const startIndex = (currentPage - 1) * productsPerPage;
    const paginatedProducts = products.slice(startIndex, startIndex + productsPerPage);

    if (paginatedProducts.length === 0) {
        wrapper.innerHTML = `<div style="text-align:center; color:var(--text-muted); padding:40px 0; font-size:1.1rem;"><i class="fas fa-box-open" style="font-size:2.5rem; margin-bottom:10px;"></i><br>${lang === 'ar' ? 'لم نجد أي منتجات تطابق بحثك الحالي!' : 'No matching products found!'}</div>`;
        renderPaginationControls(0);
        return;
    }

    // تجميع وعرض البيانات المصفاة والمقسمة لصفحات
    const grouped = {};
    paginatedProducts.forEach(p => {
        const cat = lang === 'ar' ? p.category_ar : p.category_en;
        if (!grouped[cat]) grouped[cat] = [];
        grouped[cat].push(p);
    });

    wrapper.innerHTML = '';
    for (const categoryName in grouped) {
        let cardsHTML = '';
        grouped[categoryName].forEach(p => {
            const title = lang === 'ar' ? p.title_ar : p.title_en;
            const desc = lang === 'ar' ? p.desc_ar : p.desc_en;

            let stockClass = p.stock === 0 ? 'stock-out' : (p.stock <= 3 ? 'stock-low' : 'stock-in');
            let stockText = p.stock === 0 ? t.stockOut : `${p.stock <= 3 ? t.stockLow : t.stockIn} (${p.stock})`;

            const actionBtnHTML = p.stock === 0 
                ? `<button class="btn" style="background:#cbd5e1; color:#64748b; cursor:not-allowed; flex:1;" disabled><i class="fas fa-times-circle"></i> ${t.stockOut}</button>`
                : `<button class="btn btn-success btn-add-cart" data-id="${p.id}" style="flex:1;"><i class="fas fa-shopping-cart"></i> ${t.addToCartBtn}</button>`;

            cardsHTML += `
                <div class="product-card">
                    <a href="product.html?id=${p.id}" class="product-link">
                        <img src="${p.image}" alt="${title}">
                        <div>
                            <span class="stock-badge ${stockClass}">${stockText}</span>
                            <h3 style="font-size:1.15rem; font-weight:700; margin-bottom:8px;">${title}</h3>
                            <p style="font-size:0.85rem; color:var(--text-muted); display:-webkit-box; -webkit-line-clamp:2; -webkit-box-orient:vertical; overflow:hidden;">${desc}</p>
                        </div>
                    </a>
                    <div>
                        <div class="product-price"> ج. م ${p.price}</div>
                        <div class="card-footer-buttons">
                            ${actionBtnHTML}
                            <button class="btn btn-add-wishlist" data-id="${p.id}" style="background:var(--border-color); color:var(--danger-color); font-size:1.1rem; padding:10px 14px;">❤️</button>
                        </div>
                    </div>
                </div>
            `;
        });

        wrapper.innerHTML += `
            <section style="margin-bottom: 40px;">
                <h2 class="category-title"><i class="fas fa-folder-open"></i> ${categoryName}</h2>
                <div class="products-grid">${cardsHTML}</div>
            </section>
        `;
    }

    renderPaginationControls(totalPages);
}

// بناء عناصر وأزرار لوحة الترقيم (Pagination Controls) أسفل المنتجات
function renderPaginationControls(totalPages) {
    let container = document.getElementById('paginationControls');
    if (!container) {
        container = document.createElement('div');
        container.id = 'paginationControls';
        container.style.cssText = "display:flex; justify-content:center; gap:8px; margin:40px 0; direction:ltr;";
        document.getElementById('sectionsWrapper').after(container);
    }

    container.innerHTML = '';
    if (totalPages <= 1) return;

    for (let i = 1; i <= totalPages; i++) {
        const btn = document.createElement('button');
        btn.innerText = i;
        btn.className = `btn ${currentPage === i ? 'btn-primary' : ''}`;
        btn.style.cssText = `padding: 6px 14px; min-width:38px; height:38px; border-radius:50%; font-weight:700; background-color: ${currentPage === i ? 'var(--primary-color)' : 'var(--card-bg)'}; color: ${currentPage === i ? '#fff' : 'var(--text-color)'}; border: 1px solid var(--border-color);`;
        
        btn.addEventListener('click', () => {
            currentPage = i;
            renderStoreProducts();
            window.scrollTo({ top: document.getElementById('categoriesFilter').offsetTop - 90, behavior: 'smooth' });
        });
        container.appendChild(btn);
    }
}

// التقاط وربط جميع مستمعات الأحداث على الصفحة وعناصرها (EventListeners)
function setupMainPageListeners() {
    // 1. التقاط حدث البحث والفلترة والفرز التلقائي اللحظي أثناء الكتابة والتعديل
    document.getElementById('searchInput')?.addEventListener('input', () => {
        currentPage = 1; // تصفير الصفحة عند البحث
        renderStoreProducts();
    });
    document.getElementById('sortSelect')?.addEventListener('change', () => {
        currentPage = 1;
        renderStoreProducts();
    });
    document.getElementById('priceFilter')?.addEventListener('change', () => {
        currentPage = 1;
        renderStoreProducts();
    });

    // 2. التقاط كليك أزرار الفئات (Categories) وحقن الكلاس النشط
    document.getElementById('categoriesFilter')?.addEventListener('click', (e) => {
        const targetBtn = e.target.closest('.category-btn');
        if (!targetBtn) return;
        
        currentSelectedCategory = targetBtn.getAttribute('data-category');
        currentPage = 1; // إعادة تهيئة الترقيم
        
        document.querySelectorAll('.category-btn').forEach(btn => btn.classList.remove('active'));
        targetBtn.classList.add('active');
        
        renderStoreProducts();
    });

    // 3. التقاط أحداث أزرار إضافة منتج للسلة أو للمفضلة كلياً بدون onclick مدمج
    document.getElementById('sectionsWrapper')?.addEventListener('click', (e) => {
        const cartBtn = e.target.closest('.btn-add-cart');
        const wishBtn = e.target.closest('.btn-add-wishlist');
        const lang = localStorage.getItem('lang') || 'ar';

        if (cartBtn) {
            const id = parseInt(cartBtn.getAttribute('data-id'));
            handleAddToCart(id, lang);
        }

        if (wishBtn) {
            const id = parseInt(wishBtn.getAttribute('data-id'));
            handleAddToWishlist(id, lang);
        }
    });
}

// تنفيذ لوجيك الإضافة إلى السلة
function handleAddToCart(id, lang) {
    if (typeof requireLogin === 'function' && !requireLogin()) return; // لازم تسجيل دخول الأول

    let cart = JSON.parse(localStorage.getItem('cart_items')) || [];
    const products = JSON.parse(localStorage.getItem('custom_products')) || [];
    const product = products.find(p => p.id === id);

    if (!product) return;
    
    const existing = cart.find(item => item.id === id);
    if (existing) {
        if (existing.quantity >= product.stock) {
            showToast(mainTranslations[lang].outOfStockAlert, 'danger');
            return;
        }
        existing.quantity += 1;
    } else {
        cart.push({
            id: product.id,
            title_ar: product.title_ar,
            title_en: product.title_en,
            price: product.price,
            image: product.image,
            quantity: 1
        });
    }
    
    localStorage.setItem('cart_items', JSON.stringify(cart));
    if (typeof renderNavbarAndFooter === 'function') renderNavbarAndFooter();
    showToast(mainTranslations[lang].addedToCart, 'success');
}

// تنفيذ لوجيك الإضافة للمفضلة
function handleAddToWishlist(id, lang) {
    if (typeof requireLogin === 'function' && !requireLogin()) return; // لازم تسجيل دخول الأول

    let wishlist = JSON.parse(localStorage.getItem('wishlist_items')) || [];
    const products = JSON.parse(localStorage.getItem('custom_products')) || [];
    const product = products.find(p => p.id === id);

    if (!product) return;

    if (wishlist.some(item => item.id === id)) {
        showToast(mainTranslations[lang].alreadyInWishlist, 'warning');
    } else {
        wishlist.push({
            id: product.id,
            title_ar: product.title_ar,
            title_en: product.title_en,
            price: product.price,
            image: product.image
        });
        localStorage.setItem('wishlist_items', JSON.stringify(wishlist));
        if (typeof renderNavbarAndFooter === 'function') renderNavbarAndFooter();
        showToast(mainTranslations[lang].addedToWishlist, 'success');
    }
}