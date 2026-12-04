const menuToggle = document.querySelector(".menu-toggle");
const navLinks = document.querySelector(".site-nav");

if (menuToggle && navLinks) {
    const setMenuOpen = isOpen => {
        navLinks.classList.toggle("open", isOpen);
        menuToggle.setAttribute("aria-expanded", String(isOpen));
        menuToggle.setAttribute("aria-label", isOpen ? "Close navigation menu" : "Open navigation menu");
        menuToggle.innerHTML = "<span></span><span></span>";
    };

    menuToggle.addEventListener("click", () => {
        setMenuOpen(!navLinks.classList.contains("open"));
    });

    navLinks.querySelectorAll("a").forEach(link => {
        link.addEventListener("click", () => setMenuOpen(false));
    });

    document.addEventListener("keydown", event => {
        if (event.key === "Escape") setMenuOpen(false);
    });

    document.addEventListener("click", event => {
        if (!navLinks.contains(event.target) && !menuToggle.contains(event.target)) setMenuOpen(false);
    });
}

document.querySelectorAll('a[href^="#"]').forEach(link => {
    link.addEventListener("click", event => {
        const target = document.querySelector(link.getAttribute("href"));
        if (target) {
            event.preventDefault();
            target.scrollIntoView({ behavior: "smooth", block: "start" });
        }
    });
});

const featureDetails = {
    camera: {
        label: "CAMERA / 01",
        title: "Three 50MP cameras. More to explore.",
        description: "Capture every moment in stunning detail with a 50MP OIS main camera, 50MP ultrawide and 50MP telephoto lens. From breathtaking landscapes to close-up portraits, explore every perspective with exceptional clarity, rich colours and impressive depth."
    },
    display: {
        label: "DISPLAY / 02",
        title: "2K clarity,165Hz motion.",
        description: "Experience incredible clarity with a 2K AMOLED display and a smooth 165Hz refresh rate. Enjoy vibrant colours, deeper contrast and fluid motion across every scroll, swipe and frame. Whether gaming or streaming, every moment feels more immersive."
    },
    performance: {
        label: "PERFORMANCE / 03",
        title: "Dual-chip,Full-throttle performance",
        description: "Built around Snapdragon 8 Elite Gen 6 and the dedicated iQOO Q4 chip, the iQOO 16 is engineered for demanding games and intensive multitasking. Experience responsive controls, powerful processing and smooth performance when every millisecond matters."
    },
    battery: {
        label: "BATTERY / 04",
        title: "Big power, with a market note.",
        description: "A massive 8,400mAh battery is designed to keep you going through long gaming sessions, streaming marathons and busy days. With 100W wired and 40W wireless charging, getting back to full power feels quicker and more convenient."
    }
};

const originosImage = document.querySelector(".originos-visual img");
if (originosImage) {
    const showOriginosFallback = () => {
        originosImage.closest(".originos-visual")?.classList.add("image-unavailable");
        originosImage.hidden = true;
    };
    originosImage.addEventListener("error", showOriginosFallback);
    if (originosImage.complete && originosImage.naturalWidth === 0) showOriginosFallback();
}

const explorerPanel = document.querySelector(".explorer-panel");
const featureKicker = document.querySelector("#feature-kicker");
const featureTitle = document.querySelector("#feature-title");
const featureDescription = document.querySelector("#feature-description");
const featureButtons = document.querySelectorAll("[data-feature]");

// Keep the processor showcase polished when a supplied image file is unavailable.
document.querySelectorAll(".processor-visuals img").forEach(image => {
    const showFallback = () => {
        const figure = image.closest("figure");
        if (!figure) return;
        figure.dataset.fallbackLabel = figure.querySelector("figcaption")?.textContent || "PROCESSOR DETAIL";
        figure.classList.add("image-unavailable");
        image.alt = "";
        image.hidden = true;
    };

    image.addEventListener("error", showFallback);
    if (image.complete && image.naturalWidth === 0) showFallback();
});

featureButtons.forEach(button => {
    button.addEventListener("click", () => {
        const feature = featureDetails[button.dataset.feature];
        if (!feature) return;

        featureButtons.forEach(item => {
            const selected = item.dataset.feature === button.dataset.feature;
            item.classList.toggle("is-active", selected);
            item.setAttribute("aria-pressed", String(selected));
        });

        explorerPanel?.classList.add("is-changing");
        window.setTimeout(() => {
            if (featureKicker) featureKicker.textContent = feature.label;
            if (featureTitle) featureTitle.textContent = feature.title;
            if (featureDescription) featureDescription.textContent = feature.description;
            explorerPanel?.classList.remove("is-changing");
        }, 140);
    });
});

