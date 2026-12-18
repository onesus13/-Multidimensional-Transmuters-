(function() {
    const tabBar = document.querySelector(".tab-bar");
    if (!tabBar) return;

    const statsTabBtn = document.createElement("button");
    statsTabBtn.className = "tab-btn";
    statsTabBtn.id = "statsTabBtn";
    statsTabBtn.innerText = "📊 Stats";
    tabBar.appendChild(statsTabBtn);

    const dimsEl = document.getElementById("dimensionsList") ? document.getElementById("dimensionsList") : document.getElementById("flash-btn");
    const gameWrapper = dimsEl && dimsEl.closest(".panel") ? dimsEl.closest(".panel").parentElement : null;

    const statsView = document.createElement("div");
    statsView.id = "statsView";
    statsView.className = "panel";
    statsView.style.display = "none";

    statsView.innerHTML =
        '<div class="panel-header" style="display:flex; justify-content:space-between; align-items:center;">' +
            '<span>📊 Dimensional Telemetry & Records</span>' +
            '<button id="copyStatsBtn" style="background:#000000; color:#39ff14; padding:4px 8px; font-family:inherit; font-size:13.3333px; cursor:pointer;">📋 Copy Run Summary</button>' +
        '</div>' +
        '<div id="copyStatsStatus" style="font-size:12px; text-align:right; min-height:16px; margin-bottom:6px;"></div>' +
        '<div style="display:grid; grid-template-columns:repeat(auto-fit, minmax(260px, 1fr)); gap:12px; margin-bottom:14px;">' +
            '<div class="control-block" style="margin-bottom:0;">' +
                '<div class="control-title" style="border-bottom:1px solid #30363d; padding-bottom:6px;">⚡ Production & Records</div>' +
                '<div id="statsProdBox" style="font-size:13px; line-height:1.85;"></div>' +
            '</div>' +
            '<div class="control-block" style="margin-bottom:0;">' +
                '<div class="control-title" style="border-bottom:1px solid #30363d; padding-bottom:6px;">💥 Prestige & Time</div>' +
                '<div id="statsPrestigeBox" style="font-size:13px; line-height:1.85;"></div>' +
            '</div>' +
        '</div>' +
        '<div class="control-block" style="margin-bottom:0;">' +
            '<div class="control-title" style="border-bottom:1px solid #30363d; padding-bottom:6px;">🧊 Dimension Tier Breakdown</div>' +
            '<div id="statsDimsBox" style="display:grid; grid-template-columns:repeat(auto-fit, minmax(230px, 1fr)); gap:8px; font-size:12px;"></div>' +
        '</div>';

    if (gameWrapper && gameWrapper.parentElement) {
        gameWrapper.parentElement.insertBefore(statsView, gameWrapper.nextSibling);
    } else {
        document.body.appendChild(statsView);
    }

    function setStatsVisible(visible) {
        if (gameWrapper) gameWrapper.style.display = visible ? "none" : "";
        const settingsView = document.getElementById("settingsView");
        if (visible && settingsView) settingsView.style.display = "none";
        statsView.style.display = visible ? "block" : "none";

        const allTabs = tabBar.querySelectorAll(".tab-btn");
        for (let i = 0; i < allTabs.length; i++) {
            allTabs.item(i).classList.remove("active");
        }
        if (visible) statsTabBtn.classList.add("active");
        const flashView = document.getElementById("flashUpgradesPanel");
        if (visible && flashView) flashView.style.display = "none";
    }

    statsTabBtn.addEventListener("click", function(e) {
        e.stopImmediatePropagation();
        setStatsVisible(statsView.style.display !== "block");
    });

    tabBar.addEventListener("click", function(e) {
        const btn = e.target.closest(".tab-btn");
        if (btn && btn.id !== "statsTabBtn") {
            setStatsVisible(false);
        }
    });

    function formatTime(sec) {
        const s = Math.floor(sec % 60);
        const m = Math.floor((sec / 60) % 60);
        const h = Math.floor(sec / 3600);
        return h + "h " + m + "m " + s + "s";
    }

    let lastFlashCount = null;

    document.getElementById("copyStatsBtn").onclick = function() {
        const unlockedCount = Array.isArray(game.unlockedTiers) ? 3 + game.unlockedTiers.length : 3;
        const flashes = Number(game.totalFlashes || game.flashes || 0);
        const summary =
            "|Multidimensional Transmuters| Stats — " +
            "Best Flux: " + formatNum(game.bestFlux || game.flux) +
            " | Flashes: " + formatNum(flashes) +
            " | Cores: " + formatNum(game.flashCores || 0) +
            " | Tiers: " + unlockedCount + "/9" +
            " | Playtime: " + formatTime(game.playtimeSec || 0);

        const statusEl = document.getElementById("copyStatsStatus");
        if (navigator.clipboard && navigator.clipboard.writeText) {
            navigator.clipboard.writeText(summary).then(function() {
                statusEl.innerText = "✅ Run summary copied to clipboard!";
                setTimeout(function() { statusEl.innerText = ""; }, 3000);
            }).catch(function() {
                statusEl.innerText = summary;
            });
        } else {
            statusEl.innerText = summary;
        }
    };

    setInterval(function() {
        if (!Number.isFinite(Number(game.playtimeSec))) game.playtimeSec = 0;
        if (!Number.isFinite(Number(game.runTimeSec))) game.runTimeSec = 0;
        game.playtimeSec += 0.25;
        game.runTimeSec += 0.25;

        const flashes = Number(game.totalFlashes || game.flashes || 0);
        if (lastFlashCount !== null && flashes > lastFlashCount) {
            game.runTimeSec = 0;
        }
        lastFlashCount = flashes;

        const curFlux = game.flux instanceof Decimal ? game.flux : new Decimal(game.flux ?? 0);
        const bestFlux = game.bestFlux instanceof Decimal ? game.bestFlux : new Decimal(game.bestFlux ?? 0);
        if (curFlux.gt(bestFlux)) game.bestFlux = new Decimal(curFlux);

        if (statsView.style.display !== "block") return;

        let totalBought = 0;
        let dimsHtml = "";
        if (Array.isArray(game.dimensions)) {
            for (let i = 0; i < game.dimensions.length; i++) {
                const d = game.dimensions[i];
                const bought = Number(d.bought) ? Number(d.bought) : 0;
                const count = d.count instanceof Decimal ? d.count : new Decimal(d.count ?? 0);
                const mult = d.mult instanceof Decimal ? d.mult : new Decimal(d.mult ?? 1);
                totalBought += bought;

                dimsHtml +=
                    '<div class="dim-card" style="margin-bottom:0; padding:8px 10px;">' +
                        '<div>' +
                            '<div class="dim-name" style="font-size:13px;">Tier ' + (d.tier ? d.tier : (i + 1)) + ' <span class="dim-mult">(x ' + formatNum(mult) + ')</span></div>' +
                            '<div class="dim-stats" style="font-size:12px;">Active: ' + formatNum(count) + ' | Bought: ' + formatNum(bought) + '</div>' +
                        '</div>' +
                    '</div>';
            }
        }

        const unlockedCount = Array.isArray(game.unlockedTiers) ? 3 + game.unlockedTiers.length : 3;
        const cores = Number(game.flashCores) ? Number(game.flashCores) : 0;
        const ticksBought = Number(game.tickspeedBought) ? Number(game.tickspeedBought) : 0;
        const modeName = typeof window.getCurrentNotation === "function" ? window.getCurrentNotation().toUpperCase() : "STANDARD";

        document.getElementById("statsProdBox").innerHTML =
            '<div>⚡ <strong>Current Flux:</strong> ' + formatNum(curFlux) + '</div>' +
            '<div>🏆 <strong>Best Flux Record:</strong> ' + formatNum(game.bestFlux) + '</div>' +
            '<div>⏩ <strong>Tickspeed Upgrades:</strong> ' + formatNum(ticksBought) + '</div>' +
            '<div>🛒 <strong>Transmuters Bought (Run):</strong> ' + formatNum(totalBought) + '</div>' +
            '<div>🔢 <strong>Active Notation:</strong> ' + modeName + '</div>';

        document.getElementById("statsPrestigeBox").innerHTML =
            '<div>⏱️ <strong>Total Playtime:</strong> ' + formatTime(game.playtimeSec) + '</div>' +
            '<div>🔄 <strong>Current Run Time:</strong> ' + formatTime(game.runTimeSec) + '</div>' +
            '<div>💥 <strong>Transmuter Flashes:</strong> ' + formatNum(flashes) + '</div>' +
            '<div>💠 <strong>Flash Cores Held:</strong> ' + formatNum(cores) + '</div>' +
            '<div>🌌 <strong>Dimensions Unlocked:</strong> ' + unlockedCount + ' / 9 ' + (game.infinityBroken ? "(∞ Broken)" : "") + '</div>';

        document.getElementById("statsDimsBox").innerHTML = dimsHtml;
    }, 250);
})();