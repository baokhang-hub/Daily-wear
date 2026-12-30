const backToTopButton = document.getElementById("back-to-top");

if (backToTopButton) {
    const toggleBackToTop = () => {
        backToTopButton.classList.toggle("is-visible", window.scrollY > 360);
    };

    window.addEventListener("scroll", toggleBackToTop, { passive: true });
    toggleBackToTop();

    backToTopButton.addEventListener("click", () => {
        window.scrollTo({ top: 0, behavior: "smooth" });
    });
}
