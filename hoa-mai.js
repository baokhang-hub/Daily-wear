(function () {
    const STORAGE_KEY = "dailywear_mai_enabled";
    const layer = document.createElement("div");
    layer.className = "mai-fall-layer";
    layer.setAttribute("aria-hidden", "true");

    function getPetalCount() {
        if (window.innerWidth <= 576) return 32;
        if (window.innerWidth <= 1200) return 56;
        return 78;
    }

    function createPetals() {
        const petalCount = getPetalCount();
        layer.replaceChildren();

        for (let index = 0; index < petalCount; index += 1) {
        const petal = document.createElement("span");
        petal.className = "mai-petal";
        petal.textContent = "✿";
        petal.style.left = `${Math.random() * 100}%`;
        petal.style.fontSize = `${.65 + Math.random() * .75}rem`;
        petal.style.animationDuration = `${7 + Math.random() * 9}s`;
        petal.style.animationDelay = `${-Math.random() * 16}s`;
        petal.style.setProperty("--mai-drift", `${-70 + Math.random() * 140}px`);
        layer.appendChild(petal);
        }
    }

    createPetals();
    let lastPetalCount = getPetalCount();
    window.addEventListener("resize", () => {
        const nextPetalCount = getPetalCount();
        if (nextPetalCount !== lastPetalCount) {
            lastPetalCount = nextPetalCount;
            createPetals();
        }
    }, { passive: true });

    const button = document.createElement("button");
    button.type = "button";
    button.className = "mai-toggle-button";
    button.setAttribute("aria-pressed", "false");
    document.body.append(layer, button);

    let backToTopButton = document.getElementById("back-to-top");
    if (!backToTopButton) {
        backToTopButton = document.createElement("button");
        backToTopButton.type = "button";
        backToTopButton.id = "back-to-top";
        backToTopButton.className = "back-to-top";
        backToTopButton.setAttribute("aria-label", "Lên đầu trang");
        backToTopButton.title = "Lên đầu trang";
        backToTopButton.textContent = "↑";
        document.body.appendChild(backToTopButton);
        backToTopButton.addEventListener("click", () => {
            window.scrollTo({ top: 0, behavior: "smooth" });
        });
        window.addEventListener("scroll", () => {
            backToTopButton.classList.toggle("is-visible", window.scrollY > 360);
        }, { passive: true });
    }
    if (backToTopButton.parentElement !== document.body) {
        document.body.appendChild(backToTopButton);
    }

    function setEnabled(enabled) {
        layer.hidden = !enabled;
        button.setAttribute("aria-pressed", String(enabled));
        button.textContent = enabled ? "🌼 Tắt hoa mai" : "🌼 Bật hoa mai";
        localStorage.setItem(STORAGE_KEY, String(enabled));
    }

    button.addEventListener("click", () => {
        setEnabled(layer.hidden);
    });

    setEnabled(localStorage.getItem(STORAGE_KEY) === "true");
})();
