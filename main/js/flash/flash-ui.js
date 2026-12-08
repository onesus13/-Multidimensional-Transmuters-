(function() {
    const tabBar = document.querySelector(".tab-bar");
    if (!tabBar) return;

    // 1. Hide legacy HTML button & panel so they never interfere
    const oldBtn = document.getElementById("tabFlash");
    if (oldBtn) oldBtn.style.display = "none";
    const oldPanel = document.getElementById("flashUpgradesPanel");
    if (oldPanel) oldPanel.style.display = "none";

    // 2. Create fresh native tab button (identical to settings.js!)
    const flashTabBtn = document.createElement("button");
    flashTabBtn.className = "tab-btn";
    flashTabBtn.id = "flashUpgradesTabBtn";
    flashTabBtn.innerText = "⚡ Flash Upgrades";
    tabBar.appendChild(flashTabBtn);

    // 3. Find main gameplay wrapper (identical to settings.js!)
    const dimsEl = document.getElementById("dimensionsList") ? document.getElementById("dimensionsList") : document.getElementById("flashBtn");
    const gameWrapper = dimsEl && dimsEl.closest(".panel") ? dimsEl.closest(".panel").parentElement : null;

    // 4. Build standalone .panel container right next to settingsView & statsView
    const flashView = document.createElement("div");
    flashView.id = "flashUpgradesView";
    flashView.className = "panel";
    flashView.style.display = "none";
    flashView.style.maxWidth = "860px";
    flashView.style.margin = "20px auto";

    flashView.innerHTML =
        '<div style="display:flex; justify-content:space-between; align-items:center; margin-bottom:10px;">' +
            '<h2 class="panel-header" style="margin:0;">⚡ Flash Core Upgrades (EP Matrix)</h2>' +
            '<div style="font-size:13px; color:#8b949e;">Available Flash Cores: <strong id="upgCoresDisplay2" style="color:#58a6ff;">0</strong></div>' +
        '</div>' +
        '<div style="font-size:12px; color:#8b949e; margin-bottom:12px;">(Spending Cores lowers your passive Global Boost!)</div>' +
        '<div id="flashUpgradesGrid2" style="display:grid; grid-template-columns:repeat(auto-fit, minmax(260px, 1fr)); gap:10px;"></div>';

    if (gameWrapper && gameWrapper.parentElement) {
        gameWrapper.parentElement.insertBefore(flashView, gameWrapper.nextSibling);
    } else {
        document.body.appendChild(flashView);
    }

    // 5. Exact same visibility toggle as settings.js!
    function setFlashVisible(visible) {
        if (gameWrapper) gameWrapper.style.display = visible ? "none" : "";
        const settingsView = document.getElementById("settingsView");
        const statsView = document.getElementById("statsView");
        const achView = document.getElementById("achView");
        if (visible && settingsView) settingsView.style.display = "none";
        if (visible && statsView) statsView.style.display = "none";
        if (visible && achView) achView.style.display = "none";

        flashView.style.display = visible ? "block" : "none";

        const allTabs = tabBar.querySelectorAll(".tab-btn");
        for (let i = 0; i < allTabs.length; i++) {
            allTabs.item(i).classList.remove("active");
        }
        if (visible) {
            flashTabBtn.classList.add("active");
            window.renderFlashUpgrades();
        }
    }

    flashTabBtn.addEventListener("click", function(e) {
        e.stopImmediatePropagation();
        setFlashVisible(flashView.style.display !== "block");
    });

    tabBar.addEventListener("click", function(e) {
        const btn = e.target.closest(".tab-btn");
        if (btn && btn.id !== "flashUpgradesTabBtn") {
            flashView.style.display = "none";
        }
    });

    // 6. Render & live-update upgrade cards
    window.renderFlashUpgrades = function() {
        const gridEl = document.getElementById("flashUpgradesGrid2");
        const countEl = document.getElementById("upgCoresDisplay2");
        if (!gridEl) return;

        const cores = Number(game.flashCores) ? Number(game.flashCores) : 0;
        if (countEl) countEl.innerText = formatNum(cores);

        gridEl.innerHTML = "";
        if (typeof FLASH_UPGRADES === "undefined") return;

        FLASH_UPGRADES.forEach(function(upg) {
            const bought = hasFlashUpgrade(upg.id);
            const canAfford = cores >= upg.cost;
            const disabledAttr = bought ? "disabled" : (!canAfford ? "disabled" : "");

            const card = document.createElement("div");
            card.style.margin = "0";
            card.style.padding = "12px";
            card.style.background = bought ? "rgba(63,185,80,0.12)" : "rgba(13,17,23,0.78)";
            card.style.border = "1px solid " + (bought ? "#3fb950" : "#30363d");
            card.style.borderRadius = "8px";
            card.style.display = "flex";
            card.style.flexDirection = "column";
            card.style.justifyContent = "space-between";

            card.innerHTML =
                '<div>' +
                    '<div style="font-weight:bold; color:' + (bought ? "#3fb950" : "#58a6ff") + '; margin-bottom:4px;">' + upg.name + '</div>' +
                    '<div style="font-size:12px; color:#8b949e; margin-bottom:10px;">' + upg.desc + '</div>' +
                '</div>' +
                '<button ' + disabledAttr + ' onclick="buyFlashUpgrade(\'' + upg.id + '\')">' +
                    (bought ? 'Owned' : 'Buy — ' + formatNum(upg.cost) + ' Cores') +
                '</button>';

            gridEl.appendChild(card);
        });
    };

    let lastSnapshot = "";
    setInterval(function() {
        const cores = Number(game.flashCores) ? Number(game.flashCores) : 0;
        const owned = Array.isArray(game.flashUpgrades) ? game.flashUpgrades.join(",") : "";
        const mode = typeof window.getCurrentNotation === "function" ? window.getCurrentNotation() : "standard";
        const snap = cores + "_" + owned + "_" + mode;
        if (snap !== lastSnapshot) {
            lastSnapshot = snap;
            window.renderFlashUpgrades();
        }
    }, 150);
})();