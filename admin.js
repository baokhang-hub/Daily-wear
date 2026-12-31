const ADMIN_CURRENT_USER_KEY = "dailywear_current_user";
const PRODUCT_OVERRIDES_KEY = "dailywear_product_overrides";
const NEW_PRODUCTS_KEY = "dailywear_new_products";
const DELETED_PRODUCTS_KEY = "dailywear_deleted_products";
const adminUser = JSON.parse(localStorage.getItem(ADMIN_CURRENT_USER_KEY) || "null");
const productList = document.getElementById("admin-product-list");
const searchProducts = document.getElementById("admin-search");
const categoryFilter = document.getElementById("admin-category-filter");
const sortProducts = document.getElementById("admin-sort");
const paginationPages = document.getElementById("admin-pagination-pages");
const previousPage = document.getElementById("admin-prev-page");
const nextPage = document.getElementById("admin-next-page");
const editModal = bootstrap.Modal.getOrCreateInstance(document.getElementById("edit-product-modal"));
const orderDetailModal = bootstrap.Modal.getOrCreateInstance(document.getElementById("order-detail-modal"));
const orderSearch = document.getElementById("admin-order-search");
const orderFilter = document.getElementById("admin-order-filter");
let selectedMainImage = "";
let selectedGalleryImages = [];
const adminState = { page: 1, pageSize: 8, sort: "newest" };
const MAX_IMAGE_FILE_BYTES = 8 * 1024 * 1024;
const MAX_PRODUCT_STORAGE_BYTES = 4 * 1024 * 1024;

if (!adminUser || adminUser.role !== "admin") {
    window.location.replace("index.html");
} else {
    document.getElementById("admin-user-name").textContent = adminUser.name;
    renderAdminProducts();
    renderAdminOverview();
}

function getAllOrders() {
    const orders = [];
    for (let index = 0; index < localStorage.length; index++) {
        const key = localStorage.key(index);
        if (!key?.startsWith("dailywear_orders_")) continue;
        try {
            const savedOrders = JSON.parse(localStorage.getItem(key) || "[]");
            if (Array.isArray(savedOrders)) {
                let changed = false;
                const ownerId = key.replace("dailywear_orders_", "");
                savedOrders.forEach((order, orderIndex) => {
                    if (order.status === "delivered") {
                        order.status = "completed";
                        changed = true;
                    }
                    if (!order.orderCode) {
                        order.orderCode = `ORD-${ownerId}-${orderIndex + 1}`;
                        changed = true;
                    }
                    orders.push({ ...order, ownerId, orderIndex });
                });
                if (changed) localStorage.setItem(key, JSON.stringify(savedOrders));
            }
        } catch {
            // Ignore invalid local data.
        }
    }
    return orders.sort((first, second) => new Date(second.createdAt) - new Date(first.createdAt));
}

function renderAdminOverview() {
    const orders = getAllOrders();
    const revenue = orders.filter(order => ["completed", "received"].includes(order.status)).reduce((sum, order) => sum + Number(order.total || 0), 0);
    const processingOrders = orders.filter(order => !["completed", "cancelled", "received"].includes(order.status));
    document.getElementById("admin-order-count").textContent = orders.length;
    document.getElementById("admin-pending-count").textContent = processingOrders.length;
    document.getElementById("admin-revenue").textContent = formatAdminPrice(revenue);
    document.getElementById("admin-recent-orders").innerHTML = processingOrders.length ? processingOrders.slice(0, 5).map(order => `<div class="admin-order-row admin-overview-order-row"><div><strong>${order.orderCode}</strong><span>${order.customer?.name || "Khách hàng"}</span></div><span>${formatAdminPrice(order.total || 0)}</span><span class="admin-status-badge status-${order.status || "pending"}">${adminOrderStatus(order.status)}</span></div>`).join("") : "<p>Không có đơn hàng cần xử lý.</p>";
    renderAdminOrders(orders);
}

