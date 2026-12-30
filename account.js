const ACCOUNT_KEY = "dailywear_accounts";
const CURRENT_USER_KEY = "dailywear_current_user";
const FAVORITES_KEY = "dailywear_favorites";
const ORDERS_KEY = "dailywear_orders";
const ADMIN_ACCOUNTS = [
    { username: "phuong1", password: "123456", name: "Phương", id: "admin-phuong" },
    { username: "vy1", password: "123456", name: "Vy", id: "admin-vy" }
];

let currentUser = JSON.parse(localStorage.getItem(CURRENT_USER_KEY) || "null");

function readStorage(key, fallback) {
    try {
        return JSON.parse(localStorage.getItem(key)) || fallback;
    } catch {
        return fallback;
    }
}

function writeStorage(key, value) {
    localStorage.setItem(key, JSON.stringify(value));
}

function getFavorites() {
    const key = currentUser ? `${FAVORITES_KEY}_${currentUser.id}` : `${FAVORITES_KEY}_guest`;
    return readStorage(key, []);
}

function setFavorites(favorites) {
    const key = currentUser ? `${FAVORITES_KEY}_${currentUser.id}` : `${FAVORITES_KEY}_guest`;
    writeStorage(key, favorites);
}

function ensureAccountModal() {
    if (document.getElementById("authModal")) return;

    document.body.insertAdjacentHTML("beforeend", `
        <div class="modal fade" id="authModal" tabindex="-1" aria-labelledby="auth-title">
            <div class="modal-dialog modal-dialog-centered">
                <div class="modal-content account-modal">
                    <div class="modal-header">
                        <h4 class="modal-title" id="auth-title">Đăng nhập DailyWear</h4>
                        <button type="button" class="btn-close" data-bs-dismiss="modal" aria-label="Đóng"></button>
                    </div>
                    <div class="modal-body">
                        <div class="auth-tabs">
                            <button type="button" class="auth-tab active" data-auth-mode="login">Đăng nhập</button>
                            <button type="button" class="auth-tab" data-auth-mode="register">Đăng ký</button>
                        </div>
                        <p id="auth-message" class="auth-message" role="alert"></p>
                        <form id="auth-login-form">
                            <label for="login-email">Email hoặc tài khoản</label>
                            <input type="text" id="login-email" class="form-control" placeholder="Email hoặc tài khoản của bạn" required>
                            <label for="login-password">Mật khẩu</label>
                            <input type="password" id="login-password" class="form-control" placeholder="Mật khẩu" required>
                            <button type="submit" class="btn btn-dark w-100 mt-3">Đăng nhập</button>
                        </form>
                        <form id="auth-register-form" hidden>
                            <label for="register-name">Họ và tên</label>
                            <input type="text" id="register-name" class="form-control" placeholder="Tên của bạn" required>
                            <label for="register-email">Email</label>
                            <input type="email" id="register-email" class="form-control" placeholder="Email của bạn" required>
                            <label for="register-password">Mật khẩu</label>
                            <input type="password" id="register-password" class="form-control" minlength="8" placeholder="Ít nhất 8 ký tự, gồm chữ và số" required>
                            <button type="submit" class="btn btn-dark w-100 mt-3">Tạo tài khoản</button>
                        </form>
                    </div>
                </div>
            </div>
        </div>
        <div class="modal fade" id="accountPanelModal" tabindex="-1" aria-labelledby="account-panel-title">
            <div class="modal-dialog modal-dialog-centered">
                <div class="modal-content account-modal">
                    <div class="modal-header">
                        <h4 class="modal-title" id="account-panel-title">Tài khoản của bạn</h4>
                        <button type="button" class="btn-close" data-bs-dismiss="modal" aria-label="Đóng"></button>
                    </div>
                    <div class="modal-body" id="account-panel-body"></div>
                </div>
            </div>
        </div>
    `);
}

function openAuth(mode = "login", message = "") {
    const authModal = bootstrap.Modal.getOrCreateInstance(document.getElementById("authModal"));
    setAuthMode(mode);
    document.getElementById("auth-message").textContent = message;
    authModal.show();
}

function setAuthMode(mode) {
    const loginForm = document.getElementById("auth-login-form");
    const registerForm = document.getElementById("auth-register-form");
    const title = document.getElementById("auth-title");

    loginForm.hidden = mode !== "login";
    registerForm.hidden = mode !== "register";
    title.textContent = mode === "login" ? "Đăng nhập DailyWear" : "Tạo tài khoản DailyWear";
    document.querySelectorAll(".auth-tab").forEach(tab => {
        tab.classList.toggle("active", tab.dataset.authMode === mode);
    });
}

function initials(name) {
    return name.split(" ").map(word => word[0]).join("").slice(0, 2).toUpperCase();
}

