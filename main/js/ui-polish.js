(function() {
    const tabBar = document.querySelector(".tab-bar");
    const tabFlash = document.getElementById("tabFlash");
    const tabMain = document.getElementById("tabMain");
    const flashPanel = document.getElementById("flashUpgradesPanel");
    const flashGrid = document.getElementById("flashUpgradesGrid");

    const dimsEl = document.getElementById("dimensionsList") ? document.getElementById("dimensionsList") : document.getElementById("flashBtn");
    const gameWrapper = dimsEl && dimsEl.closest(".panel") ? dimsEl.closest(".panel").parentElement : null;

    if (!tabFlash || !flashPanel) return;

    // 1. Place flashPanel right alongside settingsView & statsView
    if (gameWrapper && gameWrapper.parentElement) {
        gameWrapper.parentElement.insertBefore(flashPanel, gameWrapper.nextSibling);
    }
    flashPanel.style.display = "none";
    flashPanel.style.maxWidth = "860px";
    flashPanel.style.margin = "20px auto";

    // 2. Clean 2x2 grid inside flashUpgradesGrid
    if (flashGrid) {
        flashGrid.style.display = "grid";
        flashGrid.style.gridTemplateColumns = "repeat(auto-fit, minmax(260px, 1fr))";
        flashGrid.style.gap = "10px";
    }

    // 3. Exact same visibility toggle as settings.js!
    function setFlashVisible(visible) {
        if (gameWrapper) gameWrapper.style.display = visible ? "none" : "";
        const settingsView = document.getElementById("settingsView");
        const statsView = document.getElementById("statsView");
        const achView = document.getElementById("achView");
        if (visible && settingsView) settingsView.style.display = "none";
        if (visible && statsView) statsView.style.display = "none";
        if (visible && achView) achView.style.display = "none";

        flashPanel.style.display = visible ? "block" : "none";

        if (tabBar) {
            const allTabs = tabBar.querySelectorAll(".tab-btn");
            for (let i = 0; i < allTabs.length; i++) {
                allTabs.item(i).classList.remove("active");
            }
        }
        if (visible) {
            tabFlash.classList.add("active");
            if (typeof window.updatePrestigeUI === "function") window.updatePrestigeUI();
        } else if (tabMain) {
            tabMain.classList.add("active");
        }
    }

    // Remove inline onclick so index.html's old switchTab() never interferes!
    tabFlash.removeAttribute("onclick");

    tabFlash.addEventListener("click", function(e) {
        e.stopImmediatePropagation();
        setFlashVisible(flashPanel.style.display !== "block");
    });

    if (tabBar) {
        tabBar.addEventListener("click", function(e) {
            const btn = e.target.closest(".tab-btn");
            if (btn && btn.id !== "tabFlash") {
                flashPanel.style.display = "none";
            }
        });
    }

    // 4. Live-sync Flash Upgrades whenever Cores, Flux threshold, Upgrade levels, or Notation change
    let lastPrestigeSnapshot = "";

    setInterval(function() {
        const cores = Number(game.flashCores) ? Number(game.flashCores) : 0;
        const flux = Number(game.flux) ? Number(game.flux) : 0;
        const req = typeof window.getFlashRequirement === "function" ? window.getFlashRequirement() : 1e7;
        const canFlash = flux >= req;
        const mode = typeof window.getCurrentNotation === "function" ? window.getCurrentNotation() : "standard";
        const upgState = JSON.stringify(game.upgrades ? game.upgrades : {});

        const snapshot = cores + "_" + canFlash + "_" + mode + "_" + upgState;
        if (snapshot !== lastPrestigeSnapshot) {
            lastPrestigeSnapshot = snapshot;
            if (typeof window.updatePrestigeUI === "function") {
                window.updatePrestigeUI();
            }
        }
    }, 150);
})();