function adminOrderStatus(status) {
    return { pending: "Chờ xác nhận", confirmed: "Đã xác nhận", shipping: "Đang giao", delivered: "Đã giao", completed: "Đã hoàn thành", received: "Đã nhận hàng", cancelled: "Đã hủy" }[status] || "Chờ xác nhận";
}

function renderAdminOrders(orders = getAllOrders()) {
    const term = orderSearch.value.trim().toLowerCase();
    const filteredOrders = orders.filter(order => {
        const matchesSearch = `${order.orderCode} ${order.customer?.name || ""}`.toLowerCase().includes(term);
        const matchesFilter = orderFilter.value === "all" || (orderFilter.value === "processing" && !["completed", "cancelled", "received"].includes(order.status)) || order.status === orderFilter.value;
        return matchesSearch && matchesFilter;
    });
    document.getElementById("admin-order-list").innerHTML = filteredOrders.length ? filteredOrders.map(order => orderRowTemplate(order)).join("") : "<p>Không tìm thấy đơn hàng.</p>";
}

function orderRowTemplate(order) {
    const status = order.status || "pending";
    const statusFlow = ["pending", "confirmed", "shipping", "delivered"];
    const currentIndex = statusFlow.indexOf(status);
    const statusControl = ["completed", "cancelled", "received"].includes(status) ? "" : `<select class="admin-status-select" aria-label="Cập nhật trạng thái đơn hàng" data-owner-id="${order.ownerId}" data-order-index="${order.orderIndex}"><option value="" selected disabled>Chọn trạng thái</option>${statusFlow.map((value, index) => `<option value="${value}" ${value === status || index <= currentIndex || index > currentIndex + 1 ? "disabled" : ""}>${value === "delivered" && index === currentIndex + 1 ? "Giao hàng thành công" : adminOrderStatus(value)}</option>`).join("")}<option value="cancelled">Hủy đơn hàng</option></select>`;
    return `<div class="admin-order-row admin-order-management-row"><strong class="admin-order-code">${order.orderCode}</strong><span class="admin-order-customer-name">${order.customer?.name || "Khách hàng"}</span><strong class="admin-order-total">${formatAdminPrice(order.total || 0)}</strong><span class="admin-status-badge status-${status}">${adminOrderStatus(status)}</span><div class="admin-order-actions">${statusControl}<button type="button" class="btn btn-outline-dark admin-order-detail-button" data-owner-id="${order.ownerId}" data-order-index="${order.orderIndex}">Chi tiết</button></div></div>`;
}

function showAdminView(viewName) {
    document.querySelectorAll(".admin-view").forEach(view => view.classList.toggle("active", view.id === `admin-${viewName}-view`));
    document.querySelectorAll("[data-admin-view]").forEach(button => button.classList.toggle("active", button.dataset.adminView === viewName));
    if (viewName === "overview" || viewName === "orders") renderAdminOverview();
}

document.querySelectorAll("[data-admin-view]").forEach(button => button.addEventListener("click", () => showAdminView(button.dataset.adminView)));

function saveAdminOrderStatus(ownerId, orderIndex, status) {
    const key = `dailywear_orders_${ownerId}`;
    const orders = (() => { try { return JSON.parse(localStorage.getItem(key) || "[]"); } catch { return []; } })();
    if (!orders[orderIndex]) return;
    orders[orderIndex].status = status === "delivered" ? "completed" : status;
    localStorage.setItem(key, JSON.stringify(orders));
    renderAdminOverview();
    window.showNotification("Đã cập nhật trạng thái đơn hàng.");
}

