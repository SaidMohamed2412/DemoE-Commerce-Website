let currentProductId = null;
let userSelectedRating = 5; // القيمة الافتراضية للنجوم عند إضافة مراجعة

function initPage() {
    // 1. جلب معرف المنتج من الـ URL parameters
    const params = new URLSearchParams(window.location.search);
    currentProductId = parseInt(params.get('id'));

    if (!currentProductId) {
        window.location.href = 'index.html';
        return;
    }

    renderProductDetails();
    renderReviews();
    renderSimilarProducts();
    setupProductPageListeners();
}

// دالة جلب وعرض تفاصيل المنتج الرئيسي (متجاوبة بالكامل مع الموبايل والكمبيوتر)
function renderProductDetails() {
    const wrapper = document.getElementById('productDetailsWrapper');
    if (!wrapper) return;

    // إضافة كلاس وتنسيق مرن للعنصر الأب ليتحول تلقائياً على الموبايل عبر الـ CSS
    wrapper.className = "product-details-container";
    wrapper.style.display = "flex";
    wrapper.style.gap = "30px";
    wrapper.style.alignItems = "flex-start";

    const products = JSON.parse(localStorage.getItem('custom_products')) || [];
    const product = products.find(p => p.id === currentProductId);
    const lang = localStorage.getItem('lang') || 'ar';

    if (!product) {
        wrapper.innerHTML = `<h2 style="text-align:center; padding:50px; color:var(--text-muted);">عذراً، المنتج غير موجود أو تم حذفه!</h2>`;
        return;
    }

    const title = lang === 'ar' ? product.title_ar : product.title_en;
    const desc = lang === 'ar' ? product.desc_ar : product.desc_en;
    
    // حل الأمان: التحقق من مصفوفة الصور أو الصورة الفردية للمنتجات القديمة والجديدة
    let productImages = [];
    if (Array.isArray(product.images) && product.images.length > 0) {
        productImages = product.images; 
    } else if (product.image) {
        productImages = [product.image]; 
    } else {
        productImages = ['https://via.placeholder.com/400?text=No+Image']; 
    }

    wrapper.innerHTML = `
        <div class="product-gallery" style="flex: 1; width: 100%; max-width: 50%; display:flex; flex-direction:column; gap:15px;">
            <img id="mainProductView" src="${productImages[0]}" style="width:100%; max-height:400px; object-fit:contain; background:#fff; border-radius:8px; border:1px solid var(--border-color); padding:10px; box-shadow: var(--shadow-sm);">
            
            <div style="display:flex; gap:10px; justify-content:center; flex-wrap:wrap;">
                ${productImages.map((imgUrl, index) => `
                    <img src="${imgUrl}" onclick="document.getElementById('mainProductView').src = this.src" style="width:65px; height:65px; object-fit:contain; background:#fff; border:2px solid ${index===0?'var(--primary-color)':'var(--border-color)'}; border-radius:6px; cursor:pointer; padding:3px; transition: border-color var(--transition-speed);" onmouseover="document.getElementById('mainProductView').src = this.src">
                `).join('')}
            </div>
        </div>

        <div class="product-info-box" style="flex: 1; width: 100%;">
            <h2 style="font-size:2rem; font-weight:800; color:var(--text-color); margin:0;">${title}</h2>
            
            <div style="display:flex; align-items:center; gap:15px; margin-top:10px; margin-bottom:15px;">
                <span style="font-size:1.8rem; font-weight:900; color:var(--success-color);">$${product.price}</span>
                <span class="badge" style="padding:5px 12px; border-radius:4px; font-weight:bold; font-size:0.85rem; background:var(--bg-color); border:1px solid var(--border-color); color:${product.stock > 0 ? 'var(--success-color)' : 'var(--danger-color)'};">
                    ${product.stock > 0 ? `📦 متاح بالمخزن (${product.stock} قطع)` : '❌ نفد المخزون'}
                </span>
            </div>

            <p style="color:var(--text-muted); line-height:1.7; font-size:1rem; background:var(--bg-color); padding:15px; border-radius:6px; margin:15px 0; border:1px solid var(--border-color); text-align: right;">
                ${desc}
            </p>

            <button class="btn btn-primary" onclick="executeAddToCart()" style="padding:14px; font-size:1.1rem; font-weight:700; width:100%; margin-top:10px;">
                <i class="fas fa-cart-plus"></i> إضافة إلى سلة المشتريات فوراً
            </button>
        </div>
    `;
}

// دالة الربط المباشر مع محرك السلة المشترك في المتجر
window.executeAddToCart = function() {
    if (typeof requireLogin === 'function' && !requireLogin()) return; // لازم تسجيل دخول الأول

    if (typeof handleAddToCart === 'function') {
        const lang = localStorage.getItem('lang') || 'ar';
        handleAddToCart(currentProductId, lang);
    } else {
        // لوجيك حماية احتياطي في حال عدم تحميل الدالة الرئيسية في نفس اللحظة
        let cart = JSON.parse(localStorage.getItem('cart_items')) || [];
        const products = JSON.parse(localStorage.getItem('custom_products')) || [];
        const product = products.find(p => p.id === currentProductId);

        if (!product) return;
        if (product.stock <= 0) {
            showToast("عذراً، هذا المنتج غير متوفر في المخزن حالياً! ❌", "danger");
            return;
        }

        const existing = cart.find(item => item.id === product.id);
        if (existing) {
            existing.quantity += 1;
        } else {
            cart.push({
                id: product.id,
                title_ar: product.title_ar,
                title_en: product.title_en,
                price: product.price,
                image: product.images ? product.images[0] : product.image,
                quantity: 1
            });
        }
        localStorage.setItem('cart_items', JSON.stringify(cart));
        if (typeof renderNavbarAndFooter === 'function') renderNavbarAndFooter();
        showToast("تم إضافة المنتج للسلة بنجاح! 🛒", "success");
    }
};

