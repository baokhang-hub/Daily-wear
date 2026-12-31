const detailRoot = document.getElementById("product-detail");
const productId = Number(new URLSearchParams(window.location.search).get("id"));
const product = products.find(item => item.id === productId);
const CART_KEY = "dailywear_cart";
window.addEventListener("storage", event => {
    if (["dailywear_products", "dailywear_deleted_products", "dailywear_product_overrides"].includes(event.key)) window.location.href = "shop.html";
});
const defaultColors = [
    { name: "Đen", value: "#171717" },
    { name: "Trắng", value: "#f7f5f0" },
    { name: "Be", value: "#c8ad8a" }
];
const defaultSizes = ["S", "M", "L"];
const defaultSizeChart = [
    { size: "S", chest: "88 - 92", waist: "70 - 74", length: "66" },
    { size: "M", chest: "93 - 97", waist: "75 - 79", length: "68" },
    { size: "L", chest: "98 - 102", waist: "80 - 84", length: "70" }
];

function detailPrice(price) {
    return `${price.toLocaleString("vi-VN")} ₫`;
}

function categoryName(category) {
    return { áo: "Áo", quần: "Quần", "áo dài": "Áo dài", set: "Set", váy: "Váy" }[category] || "Sản phẩm";
}

function readDetailCart() {
    try {
        const cart = JSON.parse(localStorage.getItem(CART_KEY) || "[]");
        return Array.isArray(cart) ? cart : [];
    } catch {
        return [];
    }
}

function writeDetailCart(cart) {
    localStorage.setItem(CART_KEY, JSON.stringify(cart));
}

function updateDetailCartCount(cart = readDetailCart()) {
    const cartCount = document.getElementById("cart-count");
    if (cartCount) cartCount.textContent = cart.reduce((total, item) => total + Number(item.quantity || 0), 0);
}

function productConfig(item) {
    return {
        colors: item.colors?.length ? item.colors : defaultColors,
        sizes: item.sizes?.length ? item.sizes : defaultSizes,
        images: item.images?.length ? item.images : [item.image, item.image, item.image],
        colorImages: item.colorImages?.length ? item.colorImages : [],
        sizeChart: item.sizeChart?.length ? item.sizeChart : defaultSizeChart
    };
}

function renderNotFound() {
    detailRoot.innerHTML = `<section class="product-detail-empty"><i class="fa-solid fa-box-open"></i><h1>Không tìm thấy sản phẩm</h1><p>Sản phẩm này có thể đã bị xóa hoặc đường dẫn không đúng.</p><a href="shop.html" class="btn btn-dark">Quay lại Shop</a></section>`;
}