function showOrderDetails(ownerId, orderIndex) {
    const key = `dailywear_orders_${ownerId}`;
    const orders = (() => { try { return JSON.parse(localStorage.getItem(key) || "[]"); } catch { return []; } })();
    const order = orders[orderIndex];
    if (!order) return;
    document.getElementById("order-detail-body").innerHTML = `<div class="admin-order-detail-head"><strong>${order.orderCode || "Chưa có mã"}</strong><span>${adminOrderStatus(order.status)} · ${new Date(order.createdAt).toLocaleString("vi-VN")}</span></div><div class="admin-order-customer"><strong>Thông tin khách hàng</strong><span><b>Khách hàng:</b> ${order.customer?.name || ""}</span><span><b>Số điện thoại:</b> ${order.customer?.phone || ""}</span><span><b>Địa chỉ:</b> ${order.customer?.address || ""}</span></div><div class="admin-order-detail-products">${(order.products || []).map(item => `<div class="admin-order-product-detail"><img src="${item.image}" alt="${item.name}"><span><strong>${item.name}</strong><small>${item.color || "Đen"} · Size ${item.size || "S"} · Số lượng: ${item.quantity}</small></span><strong>${formatAdminPrice(item.price * item.quantity)}</strong></div>`).join("")}</div><div class="admin-order-detail-total"><span>Tổng tiền</span><strong>${formatAdminPrice(order.total || 0)}</strong></div>`;
    orderDetailModal.show();
}

document.getElementById("admin-order-list").addEventListener("click", event => {
    const statusButton = event.target.closest(".admin-status-button:not(:disabled)");
    if (statusButton) saveAdminOrderStatus(statusButton.dataset.ownerId, Number(statusButton.dataset.orderIndex), statusButton.dataset.status);
});

orderSearch.addEventListener("input", () => renderAdminOrders());
orderFilter.addEventListener("change", () => renderAdminOrders());

document.getElementById("admin-order-list").addEventListener("change", event => {
    const select = event.target.closest(".admin-status-select");
    if (!select || !select.value) return;
    saveAdminOrderStatus(select.dataset.ownerId, Number(select.dataset.orderIndex), select.value);
});

document.getElementById("admin-order-list").addEventListener("click", event => {
    const button = event.target.closest(".admin-order-detail-button");
    if (button) showOrderDetails(button.dataset.ownerId, Number(button.dataset.orderIndex));
});

function formatAdminPrice(price) {
    return `${Number(price).toLocaleString("vi-VN")} ₫`;
}

function formatPriceInput(value) {
    const digits = String(value ?? "").replace(/\D/g, "");
    return digits ? Number(digits).toLocaleString("vi-VN") : "";
}

function parsePriceInput(value) {
    return Number(String(value ?? "").replace(/\D/g, "")) || 0;
}

function categoryLabel(category) {
    return { áo: "Áo", quần: "Quần", "áo dài": "Áo dài", set: "Set", váy: "Váy" }[category] || category;
}

function saveOverrides(overrides) {
    localStorage.setItem(PRODUCT_OVERRIDES_KEY, JSON.stringify(overrides));
    saveProducts();
}

function getOverrides() {
    try {
        return JSON.parse(localStorage.getItem(PRODUCT_OVERRIDES_KEY) || "{}");
    } catch {
        return {};
    }
}

function getNewProducts() {
    try {
        const savedProducts = JSON.parse(localStorage.getItem(NEW_PRODUCTS_KEY) || "[]");
        return Array.isArray(savedProducts) ? savedProducts : [];
    } catch {
        return [];
    }
}

