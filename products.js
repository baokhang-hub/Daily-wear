const PRODUCTS_STORAGE_KEY = "dailywear_products";

function readProductStorage() {
    try {
        const savedProducts = JSON.parse(localStorage.getItem(PRODUCTS_STORAGE_KEY) || "null");
        return Array.isArray(savedProducts) ? savedProducts : null;
    } catch {
        return null;
    }
}

const storedProducts = readProductStorage();
const products = storedProducts || (typeof initialProducts !== "undefined" ? initialProducts.map(product => ({ ...product })) : []);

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
        // Use the initial product catalog when legacy data is invalid.
    }
}

products.forEach(product => {
    product.code = product.code || `DW-${String(product.id).padStart(3, "0")}`;
    product.discount = Number(product.discount || 0);
    product.isNew = Boolean(product.isNew);
    product.featured = Boolean(product.featured);
});

function saveProducts() {
    localStorage.setItem(PRODUCTS_STORAGE_KEY, JSON.stringify(products));
}

if (!storedProducts) saveProducts();