const brightnessSlider = document.querySelector("#brightness-slider");
const brightnessPreview = document.querySelector("#display-preview");
const brightnessValue = document.querySelector("#brightness-value");
const displayNits = document.querySelector("#display-nits");
const displayClock = document.querySelector("#display-clock");

const updateDisplayReadout = () => {
    if (!brightnessSlider) return;
    const value = Number(brightnessSlider.value);
    brightnessSlider.style.setProperty("--brightness-level", `${value}%`);
    if (brightnessPreview) {
        brightnessPreview.style.setProperty("--preview-brightness", String(value / 100));
        brightnessPreview.setAttribute("aria-label", `Illustrative display preview at ${value}% brightness`);
    }
    if (brightnessValue) brightnessValue.value = `${value}%`;
    if (displayNits) {
        const simulatedNits = Math.round(1000 + ((value - 15) / 85) * 9000);
        displayNits.textContent = simulatedNits.toLocaleString();
    }
};

brightnessSlider?.addEventListener("input", updateDisplayReadout);
updateDisplayReadout();

const updateDisplayClock = () => {
    if (displayClock) {
        displayClock.textContent = new Intl.DateTimeFormat(undefined, {
            hour: "2-digit",
            minute: "2-digit",
            hour12: false
        }).format(new Date());
    }
};
updateDisplayClock();
window.setInterval(updateDisplayClock, 1000);

const refreshGauge = document.querySelector("#refresh-gauge");
const refreshValue = document.querySelector("#refresh-value");

if (refreshGauge && refreshValue) {
    const maxRefresh = 165;
    const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    const updateRefresh = value => {
        const roundedValue = Math.round(value);
        const progress = `${(roundedValue / maxRefresh) * 100}%`;

        refreshValue.textContent = String(roundedValue);
        refreshGauge.style.setProperty("--refresh-progress", progress);
        refreshGauge.setAttribute("aria-valuenow", String(roundedValue));
    };

    const refreshFill = document.querySelector("#refresh-meter-fill");
    let refreshTimer;

    const startRefreshAnimation = () => {
        if (reduceMotion || refreshTimer) return;
        const startedAt = performance.now();
        refreshTimer = window.setInterval(() => {
            const phase = (performance.now() - startedAt) / 1250;
            const value = 132 + Math.round((Math.sin(phase) + 1) * 16.5);
            updateRefresh(value);
            if (refreshFill) refreshFill.style.width = `${(value / maxRefresh) * 100}%`;
        }, 100);
    };

    if (reduceMotion) {
        updateRefresh(maxRefresh);
        if (refreshFill) refreshFill.style.width = "100%";
    } else if ("IntersectionObserver" in window) {
        const refreshObserver = new IntersectionObserver(entries => {
            if (entries.some(entry => entry.isIntersecting)) startRefreshAnimation();
            else if (refreshTimer) {
                window.clearInterval(refreshTimer);
                refreshTimer = null;
            }
        }, { threshold: 0.2 });
        refreshObserver.observe(refreshGauge);
    } else {
        startRefreshAnimation();
    }
}

const refreshGaugeStyle = document.createElement("style");
refreshGaugeStyle.textContent =
    "#display-gpu .refresh-gauge { transition: background 80ms linear; }";
document.head.append(refreshGaugeStyle);

const gpuChip = document.querySelector("#gpu-chip");
const socSelectButtons = document.querySelectorAll("[data-soc-select]");
const socPartButtons = document.querySelectorAll("[data-soc-part]");
const socStatus = document.querySelector("#gpu-status");
const socPanel = {
    role: document.querySelector("#soc-role"),
    title: document.querySelector("#soc-info-title"),
    description: document.querySelector("#soc-description"),
    first: document.querySelector("#soc-highlight-one"),
    firstLabel: document.querySelector("#soc-highlight-label-one"),
    second: document.querySelector("#soc-highlight-two"),
    secondLabel: document.querySelector("#soc-highlight-label-two")
};
const socDetails = {
    cpu: {
        status: "CPU SELECTED", role: "GENERAL-PURPOSE COMPUTE", name: "CPU", fullName: "Central Processing Unit",
        description: "Coordinates operating-system tasks and everyday app workloads, keeping the whole experience responsive.",
        first: "FAST", firstLabel: "task switching", second: "MULTI", secondLabel: "workload orchestration"
    },
    gpu: {
        status: "GPU SELECTED", role: "PARALLEL GRAPHICS ENGINE", name: "GPU", fullName: "Graphics Processing Unit",
        description: "Handles parallel visual work for smooth interfaces, detailed game worlds and advanced real-time rendering effects.",
        first: "165Hz", firstLabel: "illustrative display target", second: "REAL-TIME", secondLabel: "graphics workloads"
    },
    npu: {
        status: "NPU SELECTED", role: "ON-DEVICE AI ACCELERATOR", name: "NPU", fullName: "Neural Processing Unit",
        description: "Accelerates supported AI tasks on device, from image understanding to intelligent features, with efficient dedicated processing.",
        first: "ON-DEVICE", firstLabel: "AI task acceleration", second: "LOW-LATENCY", secondLabel: "inference workloads"
    }
};