function renderAdminProducts() {
    const term = searchProducts.value.trim().toLowerCase();
    const filteredProducts = products.filter(product => {
        const matchesSearch = product.name.toLowerCase().includes(term);
        const matchesCategory = categoryFilter.value === "all" || product.category === categoryFilter.value;
        return matchesSearch && matchesCategory;
    });
    filteredProducts.sort((first, second) => {
        if (adminState.sort === "price-desc") return second.price - first.price;
        if (adminState.sort === "price-asc") return first.price - second.price;
        return second.createdAt - first.createdAt;
    });
    const totalPages = Math.max(1, Math.ceil(filteredProducts.length / adminState.pageSize));
    adminState.page = Math.min(adminState.page, totalPages);
    const start = (adminState.page - 1) * adminState.pageSize;
    const visibleProducts = filteredProducts.slice(start, start + adminState.pageSize);
    productList.innerHTML = visibleProducts.map(product => `
        <article class="admin-product-row">
            <img src="${product.image}" alt="${product.name}">
            <div class="admin-product-row-info"><strong>${product.name}</strong><span>${product.code} · ${categoryLabel(product.category)} · ${formatAdminPrice(product.price)} · Tồn kho: ${product.quantity ?? 0} · ${product.discount > 0 ? `-${product.discount}%` : "Không giảm giá"}</span></div>
            <div class="admin-product-actions"><button type="button" class="btn btn-outline-dark admin-edit-button" data-product-id="${product.id}"><i class="fa-solid fa-pen"></i> Sửa</button><button type="button" class="btn btn-outline-danger admin-delete-button" data-product-id="${product.id}"><i class="fa-solid fa-trash"></i> Xóa</button></div>
        </article>
    `).join("") || `<div class="admin-empty">Không tìm thấy sản phẩm.</div>`;

    renderPagination(totalPages);

    const productCount = document.getElementById("admin-product-count");
    if (productCount) productCount.textContent = products.length;
}

function renderPagination(totalPages) {
    previousPage.disabled = adminState.page === 1;
    nextPage.disabled = adminState.page === totalPages;
    paginationPages.innerHTML = Array.from({ length: totalPages }, (_, index) => {
        const page = index + 1;
        return `<button type="button" class="admin-page-button ${page === adminState.page ? "active" : ""}" data-admin-page="${page}">${page}</button>`;
    }).join("");
}

function renderColorOptions(colors) {
    const colorList = document.getElementById("edit-color-list");
    colorList.innerHTML = (colors.length ? colors : [{ name: "Đen", value: "#171717" }]).map(color => `
        <div class="admin-color-row">
            <input type="text" class="form-control admin-color-name" value="${color.name}" placeholder="Tên màu">
            <input type="color" class="admin-color-value" value="${color.value}">
            <span class="admin-color-preview" style="background:${color.value}"></span>
            <button type="button" class="admin-remove-color" aria-label="Xóa màu"><i class="fa-solid fa-trash"></i></button>
        </div>
    `).join("");
}

function renderImagePreviews() {
    const mainPreview = document.getElementById("edit-main-preview");
    mainPreview.innerHTML = selectedMainImage
        ? `<img src="${selectedMainImage}" alt="Ảnh chính xem trước"><button type="button" data-main-change aria-label="Thay ảnh chính"><i class="fa-solid fa-pen"></i></button>`
        : `<button type="button" class="admin-main-add" data-main-change aria-label="Thêm ảnh chính"><i class="fa-solid fa-plus"></i></button>`;
    const galleryPreview = document.getElementById("edit-gallery-preview");
    galleryPreview.innerHTML = selectedGalleryImages.slice(0, 3).map((image, index) => `
        <div class="admin-gallery-item"><img src="${image}" alt="Ảnh gallery ${index + 1}"><button type="button" data-gallery-index="${index}" aria-label="Xóa ảnh"><i class="fa-solid fa-xmark"></i></button></div>
    `).join("") + (selectedGalleryImages.length < 3 ? `<button type="button" class="admin-gallery-add" data-gallery-add aria-label="Thêm ảnh gallery"><i class="fa-solid fa-plus"></i></button>` : "");
}

