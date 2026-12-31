
// ===============================
// 1. KHAI BÁO
// ===============================

const CART_KEY = "dailywear_cart";
window.addEventListener("storage", event => {
    if (["dailywear_products", "dailywear_deleted_products", "dailywear_new_products", "dailywear_product_overrides"].includes(event.key)) window.location.reload();
});
let cart = (() => {
    try {
        const savedCart = JSON.parse(localStorage.getItem(CART_KEY) || "[]");
        return Array.isArray(savedCart) ? savedCart : [];
    } catch {
        return [];
    }
})();

const cartNumber = document.getElementById("cart-count");
const cartItems = document.getElementById("cart-items");
const cartTotal = document.getElementById("cart-total");
const cartEmpty = document.getElementById("cart-empty");

const cartModal = document.getElementById("cartModal");

const modalInstance = bootstrap.Modal.getOrCreateInstance(cartModal);

// ===============================
// 2. ĐỊNH DẠNG TIỀN VNĐ
// ===============================

function formatPrice(price) {
    return price.toLocaleString("vi-VN") + " ₫";
}


// ===============================
// 3. THÔNG BÁO
// ===============================

// ===============================
// 4. CẬP NHẬT SỐ LƯỢNG
// ===============================

function updateCartCount() {

    const totalQuantity = cart.reduce((sum, item) => {
        return sum + item.quantity;
    }, 0);

    cartNumber.textContent = totalQuantity;
}

function saveSharedCart() {
    localStorage.setItem(CART_KEY, JSON.stringify(cart));
}


// ===============================
// 5. THÊM SẢN PHẨM
// ===============================

function syncFeaturedProducts() {
    const productList = document.getElementById("home-product-list");
    if (!productList) return;
    const newProducts = [...products]
        .sort((first, second) => Number(second.createdAt || 0) - Number(first.createdAt || 0))
        .slice(0, 8);
    productList.innerHTML = newProducts.map(product => `<div class="col-6 col-lg-3"><div class="product-card" data-product-id="${product.id}">${product.discount > 0 ? `<span class="discount-badge">-${product.discount}%</span>` : ""}<img src="${product.image}" class="img-fluid" alt="${product.name}"><div class="product-info"><h5>${product.name}</h5><p>${formatPrice(product.price)}</p><button class="btn btn-dark w-100 add-to-cart" data-product-id="${product.id}"><i class="fa-solid fa-cart-shopping"></i> Thêm vào giỏ</button></div></div></div>`).join("");
}

syncFeaturedProducts();

function initHomeBanner() {
    const slides = [...document.querySelectorAll(".banner-slide")];
    const dots = [...document.querySelectorAll(".banner-dot")];
    const previousButton = document.querySelector(".banner-arrow-prev");
    const nextButton = document.querySelector(".banner-arrow-next");
    if (slides.length < 2) return;

    let currentIndex = 0;
    let timer;

    function showBanner(index) {
        currentIndex = (index + slides.length) % slides.length;
        slides.forEach((slide, slideIndex) => slide.classList.toggle("active", slideIndex === currentIndex));
        dots.forEach((dot, dotIndex) => {
            const isActive = dotIndex === currentIndex;
            dot.classList.toggle("active", isActive);
            dot.setAttribute("aria-current", isActive ? "true" : "false");
        });
    }

    function startAutoPlay() {
        clearTimeout(timer);
        timer = setTimeout(function advanceBanner() {
            showBanner(currentIndex + 1);
            timer = setTimeout(advanceBanner, 6000);
        }, 6000);
    }

    dots.forEach(dot => dot.addEventListener("click", () => {
        showBanner(Number(dot.dataset.bannerIndex));
        startAutoPlay();
    }));
    previousButton?.addEventListener("click", () => {
        showBanner(currentIndex - 1);
        startAutoPlay();
    });
    nextButton?.addEventListener("click", () => {
        showBanner(currentIndex + 1);
        startAutoPlay();
    });

    startAutoPlay();
}

initHomeBanner();

document.querySelectorAll(".add-to-cart").forEach(button => {

    button.addEventListener("click", () => {

        if (typeof isUserLoggedIn === "function" && !isUserLoggedIn()) {
            openAuth("login", "Bạn cần đăng nhập trước khi thêm sản phẩm vào giỏ hàng.");
            return;
        }

        const productCard = button.closest(".product-card");

        const name = productCard.querySelector("h5").textContent.trim();

        const price = Number(
            productCard.querySelector("p").textContent.replace(/\D/g, "")
        );

        const image = productCard.querySelector("img").getAttribute("src");
        const productId = Number(button.dataset.productId);
        const product = typeof products !== "undefined" ? products.find(item => item.id === productId) : null;
        const color = product?.colors?.[0]?.name || "Đen";
        const size = product?.sizes?.[0] || "S";

        const existingProduct = cart.find(item => item.name === name && item.color === color && item.size === size);

        if (existingProduct) {

            existingProduct.quantity++;

        } else {

            cart.push({
                name: name,
                price: price,
                image: image,
                color: color,
                size: size,
                quantity: 1
            });

        }

        updateCartCount();
        renderCart();

        window.showNotification("Thêm vào giỏ hàng thành công!");

    });

});

