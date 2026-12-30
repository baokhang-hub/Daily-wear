const DETAIL_CART_KEY = "dailywear_cart";
const detailCartItems = document.getElementById("cart-items");
const detailCartEmpty = document.getElementById("cart-empty");
const detailCartTotal = document.getElementById("cart-total");
const detailCartCount = document.getElementById("cart-count");
const detailCheckoutForm = document.getElementById("checkout-form");
const detailCartModal = document.getElementById("cartModal");
const detailCartModalInstance = bootstrap.Modal.getOrCreateInstance(detailCartModal);

let detailCart = readDetailCartStorage();

function readDetailCartStorage() {
    try {
        const savedCart = JSON.parse(localStorage.getItem(DETAIL_CART_KEY) || "[]");
        return Array.isArray(savedCart) ? savedCart : [];
    } catch {
        return [];
    }
}

function formatDetailCartPrice(price) {
    return `${Number(price).toLocaleString("vi-VN")} ₫`;
}

function saveDetailCart() {
    localStorage.setItem(DETAIL_CART_KEY, JSON.stringify(detailCart));
}

function renderDetailCart() {
    detailCartItems.innerHTML = detailCart.map((item, index) => `
        <div class="cart-item">
            <img src="${item.image}" alt="${item.name}" class="cart-item-image">
            <div class="cart-item-info">
                <h6>${item.name}</h6>
                <p>${formatDetailCartPrice(item.price)}</p>
                <small class="cart-item-variant">${item.color || "Đen"} · Size ${item.size || "S"}</small>
            </div>
            <div class="quantity-control">
                <button type="button" data-action="decrease" data-index="${index}" ${item.quantity <= 1 ? "disabled" : ""}>-</button>
                <span>${item.quantity}</span>
                <button type="button" data-action="increase" data-index="${index}">+</button>
            </div>
            <div class="cart-item-total">${formatDetailCartPrice(item.price * item.quantity)}</div>
            <button type="button" class="remove-item" aria-label="Xóa ${item.name} khỏi giỏ hàng" data-action="remove" data-index="${index}"><i class="fa-solid fa-trash"></i></button>
        </div>
    `).join("");

    const totalQuantity = detailCart.reduce((sum, item) => sum + Number(item.quantity || 0), 0);
    const totalPrice = detailCart.reduce((sum, item) => sum + item.price * item.quantity, 0);
    detailCartCount.textContent = totalQuantity;
    detailCartTotal.textContent = formatDetailCartPrice(totalPrice);
    detailCartEmpty.style.display = detailCart.length ? "none" : "block";
    saveDetailCart();
}

detailCartItems.addEventListener("click", event => {
    const button = event.target.closest("button[data-action]");
    if (!button) return;
    const item = detailCart[Number(button.dataset.index)];
    if (!item) return;
    if (button.dataset.action === "increase") item.quantity++;
    if (button.dataset.action === "decrease" && item.quantity > 1) item.quantity--;
    if (button.dataset.action === "remove") detailCart.splice(Number(button.dataset.index), 1);
    renderDetailCart();
});

detailCheckoutForm.addEventListener("submit", event => {
    event.preventDefault();
    if (!detailCart.length) {
        window.showNotification("Giỏ hàng đang trống!");
        return;
    }
    if (!detailCheckoutForm.checkValidity()) {
        detailCheckoutForm.reportValidity();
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
        products: detailCart,
        total: detailCart.reduce((sum, item) => sum + item.price * item.quantity, 0)
    };
    if (typeof saveCurrentOrder === "function") saveCurrentOrder(order);
    detailCart = [];
    detailCheckoutForm.reset();
    renderDetailCart();
    detailCartModalInstance.hide();
    window.showNotification("Đặt hàng thành công! Cảm ơn bạn đã mua hàng.");
});

window.refreshSharedCart = () => {
    detailCart = readDetailCartStorage();
    renderDetailCart();
};
renderDetailCart();
