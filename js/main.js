(() => {
    const config = window.YUMANA_SITE_CONFIG || {};
    const product = config.product || {};
    const social = config.social || {};
    const legal = config.legal || {};

    const menuButton = document.querySelector("[data-menu-button]");
    const menu = document.querySelector("[data-menu]");
    const currentYear = document.querySelector("[data-current-year]");

    if (currentYear) {
        currentYear.textContent = String(new Date().getFullYear());
    }

    const formatPrice = (value, currency) => {
        const numericValue = Number(value);
        if (!Number.isFinite(numericValue)) {
            return "";
        }

        try {
            return new Intl.NumberFormat("es-EC", {
                style: "currency",
                currency: currency || "USD"
            }).format(numericValue);
        } catch {
            return `$${numericValue.toFixed(2)}`;
        }
    };

    document.querySelectorAll("[data-product-name]").forEach((element) => {
        if (product.name) {
            element.textContent = product.name;
        }
    });

    document.querySelectorAll("[data-product-price]").forEach((element) => {
        const formattedPrice = formatPrice(product.price, product.currency);
        if (formattedPrice) {
            element.textContent = formattedPrice;
        }
    });

    document.querySelectorAll("[data-purchase-link]").forEach((link) => {
        if (product.purchaseUrl) {
            link.href = product.purchaseUrl;
            link.removeAttribute("aria-disabled");
            link.classList.remove("is-disabled");
        } else {
            link.href = "#comprar";
            link.setAttribute("aria-disabled", "true");
            link.classList.add("is-disabled");
            link.addEventListener("click", (event) => event.preventDefault());
        }
    });

    const configureOptionalLink = (selector, url) => {
        document.querySelectorAll(selector).forEach((link) => {
            if (url) {
                link.href = url;
                link.hidden = false;
            } else {
                link.hidden = true;
            }
        });
    };

    configureOptionalLink("[data-instagram-link]", social.instagramUrl);
    configureOptionalLink("[data-tiktok-link]", social.tiktokUrl);
    configureOptionalLink("[data-privacy-link]", legal.privacyUrl);
    configureOptionalLink("[data-terms-link]", legal.termsUrl);
    configureOptionalLink("[data-shipping-link]", legal.shippingUrl);

    if (!menuButton || !menu) {
        return;
    }

    const closeMenu = () => {
        menuButton.setAttribute("aria-expanded", "false");
        menuButton.setAttribute("aria-label", "Abrir menú");
        menu.classList.remove("is-open");
        document.body.classList.remove("menu-open");
    };

    const openMenu = () => {
        menuButton.setAttribute("aria-expanded", "true");
        menuButton.setAttribute("aria-label", "Cerrar menú");
        menu.classList.add("is-open");
        document.body.classList.add("menu-open");
    };

    menuButton.addEventListener("click", () => {
        const isOpen = menuButton.getAttribute("aria-expanded") === "true";
        if (isOpen) {
            closeMenu();
        } else {
            openMenu();
        }
    });

    menu.querySelectorAll("a").forEach((link) => {
        link.addEventListener("click", closeMenu);
    });

    document.addEventListener("keydown", (event) => {
        if (event.key === "Escape") {
            closeMenu();
            menuButton.focus();
        }
    });

    window.addEventListener("resize", () => {
        if (window.matchMedia("(min-width: 901px)").matches) {
            closeMenu();
        }
    });
})();
