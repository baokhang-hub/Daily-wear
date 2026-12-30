const orderDetailUser = JSON.parse(localStorage.getItem("dailywear_current_user") || "null");
const orderDetailContent = document.getElementById("order-detail-content");

const orderDetailStatusLabels = {
    pending: "Chờ xác nhận",
    confirmed: "Đã xác nhận",
    shipping: "Đang giao",
    delivered: "Đã giao",
    completed: "Đã hoàn thành",
    received: "Đã nhận hàng",
    cancelled: "Đã hủy"
};

function orderDetailPrice(value) {
    return `${Number(value || 0).toLocaleString("vi-VN")} ₫`;
}

function getOrderFromUrl() {
    const index = Number(new URLSearchParams(window.location.search).get("index"));
    if (!orderDetailUser || !Number.isInteger(index) || index < 0) return null;
    try {
        const orders = JSON.parse(localStorage.getItem(`dailywear_orders_${orderDetailUser.id}`) || "[]");
        return { order: orders[index], index, orders };
    } catch {
        return null;
    }
}

function renderProgress(status) {
    if (status === "cancelled") return `<div class="order-cancelled"><i class="fa-solid fa-circle-xmark"></i> Đơn hàng đã bị hủy.</div>`;
    const normalized = status === "delivered" ? "completed" : status;
    const steps = [
        ["pending", "Chờ xác nhận", "fa-clipboard-check"],
        ["confirmed", "Đã xác nhận", "fa-box"],
        ["shipping", "Đang giao", "fa-truck-fast"],
        ["completed", status === "received" ? "Đã nhận hàng" : "Đã hoàn thành", "fa-circle-check"]
    ];
    const currentIndex = steps.findIndex(step => step[0] === normalized);
    return `<div class="order-progress" aria-label="Tiến trình đơn hàng">${steps.map((step, index) => `<div class="order-progress-step ${index < currentIndex ? "done" : ""} ${index === currentIndex ? "current" : ""}"><i class="fa-solid ${step[2]}" aria-hidden="true"></i><span>${step[1]}</span></div>`).join("")}</div>`;
}

function saveReceivedOrder(orderData) {
    orderData.order.status = "received";
    orderData.orders[orderData.index] = orderData.order;
    localStorage.setItem(`dailywear_orders_${orderDetailUser.id}`, JSON.stringify(orderData.orders));
    renderOrderDetail();
}

function renderOrderDetail() {
    const orderData = getOrderFromUrl();
    if (!orderData?.order) {
        orderDetailContent.innerHTML = `<div class="order-detail-card order-empty"><i class="fa-solid fa-box-open fa-2x"></i><p>Không tìm thấy đơn hàng.</p><a class="btn btn-dark" href="index.html">Về trang chủ</a></div>`;
        return;
    }
    const { order } = orderData;
    const products = Array.isArray(order.products) ? order.products : [];
    const status = order.status || "pending";
    const productMarkup = products.map(item => `<article class="order-product-item"><img src="${item.image || "./logo/logo4.webp"}" alt="${item.name || "Sản phẩm"}"><div><strong>${item.name || "Sản phẩm"}</strong><small>${item.color || "Đen"} · Size ${item.size || "S"} · Số lượng: ${item.quantity || 1}</small></div><strong>${orderDetailPrice(Number(item.price || 0) * Number(item.quantity || 1))}</strong></article>`).join("");
    orderDetailContent.innerHTML = `<section class="order-detail-card"><div class="order-detail-top"><div><h1>Chi tiết đơn hàng</h1><p class="order-detail-meta"><strong>${order.orderCode || "Chưa có mã"}</strong> · Đặt ngày ${new Date(order.createdAt).toLocaleDateString("vi-VN")}</p></div><span class="order-current-status">${orderDetailStatusLabels[status] || "Chờ xác nhận"}</span></div>${renderProgress(status)}<div class="order-detail-grid"><section class="order-detail-section"><h2>Sản phẩm đã đặt (${products.length})</h2><div class="order-products-scroll">${productMarkup || `<p class="order-empty">Không có sản phẩm.</p>`}</div><div class="order-total"><span>Tổng thanh toán</span><strong>${orderDetailPrice(order.total)}</strong></div></section><section class="order-detail-section"><h2>Thông tin nhận hàng</h2><div class="order-customer-info"><span><b>Khách hàng</b>${order.customer?.name || orderDetailUser.name || ""}</span><span><b>Số điện thoại</b>${order.customer?.phone || "Chưa cập nhật"}</span><span><b>Địa chỉ</b>${order.customer?.address || "Chưa cập nhật"}</span><span><b>Thanh toán</b>${order.customer?.payment || "Thanh toán khi nhận hàng"}</span></div>${status === "delivered" ? `<button type="button" class="btn btn-dark order-received-button">Đã nhận được hàng</button>` : ""}</section></div></section>`;
    const receivedButton = orderDetailContent.querySelector(".order-received-button");
    if (receivedButton) receivedButton.addEventListener("click", () => saveReceivedOrder(orderData));
}

if (!orderDetailUser) window.location.replace("index.html");
else renderOrderDetail();
