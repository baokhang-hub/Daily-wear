const shopProducts = document.getElementById("shop-products");
const searchInput = document.getElementById("shop-search");
const sortSelect = document.getElementById("sort-products");
const resultCount = document.getElementById("result-count");
const activeFilterLabel = document.getElementById("active-filter-label");
const paginationPages = document.getElementById("pagination-pages");
const previousPage = document.getElementById("previous-page");
const nextPage = document.getElementById("next-page");
const clearFilters = document.getElementById("clear-filters");
const CART_KEY = "dailywear_cart";
window.addEventListener("storage", event => {
    if (["dailywear_products", "dailywear_deleted_products", "dailywear_new_products", "dailywear_product_overrides"].includes(event.key)) window.location.reload();
});

const cartNumber = document.getElementById("cart-count");
const cartItems = document.getElementById("cart-items");
const cartTotal = document.getElementById("cart-total");
const cartEmpty = document.getElementById("cart-empty");
const checkoutForm = document.getElementById("checkout-form");
const cartModal = document.getElementById("cartModal");
const modalInstance = bootstrap.Modal.getOrCreateInstance(cartModal);

const state = {
    search: "",
    category: "all",
    sort: "newest",
    page: 1,
    pageSize: 8,
    cart: loadSharedCart()
};

const requestedCategory = new URLSearchParams(window.location.search).get("category");
if (["áo", "quần", "áo dài", "set", "váy"].includes(requestedCategory)) {
    state.category = requestedCategory;
    document.querySelectorAll(".category-button").forEach(button => {
        button.classList.toggle("active", button.dataset.category === state.category);
    });
}

function loadSharedCart() {
    try {
        const cart = JSON.parse(localStorage.getItem(CART_KEY) || "[]");
        return Array.isArray(cart) ? cart : [];
    } catch {
        return [];
    }
}

function saveSharedCart() {
    localStorage.setItem(CART_KEY, JSON.stringify(state.cart));
}

function getPageSize() {
    return window.matchMedia("(min-width: 992px)").matches ? 9 : 8;
}

function formatPrice(price) {
    return `${price.toLocaleString("vi-VN")} ₫`;
}

function getFilteredProducts() {
    const searchTerm = state.search.trim().toLowerCase();
    const filtered = products.filter(product => {
        const matchesSearch = product.name.toLowerCase().includes(searchTerm);
        const matchesCategory = state.category === "all" || product.category === state.category;
        return matchesSearch && matchesCategory;
    });

    return filtered.sort((first, second) => {
        if (state.sort === "price-desc") return second.price - first.price;
        if (state.sort === "price-asc") return first.price - second.price;
        return second.createdAt - first.createdAt;
    });
}

function productCard(product) {
    const categoryLabel = {
        áo: "Áo",
        quần: "Quần",
        set: "Set",
        "áo dài": "Áo dài",
        váy: "Váy"
    }[product.category] || "Sản phẩm";

    return `
        <div class="col-6 col-md-6 col-xl-4">
            <article class="product-card" data-product-id="${product.id}" tabindex="0" role="link" aria-label="Xem chi tiết ${product.name}">
                ${product.discount > 0 ? `<span class="discount-badge">-${product.discount}%</span>` : ""}
                <img src="${product.image}" class="img-fluid" alt="${product.name}" loading="lazy">
                <div class="product-info">
                    <span class="product-category">${categoryLabel}</span>
                    <h5>${product.name}</h5>
                    <p>${formatPrice(product.price)}</p>
                    <button type="button" class="btn btn-dark w-100 add-to-cart" data-product-id="${product.id}">
                        <i class="fa-solid fa-cart-shopping"></i> Thêm vào giỏ
                    </button>
                </div>
            </article>
        </div>
    `;
}

function renderProducts() {
    state.pageSize = getPageSize();
    const filteredProducts = getFilteredProducts();
    const totalPages = Math.max(1, Math.ceil(filteredProducts.length / state.pageSize));
    state.page = Math.min(state.page, totalPages);

    const start = (state.page - 1) * state.pageSize;
    const pageProducts = filteredProducts.slice(start, start + state.pageSize);

    shopProducts.innerHTML = pageProducts.length
        ? pageProducts.map(productCard).join("")
        : `<div class="no-results"><i class="fa-solid fa-magnifying-glass"></i><h3>Không tìm thấy sản phẩm</h3><p>Hãy thử từ khóa hoặc bộ lọc khác.</p></div>`;

    resultCount.textContent = `${filteredProducts.length} sản phẩm`;
    const categoryLabels = { áo: "Áo", quần: "Quần", "áo dài": "Áo dài", set: "Set", váy: "Váy" };
    activeFilterLabel.textContent = state.category === "all"
        ? "Tất cả sản phẩm"
        : `Loại: ${categoryLabels[state.category]}`;

    renderPagination(totalPages);
}

function renderPagination(totalPages) {
    previousPage.disabled = state.page === 1;
    nextPage.disabled = state.page === totalPages;
    paginationPages.innerHTML = Array.from({ length: totalPages }, (_, index) => {
        const page = index + 1;
        return `<button type="button" class="page-button ${page === state.page ? "active" : ""}" data-page="${page}">${page}</button>`;
    }).join("");
}

function updateCartCount() {
    cartNumber.textContent = state.cart.reduce((total, item) => total + item.quantity, 0);
}

function updateCartTotal() {
    const total = state.cart.reduce((sum, item) => sum + item.price * item.quantity, 0);
    cartTotal.textContent = formatPrice(total);
}

