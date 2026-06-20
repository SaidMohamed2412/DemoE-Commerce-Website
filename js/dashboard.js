let imagesArray = ["", "", ""];
let editImagesArray = ["", "", ""];

function initPage() {
    if (typeof secureAdminArea === 'function') secureAdminArea();
    refreshDashboardCore();
    setupDashboardListeners();
}

function refreshDashboardCore() {
    const products = JSON.parse(localStorage.getItem('custom_products')) || [];
    const orders = JSON.parse(localStorage.getItem('store_orders')) || [];

    document.getElementById('kpiTotalProducts').innerText = products.length;
    document.getElementById('kpiTotalOrders').innerText = orders.length;
    
    // احتساب المبيعات فقط من الطلبات غير الملغية
    let salesSum = orders.reduce((acc, o) => o.status !== "ملغي" ? acc + o.total : acc, 0);
    document.getElementById('kpiTotalSales').innerText = ` ج.م ${salesSum.toFixed(1)}`;

    renderAdminTable();
    renderAdminOrders();
}

function renderAdminTable() {
    const table = document.getElementById('adminProductsTable');
    if (!table) return;
    const products = JSON.parse(localStorage.getItem('custom_products')) || [];

    table.innerHTML = `
        <thead>
            <tr style="background:var(--bg-color); border-bottom:2px solid var(--border-color);">
                <th style="padding:12px;">المنتج</th>
                <th style="padding:12px;">التصنيف</th>
                <th style="padding:12px;">السعر</th>
                <th style="padding:12px;">المخزون</th>
                <th style="padding:12px;">التحكم</th>
            </tr>
        </thead>
        <tbody>
            ${products.map(p => {
                const mainImg = Array.isArray(p.images) && p.images.length > 0 ? p.images[0] : (p.image || 'https://via.placeholder.com/40');
                return `
                <tr style="border-bottom:1px solid var(--border-color);">
                    <td style="padding:12px; display:flex; align-items:center; gap:10px;">
                        <img src="${mainImg}" style="width:40px; height:40px; object-fit:contain; background:#fff; border-radius:4px; border:1px solid var(--border-color);">
                        <span style="font-weight:700;">${p.title_ar}</span>
                    </td>
                    <td style="padding:12px;">${p.category_ar}</td>
                    <td style="padding:12px; font-weight:bold; color:var(--success-color);"> ج.م ${p.price}</td>
                    <td style="padding:12px; font-weight:bold;">${p.stock} قطعة</td>
                    <td style="padding:12px;">
                        <button class="btn btn-primary" onclick="openEditModal(${p.id})" style="padding:4px 10px; font-size:0.8rem; margin-left:5px;"><i class="fas fa-edit"></i> تعديل</button>
                        <button class="btn btn-danger" onclick="deleteProduct(${p.id})" style="padding:4px 10px; font-size:0.8rem;"><i class="fas fa-trash"></i> حذف</button>
                    </td>
                </tr>`;
            }).join('')}
        </tbody>
    `;
}

window.openEditModal = function(id) {
    const products = JSON.parse(localStorage.getItem('custom_products')) || [];
    const p = products.find(prod => prod.id === id);
    if (!p) return;

    document.getElementById('editPId').value = p.id;
    document.getElementById('editPTitleAr').value = p.title_ar;
    document.getElementById('editPTitleEn').value = p.title_en;
    document.getElementById('editPPrice').value = p.price;
    document.getElementById('editPStock').value = p.stock;
    document.getElementById('editPCategoryAr').value = p.category_ar || "";
    document.getElementById('editPCategoryEn').value = p.category_en || "";
    document.getElementById('editPDescAr').value = p.desc_ar;

    const pImages = Array.isArray(p.images) ? p.images : [p.image];
    editImagesArray = ["", "", ""];

    [1, 2, 3].forEach((num, idx) => {
        const preview = document.getElementById(`editPImgPreview${num}`);
        if (preview) {
            if (pImages[idx]) {
                preview.src = pImages[idx];
                preview.style.display = "block";
                editImagesArray[idx] = pImages[idx];
            } else {
                preview.style.display = "none";
            }
        }
    });

    const modal = document.getElementById('editProductModal');
    if(modal) modal.style.display = "flex";
};