function selectSocComponent(component) {
    const detail = socDetails[component];
    if (!detail) return;
    gpuChip?.setAttribute("data-selected", component);
    if (socStatus) socStatus.textContent = detail.status;
    socSelectButtons.forEach(button => {
        const selected = button.dataset.socSelect === component;
        button.classList.toggle("is-active", selected);
        button.setAttribute("aria-pressed", String(selected));
    });
    socPartButtons.forEach(button => {
        const selected = button.dataset.socPart === component;
        button.classList.toggle("is-active", selected);
        button.setAttribute("aria-pressed", String(selected));
    });
    if (socPanel.role) socPanel.role.textContent = detail.role;
    if (socPanel.title) socPanel.title.innerHTML = `${detail.name} <span>${detail.fullName}</span>`;
    if (socPanel.description) socPanel.description.textContent = detail.description;
    if (socPanel.first) socPanel.first.textContent = detail.first;
    if (socPanel.firstLabel) socPanel.firstLabel.textContent = detail.firstLabel;
    if (socPanel.second) socPanel.second.textContent = detail.second;
    if (socPanel.secondLabel) socPanel.secondLabel.textContent = detail.secondLabel;
}

socSelectButtons.forEach(button => button.addEventListener("click", () => selectSocComponent(button.dataset.socSelect)));
socPartButtons.forEach(button => button.addEventListener("click", () => selectSocComponent(button.dataset.socPart)));

const socMeters = Array.from(document.querySelectorAll("[data-meter]"));
if (socMeters.length) {
    const reduceSocMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    let meterTimer;
    const updateSocMeters = () => {
        const time = performance.now() / 1000;
        socMeters.forEach((meter, index) => {
            const value = Math.round(48 + ((Math.sin(time * (1.1 + index * .17) + index * 2) + 1) * 24));
            meter.style.setProperty("--meter-level", `${value}%`);
            meter.setAttribute("role", "meter");
            meter.setAttribute("aria-label", `${meter.dataset.meter.toUpperCase()} illustrative simulated load`);
            meter.setAttribute("aria-valuemin", "0");
            meter.setAttribute("aria-valuemax", "100");
            meter.setAttribute("aria-valuenow", String(value));
            const valueLabel = meter.parentElement?.querySelector("b");
            if (valueLabel) valueLabel.textContent = `${value}%`;
        });
    };
    const startSocMeters = () => {
        if (meterTimer || reduceSocMotion) return;
        updateSocMeters();
        meterTimer = window.setInterval(updateSocMeters, 140);
    };
    if (reduceSocMotion) updateSocMeters();
    else if ("IntersectionObserver" in window) {
        const socObserver = new IntersectionObserver(entries => {
            if (entries.some(entry => entry.isIntersecting)) startSocMeters();
            else if (meterTimer) {
                window.clearInterval(meterTimer);
                meterTimer = null;
            }
        }, { threshold: 0.1 });
        const die = document.querySelector(".soc-die");
        if (die) socObserver.observe(die);
    } else startSocMeters();
}

const galleryCards = Array.from(document.querySelectorAll(".gallery-card"));
const lightbox = document.querySelector(".lightbox");
const lightboxImage = document.querySelector(".lightbox-image");
const lightboxCaption = document.querySelector(".lightbox-caption");
const lightboxCount = document.querySelector(".lightbox-count");
let currentImageIndex = 0;

