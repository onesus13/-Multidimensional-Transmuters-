(function() {
    if (window.__mobileDrawerLoaded) return;
    window.__mobileDrawerLoaded = true;

    function setupMobileDrawer() {
        const tabBar = document.querySelector(".tab-bar");
        const contentArea = document.getElementById("contentArea");
        if (!tabBar || !contentArea) return;

        // 1. Create backdrop overlay for closing drawer by tapping outside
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
                <button id="mobileMenuToggleBtn" type="button" style="background:#000000; color:#58a6ff; font-weight:bold; cursor:pointer;">
                    ☰ Menu
                </button>
                <div style="text-align:right; line-height:1.2;">
                    <div style="font-size:13px; font-weight:bold; color:#3fb950;"><span id="mobHudFlux">10</span> Flux</div>
                    <div style="font-size:10px; color:#8b949e;"><span id="mobHudFps">0.0</span>/s</div>
                </div>
            `;
            contentArea.insertBefore(mobileHud, contentArea.firstChild);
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
            }
        });

        setInterval(function() {
            if (window.innerWidth > 768) return;
            const mainFlux = document.getElementById("fluxDisplay");
            const mainFps = document.getElementById("fpsDisplay");
            const mobFlux = document.getElementById("mobHudFlux");
            const mobFps = document.getElementById("mobHudFps");
            if (mainFlux && mobFlux) mobFlux.textContent = mainFlux.textContent;
            if (mainFps && mobFps) mobFps.textContent = mainFps.textContent;
        }, 150);
    }

    if (document.readyState === "loading") {
        document.addEventListener("DOMContentLoaded", setupMobileDrawer);
    } else {
        setupMobileDrawer();
    }
})();
