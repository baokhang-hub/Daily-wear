const ADMIN_CURRENT_USER_KEY = "dailywear_current_user";
const PRODUCT_OVERRIDES_KEY = "dailywear_product_overrides";
const adminUser = JSON.parse(localStorage.getItem(ADMIN_CURRENT_USER_KEY) || "null");
const productList = document.getElementById("admin-product-list");
const searchProducts = document.getElementById("admin-search");
const editModal = bootstrap.Modal.getOrCreateInstance(document.getElementById("edit-product-modal"));

if (!adminUser || adminUser.role !== "admin") {
    window.location.replace("index.html");
} else {
    document.getElementById("admin-user-name").textContent = adminUser.name;
    renderAdminProducts();
}

function formatAdminPrice(price) {
    return `${Number(price).toLocaleString("vi-VN")} ₫`;
}

function categoryLabel(category) {
    return { áo: "Áo", quần: "Quần", set: "Set" }[category] || category;
}

function saveOverrides(overrides) {
    localStorage.setItem(PRODUCT_OVERRIDES_KEY, JSON.stringify(overrides));
}

function getOverrides() {
    try {
        return JSON.parse(localStorage.getItem(PRODUCT_OVERRIDES_KEY) || "{}");
    } catch {
        return {};
    }
}

function renderAdminProducts() {
    const term = searchProducts.value.trim().toLowerCase();
    const visibleProducts = products.filter(product => product.name.toLowerCase().includes(term));
    productList.innerHTML = visibleProducts.map(product => `
        <article class="admin-product-row">
            <img src="${product.image}" alt="${product.name}">
            <div class="admin-product-row-info"><strong>${product.name}</strong><span>${categoryLabel(product.category)} · ${formatAdminPrice(product.price)} · -${product.discount}%</span></div>
            <button type="button" class="btn btn-outline-dark admin-edit-button" data-product-id="${product.id}"><i class="fa-solid fa-pen"></i> Sửa</button>
        </article>
    `).join("") || `<div class="admin-empty">Không tìm thấy sản phẩm.</div>`;

    document.getElementById("admin-product-count").textContent = products.length;
    document.getElementById("admin-discount-count").textContent = products.filter(product => product.discount > 0).length;
    document.getElementById("admin-category-count").textContent = new Set(products.map(product => product.category)).size;
}

function colorsToText(colors) {
    return (colors || []).map(color => `${color.name}|${color.value}`).join(", ");
}

function openEditProduct(productId) {
    const product = products.find(item => item.id === productId);
    if (!product) return;
    document.getElementById("edit-id").value = product.id;
    document.getElementById("edit-name").value = product.name;
    document.getElementById("edit-category").value = product.category;
    document.getElementById("edit-price").value = product.price;
    document.getElementById("edit-discount").value = product.discount;
    document.getElementById("edit-image").value = product.image;
    document.getElementById("edit-images").value = (product.images || [product.image, product.image, product.image]).join("\n");
    document.getElementById("edit-colors").value = colorsToText(product.colors || [{ name: "Đen", value: "#171717" }, { name: "Trắng", value: "#ffffff" }, { name: "Be", value: "#c8ad8a" }]);
    document.getElementById("edit-sizes").value = (product.sizes || ["S", "M", "L"]).join(", ");
    editModal.show();
}

productList.addEventListener("click", event => {
    const button = event.target.closest("[data-product-id]");
    if (button) openEditProduct(Number(button.dataset.productId));
});

searchProducts.addEventListener("input", renderAdminProducts);

document.getElementById("edit-product-form").addEventListener("submit", event => {
    event.preventDefault();
    const id = Number(document.getElementById("edit-id").value);
    const product = products.find(item => item.id === id);
    if (!product) return;

    const colors = document.getElementById("edit-colors").value.split(",").map(item => {
        const [name, value] = item.trim().split("|");
        return name && value ? { name: name.trim(), value: value.trim() } : null;
    }).filter(Boolean);
    const images = document.getElementById("edit-images").value.split("\n").map(item => item.trim()).filter(Boolean);
    const override = {
        name: document.getElementById("edit-name").value.trim(),
        category: document.getElementById("edit-category").value,
        price: Number(document.getElementById("edit-price").value),
        discount: Number(document.getElementById("edit-discount").value),
        image: document.getElementById("edit-image").value.trim(),
        images: images.length ? images : [product.image, product.image, product.image],
        colors: colors.length ? colors : undefined,
        sizes: document.getElementById("edit-sizes").value.split(",").map(item => item.trim()).filter(Boolean)
    };
    Object.assign(product, override);
    const overrides = getOverrides();
    overrides[id] = override;
    saveOverrides(overrides);
    editModal.hide();
    renderAdminProducts();
    window.showNotification("Đã lưu thay đổi sản phẩm.");
});

document.getElementById("admin-logout").addEventListener("click", () => {
    localStorage.removeItem(ADMIN_CURRENT_USER_KEY);
    window.location.href = "index.html";
});