function renderAdminOrders() {
    const tbody = document.getElementById('adminOrdersTableBody');
    if (!tbody) return;
    const orders = JSON.parse(localStorage.getItem('store_orders')) || [];

    tbody.innerHTML = orders.map(o => `
        <tr style="border-bottom:1px solid var(--border-color); ${o.status === 'ملغي' ? 'background: #fdf2f2; opacity: 0.7;' : ''}">
            <td style="padding:12px;">
                <div style="font-weight:800;">#${o.orderId}</div>
                <div style="font-size:0.75rem; color:var(--text-muted); margin-top:3px;">${o.date}</div>
            </td>
            <td style="padding:12px;">
                <div style="font-weight:700; color:var(--primary-color);"><i class="fas fa-user"></i> ${o.customerName || 'عميل'}</div>
                <div style="font-size:0.85rem; font-weight:bold; margin-top:3px;"><i class="fas fa-phone"></i> ${o.customerPhone || o.phone || 'لا يوجد'}</div>
                <div style="font-size:0.8rem; color:var(--text-muted); margin-top:3px;"><i class="fas fa-map-marker-alt"></i> ${o.customerAddress || o.address || 'لا يوجد'}</div>
            </td>
            <td style="padding:12px;">
                ${(o.items || []).map(i => `<div style="font-size:0.85rem; font-weight:600;">• ${i.title_ar} (${i.quantity} ق)</div>`).join('')}
            </td>
            <td style="padding:12px; font-weight:bold; color:${o.status==='ملغي'?'var(--danger-color)':'var(--success-color)'}; font-size:1.05rem;">
                 ج.م ${o.total} ${o.status === 'ملغي' ? '(ملغي)' : ''}
            </td>
            <td style="padding:12px;">
                <select onchange="updateOrderStatus(${o.orderId}, this.value)" style="padding:5px; border-radius:4px; font-size:0.85rem; font-weight:700;">
                    <option value="قيد المراجعة" ${o.status==='قيد المراجعة'?'selected':''}>⏳ قيد المراجعة</option>
                    <option value="مؤكد" ${o.status==='مؤكد'?'selected':''}>🟢 مؤكد</option>
                    <option value="جاري التجهيز" ${o.status==='جاري التجهيز'?'selected':''}>⚙️ جاري التجهيز</option>
                    <option value="تم الشحن" ${o.status==='تم الشحن'?'selected':''}>🚚 تم الشحن</option>
                    <option value="ملغي" ${o.status==='ملغي'?'selected':''}>❌ ملغي</option>
                </select>
            </td>
        </tr>
    `).join('');
}

// دالة تحديث حالة الطلب وإرجاع المنتجات للمخزن في حال الإلغاء
window.updateOrderStatus = function(id, newStatus) {
    let orders = JSON.parse(localStorage.getItem('store_orders')) || [];
    let products = JSON.parse(localStorage.getItem('custom_products')) || [];
    const idx = orders.findIndex(o => o.orderId === id);
    
    if(idx !== -1) {
        const oldStatus = orders[idx].status;
        
        // 💡 لو غيرنا الحالة لـ "ملغي" ولم يكن ملغياً من قبل -> نرجع البضاعة للمخزن
        if (newStatus === "ملغي" && oldStatus !== "ملغي") {
            orders[idx].items.forEach(item => {
                const dbProd = products.find(p => p.id === item.id);
                if (dbProd) {
                    dbProd.stock += item.quantity; // إرجاع الكمية للمستودع
                }
            });
            showToast("تم إلغاء الطلب وإرجاع كميات المنتجات للمخزن بنجاح! 🔄", "danger");
        } 
        // 💡 لو رجعنا الطلب من ملغي إلى حالة نشطة تاني -> نخصم من المخزن
        else if (oldStatus === "ملغي" && newStatus !== "ملغي") {
            orders[idx].items.forEach(item => {
                const dbProd = products.find(p => p.id === item.id);
                if (dbProd) {
                    dbProd.stock = Math.max(0, dbProd.stock - item.quantity);
                }
            });
            showToast("تم إعادة تنشيط الطلب وتحديث جرد الكميات!", "success");
        } else {
            showToast("تم تحديث حالة شحن الطلب بنجاح!", "success");
        }

        orders[idx].status = newStatus;
        localStorage.setItem('store_orders', JSON.stringify(orders));
        localStorage.setItem('custom_products', JSON.stringify(products));
        
        refreshDashboardCore();
    }
};