function renderProduct() {
    if (!product) {
        renderNotFound();
        return;
    }

    const config = productConfig(product);
    const originalPrice = product.discount > 0 ? Math.round(product.price / (1 - product.discount / 100)) : product.price;
    detailRoot.innerHTML = `
        <div class="detail-breadcrumb"><a href="shop.html">Shop</a><span>/</span><span>${product.name}</span></div>
        <section class="detail-hero">
            <div class="detail-gallery">
                ${product.discount > 0 ? `<span class="discount-badge">-${product.discount}%</span>` : ""}
                <img src="${config.images[0]}" alt="${product.name}" class="detail-image" id="detail-main-image">
                <button type="button" class="gallery-control gallery-prev" aria-label="Ảnh trước">‹</button>
                <button type="button" class="gallery-control gallery-next" aria-label="Ảnh tiếp theo">›</button>
                <div class="gallery-thumbnails">${config.images.map((image, index) => `<button type="button" class="gallery-thumb ${index === 0 ? "active" : ""}" data-image-index="${index}"><img src="${image}" alt="Xem ảnh ${index + 1} của ${product.name}"></button>`).join("")}</div>
            </div>
            <div class="detail-summary">
                <span class="product-category">${categoryName(product.category)}</span>
                <h1>${product.name}</h1>
                <div class="detail-rating"><span class="stars">★★★★★</span><span>4.8 · 6 đánh giá</span></div>
                <div class="detail-price"><strong>${detailPrice(product.price)}</strong>${product.discount > 0 ? `<del>${detailPrice(originalPrice)}</del>` : ""}</div>
                <p class="detail-stock">Còn lại: ${Number(product.quantity ?? 0)} sản phẩm</p>
                <p class="detail-intro">Thiết kế dễ mặc, phù hợp cho phong cách hằng ngày và nhiều dịp khác nhau.</p>
                <div class="variant-group"><strong>Màu sắc</strong><div class="color-options">${config.colors.map((color, index) => `<button type="button" class="color-option ${index === 0 ? "active" : ""}" data-color-name="${color.name}" style="--swatch-color: ${color.value}" aria-label="Màu ${color.name}" title="${color.name}"></button>`).join("")}</div><span class="selected-color">${config.colors[0].name}</span></div>
                <div class="variant-group"><strong>Kích thước</strong><div class="size-options">${config.sizes.map((size, index) => `<button type="button" class="size-option ${index === 0 ? "active" : ""}" data-size="${size}">${size}</button>`).join("")}</div></div>
                <button type="button" class="btn btn-dark detail-add-to-cart"><i class="fa-solid fa-cart-shopping"></i> Thêm vào giỏ hàng</button>
                <a href="shop.html" class="detail-back-link"><i class="fa-solid fa-arrow-left"></i> Tiếp tục mua sắm</a>
            </div>
        </section>

        <section class="detail-accordions" aria-label="Thông tin sản phẩm">
            <details><summary><span>Reviews (6)</span><span class="summary-rating">★★★★★ <i class="fa-solid fa-chevron-down"></i></span></summary><div class="accordion-content"><p>Khách hàng đánh giá sản phẩm 4.8/5 dựa trên 6 lượt nhận xét.</p></div></details>
            <details><summary><span>Description</span><i class="fa-solid fa-chevron-down"></i></summary><div class="accordion-content"><p>${product.name} là lựa chọn tối giản, dễ phối và phù hợp với nhịp sống hằng ngày.</p></div></details>
            <details><summary><span>Details</span><i class="fa-solid fa-chevron-down"></i></summary><div class="accordion-content"><ul><li>Loại sản phẩm: ${categoryName(product.category)}</li><li>Mã sản phẩm: DW-${String(product.id).padStart(3, "0")}</li><li>Phong cách: Dailywear tối giản</li></ul></div></details>
            <details open><summary><span>Care</span><i class="fa-solid fa-chevron-up"></i></summary><div class="accordion-content care-content"><div><h3>WASHING INSTRUCTIONS</h3><p>△ &nbsp; Do not bleach</p><p>▣ &nbsp; Do not tumble dry</p><p>◯ &nbsp; Do not dry clean</p><p>≋ &nbsp; Do not iron</p><p>▽ &nbsp; Do not wash</p></div><div><h3>EXTRA CARE INFORMATION</h3><p>• &nbsp; Clean with moist cloth only</p></div></div></details>
        </section>

        <section class="size-chart-section"><h2>Bảng size</h2><p>Đơn vị đo: cm. Bạn có thể thay đổi các thông số này trong dữ liệu sản phẩm khi làm trang Admin.</p><div class="size-chart-wrap"><table class="size-chart"><thead><tr><th>Size</th><th>Vòng ngực</th><th>Vòng eo</th><th>Dài áo</th></tr></thead><tbody>${config.sizeChart.map(row => `<tr><th>${row.size}</th><td>${row.chest}</td><td>${row.waist}</td><td>${row.length}</td></tr>`).join("")}</tbody></table></div></section>
    `;

    let currentImage = 0;
    let selectedColor = config.colors[0].name;
    let selectedSize = config.sizes[0];
    const mainImage = detailRoot.querySelector("#detail-main-image");
    const thumbnails = [...detailRoot.querySelectorAll(".gallery-thumb")];

    function showImage(index) {
        currentImage = (index + config.images.length) % config.images.length;
        mainImage.src = config.images[currentImage];
        thumbnails.forEach((thumb, thumbIndex) => thumb.classList.toggle("active", thumbIndex === currentImage));
    }

    detailRoot.querySelector(".gallery-prev").addEventListener("click", () => showImage(currentImage - 1));
    detailRoot.querySelector(".gallery-next").addEventListener("click", () => showImage(currentImage + 1));
    thumbnails.forEach(thumb => thumb.addEventListener("click", () => showImage(Number(thumb.dataset.imageIndex))));
    detailRoot.querySelectorAll(".color-option").forEach((button, colorIndex) => button.addEventListener("click", () => {
        selectedColor = button.dataset.colorName;
        detailRoot.querySelectorAll(".color-option").forEach(item => item.classList.remove("active"));
        button.classList.add("active");
        detailRoot.querySelector(".selected-color").textContent = selectedColor;
        const colorImage = config.colorImages[colorIndex];
        const imageIndex = colorImage ? config.images.indexOf(colorImage) : -1;
        if (imageIndex >= 0) showImage(imageIndex);
    }));
    detailRoot.querySelectorAll(".size-option").forEach(button => button.addEventListener("click", () => {
        selectedSize = button.dataset.size;
        detailRoot.querySelectorAll(".size-option").forEach(item => item.classList.remove("active"));
        button.classList.add("active");
    }));
    detailRoot.querySelectorAll(".detail-accordions details").forEach(detail => {
        const icon = detail.querySelector("summary i");
        if (!icon) return;
        const updateArrow = () => {
            icon.classList.toggle("fa-chevron-up", detail.open);
            icon.classList.toggle("fa-chevron-down", !detail.open);
        };
        detail.addEventListener("toggle", updateArrow);
        updateArrow();
    });
    detailRoot.querySelector(".detail-add-to-cart").addEventListener("click", () => {
        if (typeof isUserLoggedIn === "function" && !isUserLoggedIn()) {
            openAuth("login", "Bạn cần đăng nhập trước khi thêm sản phẩm vào giỏ hàng.");
            return;
        }
        const cart = readDetailCart();
        const existing = cart.find(item => item.id === product.id && item.color === selectedColor && item.size === selectedSize);
        if (existing) {
            existing.quantity = Number(existing.quantity || 0) + 1;
        } else {
            cart.push({ ...product, color: selectedColor, size: selectedSize, quantity: 1 });
        }
        writeDetailCart(cart);
        updateDetailCartCount(cart);
        if (typeof window.refreshSharedCart === "function") window.refreshSharedCart();
        if (typeof window.showNotification === "function") {
            window.showNotification("Thêm vào giỏ hàng thành công!");
        }
    });
}

renderProduct();
updateDetailCartCount();
