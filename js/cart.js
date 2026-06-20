let activeDiscountPercent = 0;
let appliedCouponCode = "";

const AVAILABLE_COUPONS = {
    "SMART20": 20,
    "EGYPT2026": 50
};

function initPage() {
    renderCartAndCheckout();
}

function renderCartAndCheckout() {
    const container = document.getElementById('cartLayoutContainer');
    if (!container) return;

    const lang = localStorage.getItem('lang') || 'ar';
    const cart = JSON.parse(localStorage.getItem('cart_items')) || [];
    const session = JSON.parse(localStorage.getItem('current_session')) || null;

    if (cart.length === 0) {
        container.innerHTML = `
            <div style="grid-column: 1 / -1; text-align:center; padding:60px 0; color:var(--text-muted);">
                <i class="fas fa-shopping-bag" style="font-size:3.5rem; margin-bottom:15px; color:var(--border-color);"></i>
                <h3>${lang === 'ar' ? 'عربة المشتريات فارغة تماماً حالياً!' : 'Your cart is completely empty!'}</h3>
            </div>
        `;
        return;
    }

    let subTotal = cart.reduce((acc, i) => acc + (i.price * i.quantity), 0);
    const discountAmount = subTotal * (activeDiscountPercent / 100);
    const finalTotal = subTotal - discountAmount;

    let itemsHtml = `
        <div class="cart-items-wrapper">
            <h3 style="font-size:1.1rem; margin-bottom:20px; font-weight:700;"><i class="fas fa-list"></i> المنتجات المختارة (${cart.length})</h3>
            ${cart.map(item => `
                <div class="cart-item-row">
                    <div style="display:flex; align-items:center; gap:15px;">
                        <img src="${item.image}" style="width:60px; height:60px; object-fit:contain; background:#fff; border-radius:6px; padding:4px; border:1px solid var(--border-color);">
                        <div>
                            <h4 style="margin:0; font-size:0.95rem; font-weight:700;">${lang === 'ar' ? item.title_ar : item.title_en}</h4>
                            <span style="color:var(--success-color); font-weight:bold; font-size:0.9rem;"> ج.م ${item.price}</span>
                        </div>
                    </div>
                    <div style="display:flex; align-items:center; gap:25px;">
                        <div class="quantity-control">
                            <button class="qty-btn" onclick="updateQty(${item.id}, -1)">-</button>
                            <span style="font-weight:bold;">${item.quantity}</span>
                            <button class="qty-btn" onclick="updateQty(${item.id}, 1)">+</button>
                        </div>
                        <button style="background:none; border:none; color:var(--danger-color); cursor:pointer; font-size:1.1rem;" onclick="updateQty(${item.id}, -${item.quantity})"><i class="fas fa-trash-alt"></i></button>
                    </div>
                </div>
            `).join('')}
        </div>
    `;

    let summaryHtml = `
        <div class="summary-card">
            <h3 style="font-size:1.1rem; font-weight:700; margin:0;"><i class="fas fa-file-invoice-dollar"></i> ملخص الحساب</h3>
            
            <div class="coupon-box">
                <input type="text" id="couponInput" class="shipping-input" style="width:100%; padding:10px; border:1px solid var(--border-color); border-radius:6px;" placeholder="${lang === 'ar' ? 'كود الخصم' : 'Promo Code'}" value="${appliedCouponCode}">
                <button class="btn btn-primary" onclick="applyCoupon()" style="padding:0 15px; font-size:0.85rem;">تطبيق</button>
            </div>

            <div style="display:flex; flex-direction:column; gap:10px; margin-top:5px;">
                <div class="price-summary-line"><span>المجموع الفرعي:</span> <span>ج.م ${subTotal.toFixed(1)}</span></div>
                ${activeDiscountPercent > 0 ? `<div class="price-summary-line" style="color:var(--danger-color);"><span>الخصم (${activeDiscountPercent}%):</span> <span>-$${discountAmount.toFixed(1)}</span></div>` : ''}
                <div class="price-summary-line" style="border-top:1px solid var(--border-color); padding-top:10px; font-size:1.2rem; color:var(--success-color);">
                    <span>الإجمالي النهائي:</span> <span>ج.م ${finalTotal.toFixed(1)}</span>
                </div>
            </div>

            <div class="shipping-form" style="border-top:1px solid var(--border-color); padding-top:15px; display:flex; flex-direction:column; gap:10px;">
                <h4 style="color:var(--primary-color); margin:0; font-size:1rem; font-weight:700;"><i class="fas fa-truck"></i> بيانات مستلم الشحنة</h4>
                <input type="text" id="shipName" style="width:100%; padding:10px; border:1px solid var(--border-color); border-radius:6px;" required placeholder="اسم المستلم بالكامل" value="${session ? session.name || '' : ''}">
                <input type="tel" id="shipPhone" style="width:100%; padding:10px; border:1px solid var(--border-color); border-radius:6px;" required placeholder="رقم الهاتف المحمول (نشط)">
                <input type="text" id="shipAddress" style="width:100%; padding:10px; border:1px solid var(--border-color); border-radius:6px;" required placeholder="عنوان التوصيل بالتفصيل (المحافظة/المدينة/الشارع)">
            </div>

            <button class="btn btn-success" onclick="handleCheckout()" style="width:100%; padding:12px; font-weight:700; font-size:1rem; margin-top:5px;">
                <i class="fas fa-check-circle"></i> تأكيد الشراء وإرسال الطلب 👍
            </button>
        </div>
    `;

    container.innerHTML = itemsHtml + summaryHtml;
}