function compressImageFile(file) {
    return new Promise((resolve, reject) => {
        if (file.size > MAX_IMAGE_FILE_BYTES) {
            reject(new Error("IMAGE_TOO_LARGE"));
            return;
        }

        const reader = new FileReader();
        reader.onerror = () => reject(new Error("IMAGE_READ_FAILED"));
        reader.onload = () => {
            const image = new Image();
            image.onerror = () => reject(new Error("IMAGE_READ_FAILED"));
            image.onload = () => {
                const maxDimension = 1400;
                const scale = Math.min(1, maxDimension / Math.max(image.width, image.height));
                const canvas = document.createElement("canvas");
                canvas.width = Math.max(1, Math.round(image.width * scale));
                canvas.height = Math.max(1, Math.round(image.height * scale));
                canvas.getContext("2d").drawImage(image, 0, 0, canvas.width, canvas.height);
                resolve(canvas.toDataURL("image/webp", .78));
            };
            image.src = reader.result;
        };
        reader.readAsDataURL(file);
    });
}

function notifyImageError(error) {
    const message = error?.message === "IMAGE_TOO_LARGE"
        ? "Ảnh quá lớn. Vui lòng chọn ảnh dưới 8 MB."
        : "Không thể đọc ảnh này. Vui lòng thử ảnh khác.";
    window.showNotification(message);
}

function assertProductStorageCapacity(nextProducts) {
    const size = new Blob([JSON.stringify(nextProducts)]).size;
    if (size > MAX_PRODUCT_STORAGE_BYTES) throw new Error("PRODUCT_STORAGE_FULL");
}

function notifyProductSaveError(error) {
    if (error?.message === "PRODUCT_STORAGE_FULL" || error?.name === "QuotaExceededError") {
        window.showNotification("Không thể lưu vì dữ liệu ảnh đã quá lớn. Hãy xóa bớt ảnh gallery hoặc chọn ảnh nhẹ hơn.");
        return;
    }
    window.showNotification("Không thể lưu sản phẩm. Vui lòng thử lại.");
}

function openEditProduct(productId) {
    const product = products.find(item => item.id === productId);
    if (!product) return;
    document.getElementById("edit-id").value = product.id;
    document.getElementById("edit-code").value = product.code;
    document.getElementById("edit-name").value = product.name;
    document.getElementById("edit-category").value = product.category;
    document.getElementById("edit-price").value = formatPriceInput(product.price);
    document.getElementById("edit-quantity").value = Number(product.quantity ?? 10);
    document.getElementById("edit-discount").value = product.discount || 0;
    document.getElementById("edit-has-discount").checked = product.discount > 0;
    document.getElementById("edit-discount").disabled = product.discount <= 0;
    selectedMainImage = product.image;
    selectedGalleryImages = (product.images || [product.image]).slice(0, 3);
    renderImagePreviews();
    renderColorOptions(product.colors || [{ name: "Đen", value: "#171717" }, { name: "Trắng", value: "#ffffff" }, { name: "Be", value: "#c8ad8a" }]);
    document.getElementById("edit-sizes").value = (product.sizes || ["S", "M", "L"]).join(", ");
    editModal.show();
}

function openNewProduct() {
    const nextId = Math.max(...products.map(product => product.id), 0) + 1;
    document.getElementById("edit-id").value = "";
    document.getElementById("edit-code").value = `DW-${String(nextId).padStart(3, "0")}`;
    document.getElementById("edit-name").value = "";
    document.getElementById("edit-category").value = "áo";
    document.getElementById("edit-price").value = formatPriceInput(0);
    document.getElementById("edit-quantity").value = 10;
    document.getElementById("edit-has-discount").checked = false;
    document.getElementById("edit-discount").value = 0;
    document.getElementById("edit-discount").disabled = true;
    selectedMainImage = "./logo/logo4.webp";
    selectedGalleryImages = [selectedMainImage];
    renderImagePreviews();
    renderColorOptions([{ name: "Đen", value: "#171717" }, { name: "Trắng", value: "#ffffff" }, { name: "Be", value: "#c8ad8a" }]);
    document.getElementById("edit-sizes").value = "S, M, L";
    editModal.show();
}

