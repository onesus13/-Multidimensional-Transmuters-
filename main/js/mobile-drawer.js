(function() {
    if (window.__mobileDrawerLoaded) return;
    window.__mobileDrawerLoaded = true;

    let activeMobileSubView = "dims";

    function applyMobileSubView() {
        if (window.innerWidth > 768) return;
        const mainLayout = document.getElementById("mainLayout");
        if (!mainLayout) return;
        const panels = mainLayout.querySelectorAll(":scope > .panel");
        if (panels.length < 2) return;

        const dimsPanel = panels[0];
        const ctrlPanel = panels[1];

        if (activeMobileSubView === "controls") {
            dimsPanel.style.setProperty("display", "none", "important");
            ctrlPanel.style.setProperty("display", "block", "important");
        } else {
            dimsPanel.style.setProperty("display", "block", "important");
            ctrlPanel.style.setProperty("display", "none", "important");
        }

        const btnDims = document.getElementById("mobSubDimsBtn");
        const btnCtrl = document.getElementById("mobSubCtrlBtn");
        if (btnDims) btnDims.classList.toggle("active", activeMobileSubView === "dims");
        if (btnCtrl) btnCtrl.classList.toggle("active", activeMobileSubView === "controls");
    }

    function buyMaxAllAvailable() {
        if (typeof window.buyAllDims === "function") {
            window.buyAllDims();
            return;
        }
        if (window.game && Array.isArray(game.dimensions) && typeof window.buyDim === "function") {
            for (let i = game.dimensions.length - 1; i >= 0; i--) {
                window.buyDim(i, true);
                window.buyDim(i, false);
            }
        }
        if (typeof window.buyTickspeed === "function") {
            window.buyTickspeed();
        }
    }

    function setupMobileDrawer() {
        const tabBar = document.querySelector(".tab-bar");
        const contentArea = document.getElementById("contentArea");
        const mainLayout = document.getElementById("mainLayout");
        if (!tabBar || !contentArea) return;

        let backdrop = document.getElementById("mobileDrawerBackdrop");
        if (!backdrop) {
            backdrop = document.createElement("div");
            backdrop.id = "mobileDrawerBackdrop";
            document.body.appendChild(backdrop);
        }

        let mobileHud = document.getElementById("mobileStickyHud");
        if (!mobileHud) {
            mobileHud = document.createElement("div");
            mobileHud.id = "mobileStickyHud";
            mobileHud.innerHTML = `
                <button id="mobileMenuToggleBtn" type="button">☰ Menu</button>
                <div style="text-align:right; line-height:1.2;">
                    <div style="font-size:13px; font-weight:bold; color:var(--flux-color, #3fb950);"><span id="mobHudFlux">10</span> Flux</div>
                    <div style="font-size:10px; color:#8b949e;"><span id="mobHudFps">0.0</span>/s</div>
                </div>
            `;
            contentArea.insertBefore(mobileHud, contentArea.firstChild);
        }

        if (mainLayout && !document.getElementById("mobileMainSubTabs")) {
            const subTabs = document.createElement("div");
            subTabs.id = "mobileMainSubTabs";
            subTabs.innerHTML = `
                <button id="mobSubDimsBtn" type="button" class="mob-sub-btn active">📐 Dimensions</button>
                <button id="mobSubCtrlBtn" type="button" class="mob-sub-btn">⚙️ Controls &amp; Flash</button>
            `;
            mainLayout.parentNode.insertBefore(subTabs, mainLayout);

            document.getElementById("mobSubDimsBtn").onclick = function() {
                activeMobileSubView = "dims";
                applyMobileSubView();
            };
            document.getElementById("mobSubCtrlBtn").onclick = function() {
                activeMobileSubView = "controls";
                applyMobileSubView();
            };
        }

        if (!document.getElementById("mobileBottomQuickBar")) {
            const bottomBar = document.createElement("div");
            bottomBar.id = "mobileBottomQuickBar";
            bottomBar.innerHTML = `
                <button id="mobQuickClickBtn" type="button" class="btn-blue">⚡ +1 Flux</button>
                <button id="mobQuickTickBtn" type="button" class="btn-purple">⏱️ +1 Tick</button>
                <button id="mobQuickMaxBtn" type="button">⬆️ Max All</button>
            `;
            document.body.appendChild(bottomBar);

            document.getElementById("mobQuickClickBtn").onclick = function() {
                if (typeof window.manualTransmute === "function") window.manualTransmute();
            };
            document.getElementById("mobQuickTickBtn").onclick = function() {
                if (typeof window.buyTickspeed === "function") window.buyTickspeed();
            };
            document.getElementById("mobQuickMaxBtn").onclick = buyMaxAllAvailable;
        }

        function openDrawer() {
            document.body.classList.add("mobile-drawer-open");
        }

        function closeDrawer() {
            document.body.classList.remove("mobile-drawer-open");
        }

        const toggleBtn = document.getElementById("mobileMenuToggleBtn");
        if (toggleBtn) {
            toggleBtn.onclick = function(e) {
                e.stopPropagation();
                if (document.body.classList.contains("mobile-drawer-open")) closeDrawer();
                else openDrawer();
            };
        }

        backdrop.onclick = closeDrawer;

        tabBar.addEventListener("click", function(e) {
            if (window.innerWidth <= 768 && e.target.closest(".tab-btn")) {
                closeDrawer();
                setTimeout(applyMobileSubView, 20);
            }
        });

        applyMobileSubView();

        setInterval(function() {
            if (window.innerWidth > 768) {
                const ml = document.getElementById("mainLayout");
                if (ml) {
                    ml.querySelectorAll(":scope > .panel").forEach(p => p.style.removeProperty("display"));
                }
                return;
            }

            const mainFlux = document.getElementById("fluxDisplay");
            const mainFps = document.getElementById("fpsDisplay");
            const mobFlux = document.getElementById("mobHudFlux");
            const mobFps = document.getElementById("mobHudFps");
            if (mainFlux && mobFlux) mobFlux.textContent = mainFlux.textContent;
            if (mainFps && mobFps) mobFps.textContent = mainFps.textContent;

            const ml = document.getElementById("mainLayout");
            const subTabs = document.getElementById("mobileMainSubTabs");
            if (ml && subTabs) {
                const isMainVisible = ml.style.display !== "none";
                subTabs.style.setProperty("display", isMainVisible ? "flex" : "none", "important");
                if (isMainVisible) applyMobileSubView();
            }

            const buyTickBtn = document.getElementById("buyTickBtn");
            const mobTickBtn = document.getElementById("mobQuickTickBtn");
            if (buyTickBtn && mobTickBtn) {
                mobTickBtn.disabled = buyTickBtn.disabled;
            }
        }, 150);
    }

    if (document.readyState === "loading") {
        document.addEventListener("DOMContentLoaded", setupMobileDrawer);
    } else {
        setupMobileDrawer();
    }
})();