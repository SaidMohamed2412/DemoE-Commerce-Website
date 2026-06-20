// جلب وعرض طلبات العميل الحالي في شاشة orders.html
function renderClientOrders() {
    const container = document.getElementById('clientOrdersContainer');
    if (!container) return;

    const orders = JSON.parse(localStorage.getItem('store_orders')) || [];
    const session = JSON.parse(localStorage.getItem('current_session'));

    // تصفية الطلبات الخاصة بالعميل المسجل دخوله فقط
    if (!session) {
        container.innerHTML = `<div style="text-align:center; padding:40px; color:var(--text-muted);">
            <h3>يرجى تسجيل الدخول أولاً لتتمكن من تتبع طلباتك! 🔐</h3>
        </div>`;
        return;
    }

    const clientOrders = orders.filter(o => o.username === session.username || o.customerPhone === session.phone);

    if (clientOrders.length === 0) {
        container.innerHTML = `<div style="text-align:center; padding:40px; color:var(--text-muted);">
            <p>لم تقم بإجراء أي طلبات حتى الآن! 🛒</p>
        </div>`;
        return;
    }

    container.innerHTML = clientOrders.map(o => {
        // تحديد لون وتنسيق حالة الطلب
        let statusColor = 'var(--text-muted)';
        if (o.status === 'مؤكد' || o.status === 'تم الشحن') statusColor = 'var(--success-color)';
        if (o.status === 'جاري التجهيز' || o.status === 'قيد المراجعة') statusColor = 'var(--secondary-color)';
        if (o.status === 'ملغي') statusColor = 'var(--danger-color)';

        return `
            <div class="order-card" style="background:var(--card-bg); border:1px solid var(--border-color); border-radius:var(--radius-lg); padding:20px; margin-bottom:20px; box-shadow:var(--shadow-sm); ${o.status === 'ملغي' ? 'opacity:0.75;' : ''}">
                <div style="display:flex; justify-content:between; align-items:center; border-bottom:1px solid var(--border-color); padding-bottom:12px; margin-bottom:12px; flex-wrap:wrap; gap:10px;">
                    <div>
                        <span style="font-weight:800; font-size:1.1rem; color:var(--primary-color);">رقم الطلب: #${o.orderId}</span>
                        <div style="font-size:0.8rem; color:var(--text-muted); margin-top:3px;">التاريخ: ${o.date}</div>
                    </div>
                    <div style="margin-right:auto; text-align:left;">
                        <span style="font-weight:700; color:${statusColor}; background:var(--bg-color); padding:5px 12px; border-radius:20px; border:1px solid var(--border-color); font-size:0.9rem;">
                            ${o.status || 'قيد المراجعة'}
                        </span>
                    </div>
                </div>

                <div style="display:flex; flex-direction:column; gap:10px;">
                    ${(o.items || []).map(item => `
                        <div style="display:flex; align-items:center; gap:12px; background:var(--bg-color); padding:10px; border-radius:var(--radius-md); border:1px solid var(--border-color);">
                            <img src="${item.image || 'https://via.placeholder.com/50'}" style="width:50px; height:50px; object-fit:contain; background:#fff; border-radius:4px; border:1px solid var(--border-color);">
                            <div style="flex:1;">
                                <h4 style="margin:0; font-size:0.95rem; font-weight:700;">${item.title_ar}</h4>
                                <div style="font-size:0.85rem; color:var(--text-muted); margin-top:2px;">الكمية: ${item.quantity} قطعة | السعر: $${item.price}</div>
                            </div>
                        </div>
                    `).join('')}
                </div>

                <div style="display:flex; justify-content:space-between; align-items:center; margin-top:15px; padding-top:12px; border-top:1px solid var(--border-color);">
                    <div>
                        <span style="color:var(--text-muted); font-size:0.9rem;">إجمالي المبلغ:</span>
                        <strong style="font-size:1.2rem; color:var(--success-color); margin-right:5px;">$${o.total}</strong>
                    </div>
                    <div>
                        ${o.status !== 'ملغي' && o.status !== 'تم الشحن' ? `
                            <button class="btn btn-danger btn-cancel-order" data-id="${o.orderId}" style="padding:6px 15px; font-size:0.85rem; font-weight:700;">
                                <i class="fas fa-times-circle"></i> إلغاء الطلب نهائياً
                            </button>
                        ` : ''}
                    </div>
                </div>
            </div>
        `;
    }).join('');

    setupCancelOrderListeners();
}

// دالة ربط أحداث أزرار الإلغاء مع إرجاع الكميات للمخزن فورا
function setupCancelOrderListeners() {
    document.querySelectorAll('.btn-cancel-order').forEach(btn => {
        btn.addEventListener('click', (e) => {
            const buttonElement = e.target.closest('.btn-cancel-order');
            const id = parseInt(buttonElement.getAttribute('data-id'));
            
            if(confirm("هل أنت متأكد من رغبتك في إلغاء هذا الطلب نهائياً؟ ⚠️ (سيتم إرجاع المنتجات للمخزن)")) {
                let orders = JSON.parse(localStorage.getItem('store_orders')) || [];
                let products = JSON.parse(localStorage.getItem('custom_products')) || [];
                const oIdx = orders.findIndex(o => o.orderId === id);
                
                if(oIdx !== -1 && orders[oIdx].status !== "ملغي") {
                    // 🔄 جرد البضاعة وإرجاعها لمخزن المنتجات في السيرفر المحلي
                    orders[oIdx].items.forEach(item => {
                        const dbProd = products.find(p => p.id === item.id);
                        if (dbProd) {
                            dbProd.stock += item.quantity; // استعادة كمية المخزن
                        }
                    });

                    // تحديث حالة الأوردر الحالي إلى ملغي
                    orders[oIdx].status = "ملغي";
                    
                    // حفظ التعديلات الجديدة في الـ LocalStorage
                    localStorage.setItem('store_orders', JSON.stringify(orders));
                    localStorage.setItem('custom_products', JSON.stringify(products));
                    
                    // إشعار نجاح العملية للمستخدم
                    if (typeof showToast === 'function') {
                        showToast("تم إلغاء طلبك بنجاح وإعادة المنتجات للمستودع! ❌🔄", "danger");
                    } else {
                        alert("تم إلغاء الطلب بنجاح وإعادة المنتجات للمستودع!");
                    }
                    
                    renderClientOrders(); // إعادة بناء وتحديث الشاشة تلقائياً
                }
            }
        });
    });
}

// تشغيل الدالة الأساسية فور تحميل الصفحة
document.addEventListener('DOMContentLoaded', () => {
    renderClientOrders();
});