productList.addEventListener("click", event => {
    const button = event.target.closest("[data-product-id]");
    if (!button) return;
    const productId = Number(button.dataset.productId);
    if (button.classList.contains("admin-delete-button")) {
        if (!window.confirm("Bạn có chắc muốn xóa sản phẩm này không?")) return;
        const productIndex = products.findIndex(item => item.id === productId);
        if (productIndex >= 0) products.splice(productIndex, 1);
        const deletedIds = (() => { try { return JSON.parse(localStorage.getItem(DELETED_PRODUCTS_KEY) || "[]"); } catch { return []; } })();
        if (!deletedIds.includes(productId)) deletedIds.push(productId);
        localStorage.setItem(DELETED_PRODUCTS_KEY, JSON.stringify(deletedIds));
        const overrides = getOverrides();
        delete overrides[productId];
        saveOverrides(overrides);
        localStorage.setItem(NEW_PRODUCTS_KEY, JSON.stringify(getNewProducts().filter(product => product.id !== productId)));
        saveProducts();
        adminState.page = 1;
        renderAdminProducts();
        window.showNotification("Đã xóa sản phẩm.");
        return;
    }
    openEditProduct(productId);
});

searchProducts.addEventListener("input", () => {
    adminState.page = 1;
    renderAdminProducts();
});

categoryFilter.addEventListener("change", () => {
    adminState.page = 1;
    renderAdminProducts();
});

sortProducts.addEventListener("change", () => {
    adminState.sort = sortProducts.value;
    adminState.page = 1;
    renderAdminProducts();
});

paginationPages.addEventListener("click", event => {
    const button = event.target.closest("[data-admin-page]");
    if (!button) return;
    adminState.page = Number(button.dataset.adminPage);
    renderAdminProducts();
});

previousPage.addEventListener("click", () => {
    if (adminState.page > 1) {
        adminState.page--;
        renderAdminProducts();
    }
});

nextPage.addEventListener("click", () => {
    const totalPages = Math.ceil(products.filter(product => (categoryFilter.value === "all" || product.category === categoryFilter.value) && product.name.toLowerCase().includes(searchProducts.value.trim().toLowerCase())).length / adminState.pageSize);
    if (adminState.page < totalPages) {
        adminState.page++;
        renderAdminProducts();
    }
});

document.getElementById("add-product-button").addEventListener("click", openNewProduct);

document.getElementById("edit-has-discount").addEventListener("change", event => {
    const discount = document.getElementById("edit-discount");
    discount.disabled = !event.target.checked;
    if (!event.target.checked) discount.value = 0;
});

document.getElementById("edit-price").addEventListener("input", event => {
    const cursorAtEnd = event.target.selectionStart === event.target.value.length;
    event.target.value = formatPriceInput(event.target.value);
    if (cursorAtEnd) event.target.setSelectionRange(event.target.value.length, event.target.value.length);
});

document.getElementById("edit-image-file").addEventListener("change", async event => {
    const [file] = event.target.files;
    if (!file) return;
    try {
        selectedMainImage = await compressImageFile(file);
        renderImagePreviews();
    } catch (error) {
        event.target.value = "";
        notifyImageError(error);
    }
});

document.getElementById("edit-main-preview").addEventListener("click", () => {
    document.getElementById("edit-image-file").click();
});

document.getElementById("edit-gallery-files").addEventListener("change", async event => {
    const [file] = event.target.files;
    if (!file) return;
    if (selectedGalleryImages.length >= 3) {
        event.target.value = "";
        window.showNotification("Gallery chỉ được tối đa 3 ảnh.");
        return;
    }
    try {
        selectedGalleryImages.push(await compressImageFile(file));
        renderImagePreviews();
    } catch (error) {
        notifyImageError(error);
    } finally {
        event.target.value = "";
    }
});

document.getElementById("edit-gallery-preview").addEventListener("click", event => {
    if (event.target.closest("[data-gallery-add]")) {
        document.getElementById("edit-gallery-files").click();
        return;
    }
    const button = event.target.closest("[data-gallery-index]");
    if (!button) return;
    selectedGalleryImages.splice(Number(button.dataset.galleryIndex), 1);
    renderImagePreviews();
});

