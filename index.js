
// ===============================
// 1. KHAI BÁO
// ===============================

let cart = [];

const cartNumber = document.getElementById("cart-count");
const cartItems = document.getElementById("cart-items");
const cartTotal = document.getElementById("cart-total");
const cartEmpty = document.getElementById("cart-empty");

const cartModal = document.getElementById("cartModal");

const modalInstance = bootstrap.Modal.getOrCreateInstance(cartModal);

const toastElement = document.getElementById("cart-toast");

const cartToast = bootstrap.Toast.getOrCreateInstance(toastElement, {
    autohide: true,
    delay: 3000
});


// ===============================
// 2. ĐỊNH DẠNG TIỀN VNĐ
// ===============================

function formatPrice(price) {
    return price.toLocaleString("vi-VN") + " ₫";
}


// ===============================
// 3. THÔNG BÁO
// ===============================

function showNotification(message) {

    const toastMessage = toastElement.querySelector(".toast-body");
    const progress = toastElement.querySelector(".toast-progress");

    toastMessage.textContent = message;

    progress.classList.remove("progress-running");

    void progress.offsetWidth;

    progress.classList.add("progress-running");

    cartToast.show();
}


// ===============================
// 4. CẬP NHẬT SỐ LƯỢNG
// ===============================

function updateCartCount() {

    const totalQuantity = cart.reduce((sum, item) => {
        return sum + item.quantity;
    }, 0);

    cartNumber.textContent = totalQuantity;
}


// ===============================
// 5. THÊM SẢN PHẨM
// ===============================

document.querySelectorAll(".add-to-cart").forEach(button => {

    button.addEventListener("click", () => {

        const productCard = button.closest(".product-card");

        const name = productCard.querySelector("h5").textContent.trim();

        const price = Number(
            productCard.querySelector("p").textContent.replace(/\D/g, "")
        );

        const image = productCard.querySelector("img").getAttribute("src");

        const existingProduct = cart.find(item => item.name === name);

        if (existingProduct) {

            existingProduct.quantity++;

        } else {

            cart.push({
                name: name,
                price: price,
                image: image,
                quantity: 1
            });

        }

        updateCartCount();
        renderCart();

        showNotification("Thêm vào giỏ hàng thành công!");

    });

});


// ===============================
// 6. HIỂN THỊ GIỎ HÀNG
// ===============================

function renderCart() {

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
        showNotification("Giỏ hàng đang trống!");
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

    console.log("Thông tin đơn hàng:", {
        customer,
        products: cart,
        total: orderTotal
    });

    // Xóa giỏ hàng
    cart = [];

    renderCart();

    // Reset form
    checkoutForm.reset();

    // Đóng modal
    modalInstance.hide();

    // Thông báo
    showNotification("Đặt hàng thành công! Cảm ơn bạn đã mua hàng.");

});
