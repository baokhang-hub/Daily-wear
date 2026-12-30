const ordersPageUser = JSON.parse(localStorage.getItem("dailywear_current_user") || "null");
const ordersList = document.getElementById("orders-list");
const ordersSearchInput = document.getElementById("orders-search-input");
let selectedOrderStatus = "all";

const ordersStatusLabels = {
    pending: "Chờ xác nhận",
    confirmed: "Đã xác nhận",
    shipping: "Đang giao",
    delivered: "Đã giao",
    completed: "Đã hoàn thành",
    received: "Đã nhận hàng",
    cancelled: "Đã hủy"
};

function ordersPrice(value) {
    return `${Number(value || 0).toLocaleString("vi-VN")} ₫`;
}

function readClientOrders() {
    if (!ordersPageUser) return [];
    try {
        return JSON.parse(localStorage.getItem(`dailywear_orders_${ordersPageUser.id}`) || "[]");
    } catch {
        return [];
    }
}

function displayOrderStatus(status) {
    return ordersStatusLabels[status] || ordersStatusLabels.pending;
}

function renderOrders() {
    const searchTerm = ordersSearchInput.value.trim().toLowerCase();
    const filtered = readClientOrders().map((order, index) => ({ order, index })).filter(({ order }) => {
        const text = `${order.orderCode || ""} ${(order.products || []).map(item => item.name).join(" ")}`.toLowerCase();
        const normalizedStatus = order.status === "delivered" ? "completed" : order.status || "pending";
        return (selectedOrderStatus === "all" || normalizedStatus === selectedOrderStatus || (selectedOrderStatus === "completed" && normalizedStatus === "received")) && text.includes(searchTerm);
    });

    if (!filtered.length) {
        ordersList.innerHTML = `<div class="orders-empty"><i class="fa-solid fa-box-open"></i><p>Chưa có đơn hàng phù hợp.</p></div>`;
        return;
    }

    ordersList.innerHTML = filtered.map(({ order, index }) => {
        const products = Array.isArray(order.products) ? order.products : [];
        const status = order.status || "pending";
        const productsMarkup = products.map(item => `<article class="orders-product"><img src="${item.image || "./logo/logo4.webp"}" alt="${item.name || "Sản phẩm"}"><div><strong class="orders-product-name">${item.name || "Sản phẩm"}</strong><small class="orders-product-meta">${item.color || "Đen"} · Size ${item.size || "S"} · Số lượng: ${item.quantity || 1}</small></div><strong class="orders-product-price">${ordersPrice(Number(item.price || 0) * Number(item.quantity || 1))}</strong></article>`).join("");
        return `<article class="orders-card"><div class="orders-card-header"><div class="orders-card-code"><strong>${order.orderCode || `ORD-${index + 1}`}</strong><span class="orders-card-date">${new Date(order.createdAt).toLocaleDateString("vi-VN")}</span></div><span class="orders-card-status status-${status}">${displayOrderStatus(status)}</span></div><div class="orders-card-products">${productsMarkup}</div><div class="orders-card-footer"><span class="orders-card-total">Tổng tiền: <strong>${ordersPrice(order.total)}</strong></span><a class="btn btn-dark" href="order-detail.html?index=${index}">Xem chi tiết đơn hàng</a></div></article>`;
    }).join("");
}

document.querySelectorAll("#orders-tabs button").forEach(button => button.addEventListener("click", () => {
    selectedOrderStatus = button.dataset.status;
    document.querySelectorAll("#orders-tabs button").forEach(item => item.classList.toggle("active", item === button));
    renderOrders();
}));
ordersSearchInput.addEventListener("input", renderOrders);

if (!ordersPageUser) window.location.replace("index.html");
else renderOrders();