function renderAccountArea() {
    const area = document.getElementById("account-area");
    if (!area) return;

    if (!currentUser) {
        area.innerHTML = `<button type="button" class="account-login-button" id="account-login-button" aria-label="Đăng nhập"><i class="fa-regular fa-user"></i><span>Đăng nhập</span></button>`;
        area.querySelector("#account-login-button").addEventListener("click", () => openAuth("login"));
        return;
    }

    area.innerHTML = `
        <button type="button" class="account-avatar-button" id="account-avatar-button" aria-label="Mở tài khoản">${initials(currentUser.name)}</button>
        <div class="account-menu" id="account-menu" hidden>
            <strong class="account-menu-name"></strong>
            <button type="button" data-account-action="orders"><i class="fa-solid fa-box"></i> Đơn hàng</button>
            ${currentUser.role === "admin" ? `<button type="button" data-account-action="admin"><i class="fa-solid fa-gauge-high"></i> Quay lại trang Admin</button>` : ""}
            <button type="button" data-account-action="logout"><i class="fa-solid fa-right-from-bracket"></i> Đăng xuất</button>
        </div>
    `;
    area.querySelector(".account-menu-name").textContent = currentUser.name;
    const avatar = area.querySelector("#account-avatar-button");
    const menu = area.querySelector("#account-menu");
    avatar.addEventListener("click", event => {
        event.stopPropagation();
        menu.hidden = !menu.hidden;
    });
    menu.addEventListener("click", event => {
        const actionButton = event.target.closest("[data-account-action]");
        if (!actionButton) return;
        const action = actionButton.dataset.accountAction;
        menu.hidden = true;
        if (action === "logout") logout();
        else if (action === "admin") window.location.href = "admin.html";
        else if (action === "orders") window.location.href = "orders.html";
        else showAccountPanel(action);
    });
}

function showAccountPanel(type) {
    const title = document.getElementById("account-panel-title");
    const body = document.getElementById("account-panel-body");
    title.textContent = type === "orders" ? "Đơn hàng của bạn" : "Sản phẩm yêu thích";

    if (type === "orders") {
        const orders = readStorage(`${ORDERS_KEY}_${currentUser.id}`, []);
        let ordersChanged = false;
        orders.forEach((order, index) => {
            if (!order.orderCode) {
                order.orderCode = `ORD-${currentUser.id}-${index + 1}`;
                ordersChanged = true;
            }
            if (!order.status) {
                order.status = "pending";
                ordersChanged = true;
            }
        });
        if (ordersChanged) writeStorage(`${ORDERS_KEY}_${currentUser.id}`, orders);
        body.innerHTML = orders.length
            ? orders.map((order, index) => `<a class="account-list-item account-order-link" href="order-detail.html?index=${index}"><strong>${order.orderCode || `ORD-${index + 1}`} · ${new Date(order.createdAt).toLocaleDateString("vi-VN")}</strong><span>${formatOrderStatus(order.status)} · ${formatAccountPrice(order.total)} · ${order.products.length} sản phẩm</span><small>Xem chi tiết đơn hàng <i class="fa-solid fa-arrow-right"></i></small></a>`).join("")
            : `<div class="account-empty"><i class="fa-solid fa-box-open"></i><p>Bạn chưa có đơn hàng nào.</p></div>`;
    } else {
        const favorites = getFavorites().map(id => products.find(product => product.id === id)).filter(Boolean);
        body.innerHTML = favorites.length
            ? favorites.map(product => `<div class="account-list-item"><strong>${product.name}</strong><span>${formatAccountPrice(product.price)}</span></div>`).join("")
            : `<div class="account-empty"><i class="fa-regular fa-heart"></i><p>Bạn chưa có sản phẩm yêu thích.</p></div>`;
    }

    bootstrap.Modal.getOrCreateInstance(document.getElementById("accountPanelModal")).show();
}

function formatOrderStatus(status) {
    return { pending: "Chờ xác nhận", confirmed: "Đã xác nhận", shipping: "Đang giao", delivered: "Đã giao", completed: "Đã hoàn thành", received: "Đã nhận hàng", cancelled: "Đã hủy" }[status] || "Chờ xác nhận";
}

function updateOrderStatus(index, status) {
    const key = `${ORDERS_KEY}_${currentUser.id}`;
    const orders = readStorage(key, []);
    if (!orders[index]) return;
    orders[index].status = status;
    writeStorage(key, orders);
    showAccountPanel("orders");
}

function formatAccountPrice(price) {
    return `${price.toLocaleString("vi-VN")} ₫`;
}