// دالة جلب وعرض المراجعات والتقييمات المخزنة محلياً لهذا المنتج
function renderReviews() {
    const container = document.getElementById('reviewsListContainer');
    if (!container) return;
    const reviews = JSON.parse(localStorage.getItem(`reviews_${currentProductId}`)) || [];
    
    if (reviews.length === 0) {
        container.innerHTML = `<p style="color:var(--text-muted); text-align:center; padding:20px;">لا توجد تقييمات لهذا المنتج بعد، كن أول من يضع مراجعته! ⭐</p>`;
        return;
    }
    
    container.innerHTML = reviews.map(rev => {
        let starsHtml = '';
        for (let i = 1; i <= 5; i++) {
            starsHtml += i <= rev.rating ? `<i class="fas fa-star" style="color:var(--secondary-color);"></i>` : `<i class="far fa-star" style="color:var(--border-color);"></i>`;
        }
        return `
            <div class="review-card" style="background:var(--bg-color); border:1px solid var(--border-color); padding:15px; border-radius:6px; margin-bottom:12px;">
                <div style="display:flex; justify-content:space-between; align-items:center; margin-bottom:8px;">
                    <strong><i class="fas fa-user-circle"></i> ${rev.name}</strong>
                    <span style="font-size:0.8rem; color:var(--text-muted);">${rev.date}</span>
                </div>
                <div style="margin-bottom:6px;">${starsHtml}</div>
                <p style="margin:0; font-size:0.9rem; color:var(--text-color);">${rev.comment}</p>
            </div>`;
    }).join('');
}

// عرض قائمة المنتجات المشابهة التي تنتمي لنفس التصنيف
function renderSimilarProducts() {
    const grid = document.getElementById('similarProductsGrid');
    if (!grid) return;
    const products = JSON.parse(localStorage.getItem('custom_products')) || [];
    const currentProduct = products.find(p => p.id === currentProductId);
    const lang = localStorage.getItem('lang') || 'ar';
    if (!currentProduct) return;

    const similar = products.filter(p => p.category_ar === currentProduct.category_ar && p.id !== currentProductId).slice(0, 4);
    if (similar.length === 0) {
        grid.parentElement.style.display = 'none';
        return;
    }
    grid.innerHTML = similar.map(p => {
        const title = lang === 'ar' ? p.title_ar : p.title_en;
        const mainImg = Array.isArray(p.images) && p.images.length > 0 ? p.images[0] : p.image;
        return `
            <div class="product-card" onclick="window.location.href='product.html?id=${p.id}'" style="cursor:pointer;">
                <img src="${mainImg}" alt="${title}">
                <h3 style="margin: 10px 0; font-size:1rem;">${title}</h3>
                <div class="product-price">$${p.price}</div>
            </div>`;
    }).join('');
}

// إعداد وربط كافة مستمعي الأحداث التفاعلية داخل الشاشة
function setupProductPageListeners() {
    const stars = document.querySelectorAll('#starRatingSelector i');
    stars.forEach(star => {
        star.addEventListener('click', (e) => {
            const val = parseInt(e.target.getAttribute('data-value'));
            userSelectedRating = val;
            stars.forEach(s => {
                const sVal = parseInt(s.getAttribute('data-value'));
                if (sVal <= val) {
                    s.className = 'fas fa-star'; s.style.color = 'var(--secondary-color)';
                } else {
                    s.className = 'far fa-star'; s.style.color = 'var(--border-color)';
                }
            });
        });
    });

    document.getElementById('submitReviewBtn')?.addEventListener('click', () => {
        const commentInput = document.getElementById('reviewCommentInput');
        const commentText = commentInput.value.trim();
        if (!commentText) {
            showToast("من فضلك اكتب تعليقاً قبل إرسال التقييم! ⚠️", "warning"); return;
        }
        const session = JSON.parse(localStorage.getItem('current_session')) || { name: "زائر المتجر" };
        const reviews = JSON.parse(localStorage.getItem(`reviews_${currentProductId}`)) || [];
        const newReview = {
            name: session.name || session.username || "زائر",
            rating: userSelectedRating,
            comment: commentText,
            date: new Date().toLocaleDateString('ar-EG', { year: 'numeric', month: 'short', day: 'numeric' })
        };
        reviews.unshift(newReview);
        localStorage.setItem(`reviews_${currentProductId}`, JSON.stringify(reviews));
        commentInput.value = '';
        showToast("تم إضافة مراجعتك بنجاح! ⭐", "success");
        renderReviews();
    });
}