document.getElementById("add-color-option").addEventListener("click", () => {
    const rows = [...document.querySelectorAll(".admin-color-row")];
    renderColorOptions([...rows.map(row => ({
        name: row.querySelector(".admin-color-name").value,
        value: row.querySelector(".admin-color-value").value
    })), { name: "Màu mới", value: "#cccccc" }]);
});

document.getElementById("edit-color-list").addEventListener("input", event => {
    if (event.target.classList.contains("admin-color-value")) {
        event.target.parentElement.querySelector(".admin-color-preview").style.background = event.target.value;
    }
});

document.getElementById("edit-color-list").addEventListener("click", event => {
    const button = event.target.closest(".admin-remove-color");
    if (!button) return;
    button.closest(".admin-color-row").remove();
});

document.getElementById("edit-product-form").addEventListener("submit", event => {
    event.preventDefault();
    const rawId = document.getElementById("edit-id").value;
    const id = rawId ? Number(rawId) : Math.max(...products.map(product => product.id), 0) + 1;
    let product = products.find(item => item.id === id);
    if (!product && !rawId) {
        product = { id, code: `DW-${String(id).padStart(3, "0")}`, createdAt: Date.now() };
        products.push(product);
    }
    if (!product) return;

    const colors = [...document.querySelectorAll(".admin-color-row")].map(row => ({
        name: row.querySelector(".admin-color-name").value.trim(),
        value: row.querySelector(".admin-color-value").value
    })).filter(color => color.name);
    const hasDiscount = document.getElementById("edit-has-discount").checked;
    const override = {
        code: product.code,
        name: document.getElementById("edit-name").value.trim(),
        category: document.getElementById("edit-category").value,
        price: parsePriceInput(document.getElementById("edit-price").value),
        quantity: Math.max(0, Number(document.getElementById("edit-quantity").value) || 0),
        discount: hasDiscount ? Number(document.getElementById("edit-discount").value) : 0,
        image: selectedMainImage || product.image,
        images: selectedGalleryImages.length ? selectedGalleryImages : [selectedMainImage || product.image],
        colors: colors.length ? colors : [{ name: "Đen", value: "#171717" }],
        sizes: document.getElementById("edit-sizes").value.split(",").map(item => item.trim()).filter(Boolean)
    };
    try {
        assertProductStorageCapacity(products.map(item => item.id === id ? { ...item, ...override } : item));
    } catch (error) {
        if (!rawId) products.pop();
        notifyProductSaveError(error);
        return;
    }

    const productSnapshot = { ...product };
    const storageKeys = [PRODUCT_OVERRIDES_KEY, NEW_PRODUCTS_KEY, PRODUCTS_STORAGE_KEY, PRODUCTS_DATA_VERSION_KEY];
    const previousStorage = Object.fromEntries(storageKeys.map(key => [key, localStorage.getItem(key)]));

    try {
        Object.assign(product, override);
        const overrides = getOverrides();
        overrides[id] = override;
        saveOverrides(overrides);
        if (!rawId) {
            const newProducts = getNewProducts();
            newProducts.push(product);
            localStorage.setItem(NEW_PRODUCTS_KEY, JSON.stringify(newProducts));
        }
        saveProducts();
    } catch (error) {
        Object.assign(product, productSnapshot);
        storageKeys.forEach(key => {
            if (previousStorage[key] === null) localStorage.removeItem(key);
            else localStorage.setItem(key, previousStorage[key]);
        });
        if (!rawId) products.pop();
        notifyProductSaveError(error);
        return;
    }
    editModal.hide();
    renderAdminProducts();
    window.showNotification("Đã lưu thay đổi sản phẩm.");
});

document.getElementById("admin-logout").addEventListener("click", () => {
    localStorage.removeItem(ADMIN_CURRENT_USER_KEY);
    window.location.href = "index.html";
});