function renderCart() {
    saveSharedCart();
    cartEmpty.style.display = state.cart.length === 0 ? "block" : "none";
    cartItems.innerHTML = state.cart.map((item, index) => `
        <div class="cart-item">
            <img src="${item.image}" alt="${item.name}" class="cart-item-image">
            <div class="cart-item-info">
                <h6>${item.name}</h6>
                <p>${formatPrice(item.price)}</p>
                ${item.color || item.size ? `<small class="cart-item-variant">${item.color || ""}${item.color && item.size ? " · " : ""}${item.size ? `Size ${item.size}` : ""}</small>` : ""}
            </div>
            <div class="quantity-control">
                <button type="button" data-action="decrease" data-index="${index}" ${item.quantity === 1 ? "disabled" : ""}>-</button>
                <span>${item.quantity}</span>
                <button type="button" data-action="increase" data-index="${index}">+</button>
            </div>
            <div class="cart-item-total">${formatPrice(item.price * item.quantity)}</div>
            <button type="button" class="remove-item" aria-label="Xóa ${item.name} khỏi giỏ hàng" data-action="remove" data-index="${index}">
                <i class="fa-solid fa-trash"></i>
            </button>
        </div>
    `).join("");

    updateCartCount();
    updateCartTotal();
}

function addToCart(productId, variant = {}) {
    if (typeof isUserLoggedIn === "function" && !isUserLoggedIn()) {
        openAuth("login", "Bạn cần đăng nhập trước khi thêm sản phẩm vào giỏ hàng.");
        return;
    }

    const product = products.find(item => item.id === productId);
    if (!product) return;

    const selectedVariant = {
        color: variant.color || product.colors?.[0]?.name || "Đen",
        size: variant.size || product.sizes?.[0] || "S"
    };
    const existing = state.cart.find(item => item.id === productId && item.color === selectedVariant.color && item.size === selectedVariant.size);
    if (existing) {
        existing.quantity++;
    } else {
        state.cart.push({ ...product, ...selectedVariant, quantity: 1 });
    }

    renderCart();
        window.showNotification("Thêm vào giỏ hàng thành công!");
}

window.addProductToCart = addToCart;

searchInput.addEventListener("input", event => {
    state.search = event.target.value;
    state.page = 1;
    renderProducts();
});

sortSelect.addEventListener("change", event => {
    state.sort = event.target.value;
    state.page = 1;
    renderProducts();
});

document.querySelectorAll(".category-button").forEach(button => {
    button.addEventListener("click", () => {
        document.querySelectorAll(".category-button").forEach(item => item.classList.remove("active"));
        button.classList.add("active");
        state.category = button.dataset.category;
        state.page = 1;
        renderProducts();
    });
});

clearFilters.addEventListener("click", () => {
    state.search = "";
    state.category = "all";
    state.sort = "newest";
    state.page = 1;
    searchInput.value = "";
    sortSelect.value = "newest";
    document.querySelectorAll(".category-button").forEach(button => {
        button.classList.toggle("active", button.dataset.category === "all");
    });
    renderProducts();
});

shopProducts.addEventListener("click", event => {
    const button = event.target.closest(".add-to-cart");
    if (button) addToCart(Number(button.dataset.productId));

    const card = event.target.closest(".product-card");
    if (card && !event.target.closest("button")) {
        window.location.href = `product-detail.html?id=${card.dataset.productId}`;
    }
});

shopProducts.addEventListener("keydown", event => {
    if (event.key !== "Enter" && event.key !== " ") return;
    const card = event.target.closest(".product-card");
    if (!card) return;
    event.preventDefault();
    window.location.href = `product-detail.html?id=${card.dataset.productId}`;
});

paginationPages.addEventListener("click", event => {
    const button = event.target.closest("[data-page]");
    if (!button) return;
    state.page = Number(button.dataset.page);
    renderProducts();
    document.querySelector(".shop-page").scrollIntoView({ behavior: "smooth" });
});

previousPage.addEventListener("click", () => {
    if (state.page > 1) {
        state.page--;
        renderProducts();
    }
});

nextPage.addEventListener("click", () => {
    const totalPages = Math.ceil(getFilteredProducts().length / state.pageSize);
    if (state.page < totalPages) {
        state.page++;
        renderProducts();
    }
});

cartItems.addEventListener("click", event => {
    const button = event.target.closest("button[data-action]");
    if (!button) return;

    const item = state.cart[Number(button.dataset.index)];
    if (!item) return;

    if (button.dataset.action === "increase") item.quantity++;
    if (button.dataset.action === "decrease" && item.quantity > 1) item.quantity--;
    if (button.dataset.action === "remove") state.cart.splice(Number(button.dataset.index), 1);
    renderCart();
});

checkoutForm.addEventListener("submit", event => {
    event.preventDefault();
    if (state.cart.length === 0) {
        window.showNotification("Giỏ hàng đang trống!");
        return;
    }
    if (!checkoutForm.checkValidity()) {
        checkoutForm.reportValidity();
        return;
    }

    const order = {
        orderCode: `ORD-${Date.now()}`,
        customer: {
            name: document.getElementById("customer-name").value,
            phone: document.getElementById("customer-phone").value,
            address: document.getElementById("customer-address").value,
            payment: document.getElementById("payment-method").value
        },
        products: state.cart,
        total: state.cart.reduce((sum, item) => sum + item.price * item.quantity, 0)
    };

    console.log("Thông tin đơn hàng:", order);
    if (typeof saveCurrentOrder === "function") saveCurrentOrder(order);

    state.cart = [];
    renderCart();
    checkoutForm.reset();
    modalInstance.hide();
    window.showNotification("Đặt hàng thành công! Cảm ơn bạn đã mua hàng.");
});

window.addEventListener("resize", renderProducts);

renderProducts();
renderCart();