function showGalleryImage(index) {
    if (!galleryCards.length || !lightboxImage) return;
    currentImageIndex = (index + galleryCards.length) % galleryCards.length;
    const card = galleryCards[currentImageIndex];
    const image = card.querySelector("img");
    const caption = card.querySelector("figcaption");
    lightboxImage.src = image.src;
    lightboxImage.alt = image.alt;
    if (lightboxCaption) lightboxCaption.textContent = caption?.textContent ?? image.alt;
    if (lightboxCount) lightboxCount.textContent = `${currentImageIndex + 1} / ${galleryCards.length}`;
}

galleryCards.forEach((card, index) => {
    card.setAttribute("tabindex", "0");
    card.setAttribute("role", "button");
    card.setAttribute("aria-label", `View image ${index + 1}: ${card.querySelector("figcaption")?.textContent ?? "Gallery image"}`);
    const open = () => {
        showGalleryImage(index);
        lightbox?.showModal();
    };
    card.addEventListener("click", open);
    card.addEventListener("keydown", event => {
        if (event.key === "Enter" || event.key === " ") {
            event.preventDefault();
            open();
        }
    });
});

document.querySelector(".lightbox-close")?.addEventListener("click", () => lightbox?.close());
document.querySelector(".lightbox-prev")?.addEventListener("click", () => showGalleryImage(currentImageIndex - 1));
document.querySelector(".lightbox-next")?.addEventListener("click", () => showGalleryImage(currentImageIndex + 1));
lightbox?.addEventListener("click", event => {
    if (event.target === lightbox) lightbox.close();
});
lightbox?.addEventListener("keydown", event => {
    if (event.key === "ArrowLeft") showGalleryImage(currentImageIndex - 1);
    if (event.key === "ArrowRight") showGalleryImage(currentImageIndex + 1);
});

document.querySelector(".copy-specs")?.addEventListener("click", async event => {
    const button = event.currentTarget;
    const specs = Array.from(document.querySelectorAll(".spec-grid article"))
        .map(card => `${card.querySelector("h3")?.textContent.trim()}: ${card.querySelector("p")?.textContent.trim()}`)
        .join("\n");
    try {
        await navigator.clipboard.writeText(specs);
        button.classList.add("is-copied");
        button.innerHTML = 'Details copied <span aria-hidden="true">✓</span>';
        window.setTimeout(() => {
            button.classList.remove("is-copied");
            button.innerHTML = 'Copy details <span aria-hidden="true">↗</span>';
        }, 1800);
    } catch {
        button.textContent = "Copy unavailable in this browser";
    }
});

const specFilters = document.querySelectorAll(".spec-filter");
const specRows = Array.from(document.querySelectorAll(".spec-grid article"));
const specResults = document.querySelector(".spec-results");
specFilters.forEach(filter => {
    filter.addEventListener("click", () => {
        const category = filter.dataset.specFilter;
        let visibleCount = 0;
        specFilters.forEach(button => {
            const selected = button === filter;
            button.classList.toggle("is-active", selected);
            button.setAttribute("aria-pressed", String(selected));
        });
        specRows.forEach(row => {
            const visible = category === "all" || row.dataset.category === category;
            row.hidden = !visible;
            if (visible) visibleCount += 1;
        });
        if (specResults) {
            specResults.textContent = category === "all"
                ? `Showing all ${visibleCount} specifications`
                : `Showing ${visibleCount} ${filter.textContent.trim().toLowerCase()} specifications`;
        }
    });
});

const progressBar = document.querySelector(".reading-line span");
const backToTop = document.querySelector(".back-to-top");
function updateScrollUI() {
    const scrollable = document.documentElement.scrollHeight - window.innerHeight;
    const progress = scrollable > 0 ? Math.min(1, Math.max(0, window.scrollY / scrollable)) : 0;
    if (progressBar) progressBar.style.transform = `scaleX(${progress})`;
    backToTop?.classList.toggle("is-visible", window.scrollY > 500);
}
window.addEventListener("scroll", updateScrollUI, { passive: true });
updateScrollUI();
backToTop?.addEventListener("click", () => window.scrollTo({ top: 0, behavior: "smooth" }));

const revealItems = document.querySelectorAll(".site-header, .hero, .ticker, main > section, .site-footer > *, .gallery-card, .spec-card, .display-info > div, .camera-content, .showcase-card, .spec-list-heading, .table-container > div");
if ("IntersectionObserver" in window) {
    const revealObserver = new IntersectionObserver(entries => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                entry.target.classList.add("is-visible");
                revealObserver.unobserve(entry.target);
            }
        });
    }, { threshold: 0.12 });

    revealItems.forEach(item => {
        item.classList.add("reveal");
        revealObserver.observe(item);
    });
}
