const PRODUCTS_STORAGE_KEY = "dailywear_products";
const PRODUCTS_DATA_VERSION_KEY = "dailywear_products_data_version";
const PRODUCTS_DATA_VERSION = "ten-base-products-v15";

function readProductStorage() {
    try {
        const savedProducts = JSON.parse(localStorage.getItem(PRODUCTS_STORAGE_KEY) || "null");
        return Array.isArray(savedProducts) ? savedProducts : null;
    } catch {
        return null;
    }
}

function normalizeProduct(product) {
    product.code = product.code || `DW-${String(product.id).padStart(3, "0")}`;
    product.discount = Number(product.discount || 0);
    product.quantity = Number.isFinite(Number(product.quantity)) ? Math.max(0, Number(product.quantity)) : 10;
    product.createdAt = product.createdAt || Date.now();
    return product;
}

let storedProducts = readProductStorage();
const storedVersion = localStorage.getItem(PRODUCTS_DATA_VERSION_KEY);

// Khi chuyển sang catalog sản phẩm nền mới, giữ lại các sản phẩm Admin đã thêm
// (ID lớn hơn 12), còn catalog cũ sẽ được thay bằng catalog sản phẩm nền mới.
if (typeof initialProducts !== "undefined" && storedVersion !== PRODUCTS_DATA_VERSION) {
    const customProducts = Array.isArray(storedProducts)
        ? storedProducts.filter(product => Number(product.id) > 12)
        : [];
    storedProducts = initialProducts.map(product => ({ ...product }));
    storedProducts.push(...customProducts);
    localStorage.setItem(PRODUCTS_DATA_VERSION_KEY, PRODUCTS_DATA_VERSION);
    localStorage.setItem(PRODUCTS_STORAGE_KEY, JSON.stringify(storedProducts));
}

const products = storedProducts || (typeof initialProducts !== "undefined"
    ? initialProducts.map(product => ({ ...product }))
    : []);

if (!storedProducts) {
    try {
        const legacyNewProducts = JSON.parse(localStorage.getItem("dailywear_new_products") || "[]");
        const legacyOverrides = JSON.parse(localStorage.getItem("dailywear_product_overrides") || "{}");
        const legacyDeletedIds = JSON.parse(localStorage.getItem("dailywear_deleted_products") || "[]");
        if (Array.isArray(legacyNewProducts)) products.push(...legacyNewProducts);
        for (let index = products.length - 1; index >= 0; index--) {
            if (Array.isArray(legacyDeletedIds) && legacyDeletedIds.includes(products[index].id)) products.splice(index, 1);
        }
        products.forEach(product => {
            if (legacyOverrides[product.id]) Object.assign(product, legacyOverrides[product.id]);
        });
    } catch {
        // Dùng catalog nền nếu dữ liệu cũ không hợp lệ.
    }
}

products.forEach(normalizeProduct);

function saveProducts() {
    localStorage.setItem(PRODUCTS_STORAGE_KEY, JSON.stringify(products));
    localStorage.setItem(PRODUCTS_DATA_VERSION_KEY, PRODUCTS_DATA_VERSION);
}

saveProducts();