document.getElementById("products")?.addEventListener("click", event => {
    const card = event.target.closest(".product-card");
    if (!card || event.target.closest("button")) return;

    const productId = card.querySelector(".add-to-cart")?.dataset.productId;
    if (productId) window.location.href = `product-detail.html?id=${productId}`;
});


// ===============================
// 6. HIỂN THỊ GIỎ HÀNG
// ===============================

function renderCart() {

    saveSharedCart();

    cartItems.innerHTML = "";

    cartEmpty.style.display = cart.length === 0 ? "block" : "none";

    cart.forEach((item, index) => {

        const itemTotal = item.price * item.quantity;

        const cartItem = document.createElement("div");

        cartItem.className = "cart-item";

        cartItem.innerHTML = `
            <img src="${item.image}"
                 alt="${item.name}"
                 class="cart-item-image">

            <div class="cart-item-info">
                <h6>${item.name}</h6>
                <p>${formatPrice(item.price)}</p>
                <small class="cart-item-variant">${item.color} · Size ${item.size}</small>
            </div>

            <div class="quantity-control">

                <button type="button"
                        data-action="decrease"
                        data-index="${index}"
                        ${item.quantity === 1 ? "disabled" : ""}>
                    -
                </button>

                <span>${item.quantity}</span>

                <button type="button"
                        data-action="increase"
                        data-index="${index}">
                    +
                </button>

            </div>

            <div class="cart-item-total">
                ${formatPrice(itemTotal)}
            </div>

            <button type="button"
                    class="remove-item"
                    aria-label="Xóa ${item.name} khỏi giỏ hàng"
                    data-action="remove"
                    data-index="${index}">
                <i class="fa-solid fa-trash"></i>
            </button>
        `;

        cartItems.appendChild(cartItem);

    });

    updateCartTotal();
    updateCartCount();

}


// ===============================
// 7. TĂNG, GIẢM, XÓA SẢN PHẨM
// ===============================

cartItems.addEventListener("click", event => {

    const button = event.target.closest("button[data-action]");

    if (!button) return;

    const index = Number(button.dataset.index);

    const action = button.dataset.action;

    if (!cart[index]) return;

    if (action === "increase") {

        cart[index].quantity++;

    }

    if (action === "decrease") {

        // Không cho số lượng nhỏ hơn 1
        if (cart[index].quantity > 1) {
            cart[index].quantity--;
        }

    }

    if (action === "remove") {

        cart.splice(index, 1);

    }

    renderCart();

});


// ===============================
// 8. TÍNH TỔNG TIỀN
// ===============================

function updateCartTotal() {

    const total = cart.reduce((sum, item) => {
        return sum + item.price * item.quantity;
    }, 0);

    cartTotal.textContent = formatPrice(total);

}


// ===============================
// 9. ĐẶT HÀNG
// ===============================

const checkoutForm = document.getElementById("checkout-form");

checkoutForm.addEventListener("submit", event => {

    event.preventDefault();

    if (cart.length === 0) {
        window.showNotification("Giỏ hàng đang trống!");
        return;
    }

    if (!checkoutForm.checkValidity()) {
        checkoutForm.reportValidity();
        return;
    }

    const customer = {
        name: document.getElementById("customer-name").value,
        phone: document.getElementById("customer-phone").value,
        address: document.getElementById("customer-address").value,
        payment: document.getElementById("payment-method").value
    };

    const orderTotal = cart.reduce((sum, item) => {
        return sum + item.price * item.quantity;
    }, 0);

    const order = {
        orderCode: `ORD-${Date.now()}`,
        customer,
        products: cart,
        total: orderTotal
    };

    console.log("Thông tin đơn hàng:", order);
    if (typeof saveCurrentOrder === "function") saveCurrentOrder(order);

    // Xóa giỏ hàng
    cart = [];

    renderCart();

    // Reset form
    checkoutForm.reset();

    // Đóng modal
    modalInstance.hide();

    // Thông báo
    window.showNotification("Đặt hàng thành công! Cảm ơn bạn đã mua hàng.");

});