window.updateQty = function(id, change) {
    let cart = JSON.parse(localStorage.getItem('cart_items')) || [];
    const idx = cart.findIndex(item => item.id === id);
    if (idx !== -1) {
        cart[idx].quantity += change;
        if (cart[idx].quantity <= 0) {
            cart.splice(idx, 1);
        }
    }
    localStorage.setItem('cart_items', JSON.stringify(cart));
    if (typeof renderNavbarAndFooter === 'function') renderNavbarAndFooter();
    renderCartAndCheckout();
};

window.applyCoupon = function() {
    const input = document.getElementById('couponInput')?.value.trim().toUpperCase();
    if (!input) return;
    if (AVAILABLE_COUPONS[input]) {
        activeDiscountPercent = AVAILABLE_COUPONS[input];
        appliedCouponCode = input;
        showToast(`تم تطبيق الكوبون بنجاح خصم ${activeDiscountPercent}% ✨`, 'success');
        renderCartAndCheckout();
    } else {
        showToast('هذا الكوبون غير صحيح أو منتهي الصلاحية! ❌', 'danger');
    }
};

window.handleCheckout = function() {
    const session = JSON.parse(localStorage.getItem('current_session'));
    const cart = JSON.parse(localStorage.getItem('cart_items')) || [];
    let products = JSON.parse(localStorage.getItem('custom_products')) || [];
    let orders = JSON.parse(localStorage.getItem('store_orders')) || [];

    if (!session) {
        showToast("برجاء تسجيل الدخول أولاً لإتمام عملية الشراء! 🔐", "warning");
        return;
    }
    if (cart.length === 0) {
        showToast("سلتك فارغة!", "danger");
        return;
    }

    const shipName = document.getElementById('shipName').value.trim();
    const shipPhone = document.getElementById('shipPhone').value.trim();
    const shipAddress = document.getElementById('shipAddress').value.trim();

    if (!shipName || !shipPhone || !shipAddress) {
        showToast("⚠️ برجاء إدخال الاسم، رقم التليفون، والعنوان التفصيلي للتوصيل!", "warning");
        return;
    }

    let subTotal = cart.reduce((acc, i) => acc + (i.price * i.quantity), 0);
    const discountAmount = subTotal * (activeDiscountPercent / 100);
    const finalTotal = subTotal - discountAmount;

    // الخصم الفوري من المخزن الموحد لقفل الكمية
    cart.forEach(cartItem => {
        const dbP = products.find(p => p.id === cartItem.id);
        if (dbP) dbP.stock -= cartItem.quantity;
    });

    // صياغة الطلب بمسميات موحدة ومطابقة لملف التتبع والأدمن
    const newOrder = {
        orderId: Date.now(),
        customerName: shipName,
        customerEmail: session.email,
        customerPhone: shipPhone,
        customerAddress: shipAddress,
        phone: shipPhone,       // احتياطي للملف القديم
        address: shipAddress,   // احتياطي للملف القديم
        items: cart,
        total: parseFloat(finalTotal.toFixed(1)),
        status: "قيد المراجعة",
        date: new Date().toLocaleDateString('ar-EG', { year: 'numeric', month: 'long', day: 'numeric' })
    };

    orders.push(newOrder);

    localStorage.setItem('custom_products', JSON.stringify(products));
    localStorage.setItem('store_orders', JSON.stringify(orders));
    localStorage.removeItem('cart_items');
    
    activeDiscountPercent = 0;
    appliedCouponCode = "";

    showToast("🎉 تم تسجيل طلبك بنجاح! جاري الانتقال لتتبع الطلب...", "success");
    
    setTimeout(() => {
        window.location.href = "orders.html";
    }, 1000);
};