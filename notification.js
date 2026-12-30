window.showNotification = function showNotification(message) {
    const toastElement = document.getElementById("cart-toast");
    if (!toastElement || typeof bootstrap === "undefined") return;

    toastElement.querySelector(".toast-body").textContent = message;
    const progress = toastElement.querySelector(".toast-progress");
    if (progress) {
        progress.classList.remove("progress-running");
        void progress.offsetWidth;
        progress.classList.add("progress-running");
    }
    bootstrap.Toast.getOrCreateInstance(toastElement, { delay: 3000 }).show();
};