function getRegisterValidationError() {
    const email = document.getElementById("register-email").value.trim();
    const password = document.getElementById("register-password").value;
    const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
    const commonEmailDomains = [
        "gmail.com",
        "yahoo.com",
        "outlook.com",
        "hotmail.com",
        "icloud.com"
    ];

    if (!email) return "Vui lòng nhập email.";
    if (!emailPattern.test(email)) {
        return "Email chưa đúng định dạng. Hãy nhập dạng tenban@gmail.com.";
    }

    const domain = email.split("@").pop().toLowerCase();
    if (domain === "gamiil.com") {
        return "Tên miền gamiil.com có thể bị gõ nhầm. Bạn có muốn dùng gmail.com không?";
    }
    if (!commonEmailDomains.includes(domain)) {
        return "Tên miền email chưa hợp lệ. Hãy kiểm tra phần sau @, ví dụ gmail.com.";
    }

    if (password.length < 8) {
        return "Mật khẩu phải có ít nhất 8 ký tự.";
    }
    if (!/[A-Za-z]/.test(password)) {
        return "Mật khẩu phải có ít nhất 1 chữ cái.";
    }
    if (!/[0-9]/.test(password)) {
        return "Mật khẩu phải có ít nhất 1 chữ số.";
    }

    return "";
}

function logout() {
    currentUser = null;
    localStorage.removeItem(CURRENT_USER_KEY);
    renderAccountArea();
    updateFavoriteButtons();
}

function updateFavoriteButtons() {
    const favorites = getFavorites();
    document.querySelectorAll(".favorite-button").forEach(button => {
        const isFavorite = favorites.includes(Number(button.dataset.productId));
        button.classList.toggle("is-favorite", isFavorite);
        button.innerHTML = `<i class="fa-${isFavorite ? "solid" : "regular"} fa-heart"></i>`;
        button.setAttribute("aria-label", isFavorite ? "Xóa khỏi yêu thích" : "Thêm vào yêu thích");
    });
}

function saveCurrentOrder(order) {
    if (!currentUser) return;
    const orders = readStorage(`${ORDERS_KEY}_${currentUser.id}`, []);
    orders.unshift({ ...order, orderCode: order.orderCode || `ORD-${Date.now()}`, status: "pending", createdAt: new Date().toISOString(), userId: currentUser.id });
    writeStorage(`${ORDERS_KEY}_${currentUser.id}`, orders);
}

ensureAccountModal();

document.querySelectorAll(".auth-tab").forEach(tab => {
    tab.addEventListener("click", () => setAuthMode(tab.dataset.authMode));
});

document.getElementById("auth-login-form").addEventListener("submit", event => {
    event.preventDefault();
    const identity = document.getElementById("login-email").value.trim().toLowerCase();
    const password = document.getElementById("login-password").value;
    const admin = ADMIN_ACCOUNTS.find(item => item.username === identity && item.password === password);
    if (admin) {
        currentUser = { id: admin.id, name: admin.name, username: admin.username, role: "admin" };
        writeStorage(CURRENT_USER_KEY, currentUser);
        renderAccountArea();
        bootstrap.Modal.getOrCreateInstance(document.getElementById("authModal")).hide();
        window.location.href = "admin.html";
        return;
    }

    const account = readStorage(ACCOUNT_KEY, []).find(item => item.email === identity && item.password === password);
    if (!account) {
        document.getElementById("auth-message").textContent = "Email hoặc mật khẩu chưa đúng.";
        return;
    }

    currentUser = { id: account.id, name: account.name, email: account.email };
    writeStorage(CURRENT_USER_KEY, currentUser);
    renderAccountArea();
    updateFavoriteButtons();
    bootstrap.Modal.getOrCreateInstance(document.getElementById("authModal")).hide();
});

document.getElementById("auth-register-form").addEventListener("submit", event => {
    event.preventDefault();
    const name = document.getElementById("register-name").value.trim();
    const email = document.getElementById("register-email").value.trim().toLowerCase();
    const password = document.getElementById("register-password").value;
    const accounts = readStorage(ACCOUNT_KEY, []);
    const validationError = getRegisterValidationError();

    if (validationError) {
        document.getElementById("auth-message").textContent = validationError;
        return;
    }

    if (accounts.some(account => account.email === email)) {
        document.getElementById("auth-message").textContent = "Email này đã được đăng ký.";
        return;
    }

    const account = { id: Date.now(), name, email, password };
    accounts.push(account);
    writeStorage(ACCOUNT_KEY, accounts);
    currentUser = { id: account.id, name: account.name, email: account.email };
    writeStorage(CURRENT_USER_KEY, currentUser);
    renderAccountArea();
    updateFavoriteButtons();
    bootstrap.Modal.getOrCreateInstance(document.getElementById("authModal")).hide();
});

document.querySelectorAll("#auth-register-form input").forEach(input => {
    input.addEventListener("input", () => {
        const error = getRegisterValidationError();
        document.getElementById("auth-message").textContent = error;
    });
});

document.addEventListener("click", event => {
    if (!event.target.closest(".account-area")) {
        document.querySelectorAll(".account-menu").forEach(menu => { menu.hidden = true; });
    }
});

document.addEventListener("click", event => {
    const receivedButton = event.target.closest(".account-received-button");
    if (!receivedButton || !currentUser) return;
    updateOrderStatus(Number(receivedButton.dataset.orderIndex), "received");
});

window.saveCurrentOrder = saveCurrentOrder;
window.isUserLoggedIn = () => Boolean(currentUser);
renderAccountArea();
updateFavoriteButtons();
