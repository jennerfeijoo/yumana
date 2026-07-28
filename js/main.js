(() => {
    const config = window.YUMANA_SITE_CONFIG || {};
    const site = config.site || {};
    const product = config.product || {};
    const images = config.images || {};
    const contact = config.contact || {};
    const social = config.social || {};
    const legal = config.legal || {};
    const reviews = Array.isArray(config.reviews) ? config.reviews : [];

    const queryAll = (selector) => Array.from(document.querySelectorAll(selector));

    const setText = (selector, value) => {
        if (value === undefined || value === null || value === "") {
            return;
        }

        queryAll(selector).forEach((element) => {
            element.textContent = String(value);
        });
    };

    const setOptionalText = (textSelector, wrapperSelector, value) => {
        const hasValue = value !== undefined && value !== null && String(value).trim() !== "";

        queryAll(wrapperSelector).forEach((wrapper) => {
            wrapper.hidden = !hasValue;
        });

        if (hasValue) {
            setText(textSelector, value);
        }
    };

    const formatPrice = (value, currency) => {
        const numericValue = Number(value);
        if (!Number.isFinite(numericValue)) {
            return "";
        }

        try {
            return new Intl.NumberFormat(site.locale || "es-EC", {
                style: "currency",
                currency: currency || "USD"
            }).format(numericValue);
        } catch {
            return `$${numericValue.toFixed(2)}`;
        }
    };

    const currentYear = document.querySelector("[data-current-year]");
    if (currentYear) {
        currentYear.textContent = String(new Date().getFullYear());
    }

    setText("[data-product-name]", product.name);

    const formattedPrice = formatPrice(product.price, product.currency);
    if (formattedPrice) {
        setText("[data-product-price]", formattedPrice);
    }

    setOptionalText("[data-product-volume]", "[data-product-volume-wrap]", product.volume);
    setOptionalText("[data-shipping-text]", "[data-shipping-wrap]", product.shippingText);
    setOptionalText("[data-delivery-text]", "[data-delivery-wrap]", product.deliveryText);
    setOptionalText("[data-payment-text]", "[data-payment-wrap]", product.paymentText);

    const purchaseNote = document.querySelector("[data-purchase-note]");
    if (purchaseNote) {
        const commercialDetailsComplete = Boolean(
            product.shippingText && product.deliveryText && product.paymentText
        );
        purchaseNote.hidden = commercialDetailsComplete;
    }

    const patentCard = document.querySelector("[data-patent-card]");
    if (patentCard) {
        if (product.patentText && String(product.patentText).trim()) {
            setText("[data-patent-text]", product.patentText);
            patentCard.hidden = false;
        } else {
            patentCard.hidden = true;
        }
    }

    if (Array.isArray(product.facts) && product.facts.length) {
        const factsContainer = document.querySelector("[data-product-facts]");
        if (factsContainer) {
            factsContainer.replaceChildren();

            product.facts.slice(0, 4).forEach((fact) => {
                if (!fact || !fact.title || !fact.text) {
                    return;
                }

                const article = document.createElement("article");
                const heading = document.createElement("h3");
                const paragraph = document.createElement("p");
                heading.textContent = fact.title;
                paragraph.textContent = fact.text;
                article.append(heading, paragraph);
                factsContainer.append(article);
            });
        }
    }

    const configurePurchaseLinks = () => {
        queryAll("[data-purchase-link]").forEach((link) => {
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
    };

    const configureOptionalLink = (selector, url) => {
        queryAll(selector).forEach((link) => {
            if (url) {
                link.href = url;
                link.hidden = false;
                if (/^https?:\/\//i.test(url)) {
                    link.rel = "noopener noreferrer";
                }
            } else {
                link.hidden = true;
            }
        });
    };

    configurePurchaseLinks();
    configureOptionalLink("[data-instagram-link]", social.instagramUrl);
    configureOptionalLink("[data-tiktok-link]", social.tiktokUrl);
    configureOptionalLink("[data-privacy-link]", legal.privacyUrl);
    configureOptionalLink("[data-terms-link]", legal.termsUrl);
    configureOptionalLink("[data-shipping-link]", legal.shippingUrl);
    configureOptionalLink("[data-contact-link]", contact.url);

    const contactSection = document.querySelector("[data-contact-section]");
    if (contactSection) {
        contactSection.hidden = !contact.url;
    }
    if (contact.label) {
        setText("[data-contact-link]", contact.label);
    }

    const applyImage = (slotSelector, imageSelector, url) => {
        queryAll(slotSelector).forEach((slot) => {
            const image = slot.querySelector(imageSelector);
            const fallback = slot.querySelector("[data-media-fallback]");

            if (!image) {
                return;
            }

            if (url) {
                image.src = url;
                image.hidden = false;
                if (fallback) {
                    fallback.hidden = true;
                }
            } else {
                image.hidden = true;
                if (fallback) {
                    fallback.hidden = false;
                }
            }
        });
    };

    applyImage('[data-media-slot="hero"]', "[data-image-hero]", images.heroUrl);
    applyImage('[data-media-slot="product"]', "[data-image-product]", images.productUrl);

    if (site.url) {
        queryAll("[data-canonical]").forEach((element) => {
            element.href = site.url;
        });
        queryAll("[data-og-url]").forEach((element) => {
            element.content = site.url;
        });
    }

    if (images.socialUrl) {
        queryAll("[data-og-image]").forEach((element) => {
            element.content = images.socialUrl;
        });
    }

    const reviewsSection = document.querySelector("[data-reviews-section]");
    const reviewsContainer = document.querySelector("[data-reviews]");

    if (reviewsSection && reviewsContainer && reviews.length) {
        reviewsContainer.replaceChildren();

        reviews.slice(0, 6).forEach((review) => {
            if (!review || !review.quote || !review.name) {
                return;
            }

            const article = document.createElement("article");
            article.className = "review-card";

            const stars = document.createElement("div");
            stars.className = "review-card__stars";
            stars.setAttribute("aria-label", `${review.rating || 5} de 5 estrellas`);
            stars.textContent = "★".repeat(Math.max(1, Math.min(5, Number(review.rating) || 5)));

            const quote = document.createElement("blockquote");
            quote.textContent = review.quote;

            const footer = document.createElement("footer");
            footer.textContent = review.context ? `${review.name} · ${review.context}` : review.name;

            article.append(stars, quote, footer);
            reviewsContainer.append(article);
        });

        reviewsSection.hidden = reviewsContainer.children.length === 0;
    }

    const resolveAvailability = (value) => {
        const availabilityValues = {
            InStock: "https://schema.org/InStock",
            OutOfStock: "https://schema.org/OutOfStock",
            PreOrder: "https://schema.org/PreOrder",
            BackOrder: "https://schema.org/BackOrder",
            Discontinued: "https://schema.org/Discontinued"
        };

        if (availabilityValues[value]) {
            return availabilityValues[value];
        }

        if (typeof value === "string" && /^https:\/\/schema\.org\//i.test(value)) {
            return value;
        }

        return "";
    };

    const addStructuredData = () => {
        const organization = {
            "@type": "Organization",
            name: "Yumana",
            description: "Proyecto ecuatoriano de bienestar íntimo inspirado en la naturaleza, el cuidado y el autoconocimiento."
        };

        if (site.url) {
            organization.url = site.url;
        }

        const graph = [organization];

        if (product.name) {
            const productData = {
                "@type": "Product",
                name: product.name,
                category: "Higiene íntima",
                brand: {
                    "@type": "Brand",
                    name: "Yumana"
                },
                description: "Gel de higiene íntima a base de agua con cannabis, desarrollado en Ecuador."
            };

            if (images.productUrl) {
                productData.image = [images.productUrl];
            }

            if (formattedPrice && product.purchaseUrl) {
                const offer = {
                    "@type": "Offer",
                    price: Number(product.price),
                    priceCurrency: product.currency || "USD",
                    url: product.purchaseUrl
                };

                const availability = resolveAvailability(product.availability);
                if (availability) {
                    offer.availability = availability;
                }

                productData.offers = offer;
            }

            graph.push(productData);
        }

        const script = document.createElement("script");
        script.type = "application/ld+json";
        script.textContent = JSON.stringify({
            "@context": "https://schema.org",
            "@graph": graph
        });
        document.head.append(script);
    };

    addStructuredData();

    const trackEvent = (name, details = {}) => {
        const payload = {
            event: name,
            ...details
        };

        if (typeof window.gtag === "function") {
            window.gtag("event", name, details);
        }

        window.dispatchEvent(new CustomEvent("yumana:analytics", { detail: payload }));
    };

    queryAll("[data-track]").forEach((element) => {
        element.addEventListener("click", () => {
            trackEvent("cta_click", {
                location: element.dataset.track,
                destination: element.getAttribute("href") || ""
            });
        });
    });

    queryAll(".accordion details").forEach((detail) => {
        detail.addEventListener("toggle", () => {
            if (detail.open) {
                const summary = detail.querySelector("summary");
                trackEvent("faq_open", {
                    question: summary ? summary.textContent.trim() : ""
                });
            }
        });
    });

    const menuButton = document.querySelector("[data-menu-button]");
    const menu = document.querySelector("[data-menu]");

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
        if (window.matchMedia("(min-width: 1001px)").matches) {
            closeMenu();
        }
    });
})();