window.deleteProduct = function(id) {
    if(confirm("هل أنت متأكد من حذف المنتج؟")) {
        let products = JSON.parse(localStorage.getItem('custom_products')) || [];
        products = products.filter(p => p.id !== id);
        localStorage.setItem('custom_products', JSON.stringify(products));
        refreshDashboardCore();
    }
};

function setupDashboardListeners() {
    [1, 2, 3].forEach(num => {
        document.getElementById(`pImgFile${num}`)?.addEventListener('change', function(e) {
            const file = e.target.files[0];
            if (file) {
                const reader = new FileReader();
                reader.onload = function(event) {
                    imagesArray[num - 1] = event.target.result;
                    const preview = document.getElementById(`pImgPreview${num}`);
                    if(preview) { preview.src = event.target.result; preview.style.display="block"; }
                };
                reader.readAsDataURL(file);
            }
        });
    });

    [1, 2, 3].forEach(num => {
        document.getElementById(`editPImgFile${num}`)?.addEventListener('change', function(e) {
            const file = e.target.files[0];
            if (file) {
                const reader = new FileReader();
                reader.onload = function(event) {
                    editImagesArray[num - 1] = event.target.result;
                    const preview = document.getElementById(`editPImgPreview${num}`);
                    if(preview) { preview.src = event.target.result; preview.style.display="block"; }
                };
                reader.readAsDataURL(file);
            }
        });
    });

    document.getElementById('addProductForm')?.addEventListener('submit', function(e) {
        e.preventDefault();
        let products = JSON.parse(localStorage.getItem('custom_products')) || [];
        const finalImagesList = imagesArray.filter(img => img !== "");

        const newP = {
            id: Date.now(),
            title_ar: document.getElementById('pTitleAr').value.trim(),
            title_en: document.getElementById('pTitleEn').value.trim(),
            price: parseFloat(document.getElementById('pPrice').value),
            stock: parseInt(document.getElementById('pStock').value),
            category_ar: document.getElementById('pCategoryAr').value.trim(),
            category_en: document.getElementById('pCategoryEn').value.trim(),
            desc_ar: document.getElementById('pDescAr').value.trim(),
            image: finalImagesList[0] || "",
            images: finalImagesList
        };

        products.unshift(newP);
        localStorage.setItem('custom_products', JSON.stringify(products));
        
        showToast("تم إضافة المنتج بالمصفوفة والصور المتعددة بنجاح! 🚀", "success");
        this.reset();
        imagesArray = ["", "", ""];
        [1,2,3].forEach(n => { const p = document.getElementById(`pImgPreview${n}`); if(p) p.style.display="none"; });
        refreshDashboardCore();
    });

    document.getElementById('editProductForm')?.addEventListener('submit', function(e) {
        e.preventDefault();
        const id = parseInt(document.getElementById('editPId').value);
        let products = JSON.parse(localStorage.getItem('custom_products')) || [];
        const idx = products.findIndex(p => p.id === id);

        if (idx !== -1) {
            products[idx].title_ar = document.getElementById('editPTitleAr').value.trim();
            products[idx].title_en = document.getElementById('editPTitleEn').value.trim();
            products[idx].price = parseFloat(document.getElementById('editPPrice').value);
            products[idx].stock = parseInt(document.getElementById('editPStock').value);
            products[idx].category_ar = document.getElementById('editPCategoryAr').value.trim();
            products[idx].category_en = document.getElementById('editPCategoryEn').value.trim();
            products[idx].desc_ar = document.getElementById('editPDescAr').value.trim();

            const finalEditImages = editImagesArray.filter(img => img !== "");
            products[idx].images = finalEditImages;
            products[idx].image = finalEditImages[0] || "";

            localStorage.setItem('custom_products', JSON.stringify(products));
            showToast("تم تعديل المنتج وجرد المخزن بالصور الثلاث بنجاح! ✨", "success");
            
            document.getElementById('editProductModal').style.display = "none";
            refreshDashboardCore();
        }
    });

    document.getElementById('closeModalBtn')?.addEventListener('click', () => {
        document.getElementById('editProductModal').style.display = "none";
    });
}