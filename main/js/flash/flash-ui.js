(function() {
    function ensureFlashTabAndPanel() {
        const tabBar = document.querySelector(".tab-bar");
        const tabMain = document.getElementById("tabBtnMain");
        let tabFlash = document.getElementById("tabFlash");

        if (!tabFlash && tabBar) {
            tabFlash = document.createElement("button");
            tabFlash.id = "tabFlash";
            tabFlash.className = "tab-btn";
            tabFlash.textContent = "⚡ Flash Upgrades";
            if (tabMain && tabMain.parentElement) {
                tabMain.parentElement.insertBefore(tabFlash, tabMain.nextSibling);
            } else {
                tabBar.appendChild(tabFlash);
            }
        }

        let panel = document.getElementById("flashUpgradesPanel");
        if (!panel) {
            const mainLayout = document.getElementById("mainLayout");
            panel = document.createElement("div");
            panel.id = "flashUpgradesPanel";
            panel.className = "panel";
            panel.style.display = "none";
            panel.style.maxWidth = "960px";
            panel.style.margin = "20px auto";
            if (mainLayout && mainLayout.parentElement) {
                mainLayout.parentElement.insertBefore(panel, mainLayout.nextSibling);
            } else {
                document.body.appendChild(panel);
            }
        }
        return panel;
    }

    function renderFlashUpgrades() {
        if (typeof initPrestigeState === "function") initPrestigeState();
        const panel = ensureFlashTabAndPanel();
        const cores = Number(game.flashCores) ? Number(game.flashCores) : 0;
        const mult = typeof getFlashMultiplier === "function" ? getFlashMultiplier() : 1;

        let html = '<div class="control-block" style="border-color:#00aaff; margin-bottom:12px;">' +
            '<h2 style="color:#00aaff; margin:0 0 6px 0;">⚡ EP Matrix (Transmuter Flash Upgrades)</h2>' +
            '<div style="margin-bottom:4px;">Unspent Flash Cores: <strong style="color:#ffd54f;">' + cores + '</strong> ' +
            '(Passive Resonance: <strong style="color:#00ff99;">' + mult.toFixed(2) + 'x</strong>)</div>' +
            '<div style="font-size:12px; color:#aaaaaa;">Tip: Spending Cores lowers your passive Resonance boost until you earn more!</div>' +
            '</div>' +
            '<div style="display:grid; grid-template-columns:repeat(auto-fit, minmax(250px, 1fr)); gap:10px;">';

        if (Array.isArray(FLASH_UPGRADES)) {
            FLASH_UPGRADES.forEach(function(upg) {
                const owned = typeof hasFlashUpgrade === "function" && hasFlashUpgrade(upg.id);
                const canAfford = !owned && cores >= upg.cost;
                const borderCol = owned ? "#00ff88" : (canAfford ? "#00aaff" : "#333333");
                const btnLabel = owned ? "OWNED" : ("Buy (" + upg.cost + " Core" + (upg.cost === 1 ? "" : "s") + ")");
                const btnClass = owned ? "btn-green" : "btn-blue";

                html += '<div class="control-block" style="border-color:' + borderCol + '; display:flex; flex-direction:column; justify-content:space-between;">' +
                    '<div>' +
                        '<div style="font-weight:bold; color:#ffffff; margin-bottom:4px;">' + upg.name + '</div>' +
                        '<div style="font-size:13px; color:#cccccc; margin-bottom:10px;">' + upg.desc + '</div>' +
                    '</div>' +
                    '<button class="' + btnClass + '" style="width:100%;" ' +
                        (owned || !canAfford ? 'disabled ' : '') +
                        'onclick="buyFlashUpgrade(\'' + upg.id + '\')">' + btnLabel + '</button>' +
                '</div>';
            });
        }

        html += '</div>';
        panel.innerHTML = html;
    }

    function updatePrestigeUI() {
        if (typeof initPrestigeState === "function") initPrestigeState();
        const cores = Number(game.flashCores) ? Number(game.flashCores) : 0;
        const mult = typeof getFlashMultiplier === "function" ? getFlashMultiplier() : 1;

        const coresEl = document.getElementById("flashCoresDisplay");
        if (coresEl) coresEl.textContent = String(cores);

        const multEl = document.getElementById("flashMultDisplay");
        if (multEl) multEl.textContent = mult.toFixed(2);

        const flashBtn = document.getElementById("flash-btn");
        if (flashBtn) {
            const ready = typeof canTransmuterFlash === "function" ? canTransmuterFlash() : false;
            flashBtn.disabled = !ready;
            if (ready) {
                const gain = typeof calculateFlashCoreGain === "function" ? calculateFlashCoreGain() : 1;
                flashBtn.textContent = "⚡ Transmuter Flash (+" + gain + " Core" + (gain === 1 ? "" : "s") + ")";
            } else {
                flashBtn.textContent = "⚡ Requires 7.00e777 Flux to Flash";
            }
        }
    }

    function triggerTransmuterFlash() {
        if (typeof initPrestigeState === "function") initPrestigeState();
        if (typeof canTransmuterFlash === "function" && !canTransmuterFlash()) return;

        const gain = typeof calculateFlashCoreGain === "function" ? calculateFlashCoreGain() : 1;
        game.flashCores += gain;
        game.totalFlashes += 1;

            const fastStart = typeof hasFlashUpgrade === "function" && hasFlashUpgrade("u2");
    game.flux = new Decimal(fastStart ? 10000 : 10);
    game.tickspeedBought = 0;
    if (typeof window.resetOemOnFlash === "function") window.resetOemOnFlash();
    
    const freshState = typeof getDefaultState === "function" ? getDefaultState() : null;
    if (Array.isArray(game.dimensions)) {
        game.dimensions.forEach(function(dim, idx) {
            const defDim = freshState && Array.isArray(freshState.dimensions) ? freshState.dimensions[idx] : null;
            dim.count = new Decimal((idx === 0 && fastStart) ? 10 : 0);
            dim.bought = (idx === 0 && fastStart) ? 10 : 0;
            dim.mult = defDim ? new Decimal(defDim.mult) : new Decimal(1);
            if (defDim && defDim.cost != null) {
                dim.cost = new Decimal(defDim.cost);
            } else if (dim.baseCost != null) {
                dim.cost = new Decimal(dim.baseCost);
            }
        });
    }

        if (typeof window.spawnBulletComment === "function") {
            window.spawnBulletComment("⚡ TRANSMUTER FLASH! +" + gain + " Core" + (gain === 1 ? "" : "s") + "!");
        }

        if (typeof saveGame === "function") saveGame();
        updatePrestigeUI();
        renderFlashUpgrades();
    }

    ensureFlashTabAndPanel();
        window.renderFlashUpgrades = renderFlashUpgrades;
    window.updatePrestigeUI = updatePrestigeUI;
    window.triggerTransmuterFlash = triggerTransmuterFlash;
    window.performTransmuterFlash = triggerTransmuterFlash;

    updatePrestigeUI();
    setInterval(updatePrestigeUI, 30);
})();