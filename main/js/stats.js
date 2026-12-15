(function() {
    const tabBar = document.querySelector(".tab-bar");
    if (!tabBar) return;

    const statsTabBtn = document.createElement("button");
    statsTabBtn.className = "tab-btn";
    statsTabBtn.id = "statsTabBtn";
    statsTabBtn.innerText = "📊 Stats";
    tabBar.appendChild(statsTabBtn);

    const dimsEl = document.getElementById("dimensionsList") ? document.getElementById("dimensionsList") : document.getElementById("flashBtn");
    const gameWrapper = dimsEl && dimsEl.closest(".panel") ? dimsEl.closest(".panel").parentElement : null;

    const statsView = document.createElement("div");
    statsView.id = "statsView";
    statsView.className = "panel";
    statsView.style.display = "none";
    statsView.style.maxWidth = "860px";
    statsView.style.margin = "20px auto";

    const cardCss = "background:rgba(13,17,23,0.78); border:1px solid #30363d; border-radius:8px; padding:14px;";
    const btnCss = "background:#21262d; color:#c9d1d9; border:1px solid #30363d; border-radius:6px; padding:7px 12px; font-size:12px; cursor:pointer;";

    statsView.innerHTML =
        '<div style="display:flex; justify-content:space-between; align-items:center; margin-bottom:12px;">' +
            '<h2 class="panel-header" style="margin:0;">📊 Dimensional Telemetry & Records</h2>' +
            '<button id="copyStatsBtn" style="' + btnCss + '">📋 Copy Run Summary</button>' +
        '</div>' +
        '<div id="copyStatsStatus" style="font-size:12px; color:#3fb950; text-align:right; min-height:16px; margin-bottom:6px;"></div>' +

        '<div style="display:grid; grid-template-columns:repeat(auto-fit, minmax(260px, 1fr)); gap:12px; margin-bottom:14px;">' +
            '<div style="' + cardCss + '">' +
                '<div style="font-weight:bold; color:#58a6ff; margin-bottom:8px; border-bottom:1px solid #21262d; padding-bottom:4px;">⚡ Production & Records</div>' +
                '<div id="statsProdBox" style="font-size:13px; line-height:1.85;"></div>' +
            '</div>' +
            '<div style="' + cardCss + '">' +
                '<div style="font-weight:bold; color:#e3b341; margin-bottom:8px; border-bottom:1px solid #21262d; padding-bottom:4px;">💥 Prestige & Time</div>' +
                '<div id="statsPrestigeBox" style="font-size:13px; line-height:1.85;"></div>' +
            '</div>' +
        '</div>' +

        '<div style="' + cardCss + '">' +
            '<div style="font-weight:bold; color:#3fb950; margin-bottom:8px; border-bottom:1px solid #21262d; padding-bottom:4px;">🧊 Dimension Tier Breakdown</div>' +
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
        const flashView = document.getElementById("flashUpgradesView");
if (visible && flashView) flashView.style.display = "none";
    }

    statsTabBtn.onclick = function() {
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

    };

    const existingTabs = tabBar.querySelectorAll(".tab-btn");
    for (let i = 0; i < existingTabs.length; i++) {
        if (existingTabs.item(i).id !== "statsTabBtn") {
            existingTabs.item(i).addEventListener("click", function() {
                setStatsVisible(false);
            });
        }
    }

    function formatTime(sec) {
        const s = Math.floor(sec % 60);
        const m = Math.floor((sec / 60) % 60);
        const h = Math.floor(sec / 3600);
        return h + "h " + m + "m " + s + "s";
    }

    let lastFlashCount = null;

    document.getElementById("copyStatsBtn").onclick = function() {
        const unlockedCount = Array.isArray(game.unlockedTiers) ? 3 + game.unlockedTiers.length : 3;
        const summary =
            "|Multidimensional Transmuters| Stats — " +
            "Best Flux: " + formatNum(game.bestFlux) +
            " | Flashes: " + formatNum(game.flashes) +
            " | Cores: " + formatNum(game.flashCores) +
            " | Tiers: " + unlockedCount + "/9" +
            " | Playtime: " + formatTime(game.playtimeSec);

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

        const flashes = Number(game.flashes) ? Number(game.flashes) : 0;
        if (lastFlashCount !== null && flashes > lastFlashCount) {
            game.runTimeSec = 0;
        }
        lastFlashCount = flashes;

        const curFlux = Number(game.flux) ? Number(game.flux) : 0;
        const bestFlux = Number(game.bestFlux) ? Number(game.bestFlux) : 0;
        if (curFlux > bestFlux) game.bestFlux = curFlux;

        if (statsView.style.display !== "block") return;

        let totalBought = 0;
        let dimsHtml = "";
        if (Array.isArray(game.dimensions)) {
            for (let i = 0; i < game.dimensions.length; i++) {
                const d = game.dimensions.at(i);
                const bought = Number(d.bought) ? Number(d.bought) : 0;
                const count = Number(d.count) ? Number(d.count) : 0;
                const mult = Number(d.mult) ? Number(d.mult) : 1;
                totalBought += bought;

                dimsHtml +=
                    '<div style="background:#0d1117; border:1px solid #21262d; border-radius:6px; padding:8px 10px;">' +
                        '<div style="font-weight:bold; color:#c9d1d9;">Tier ' + (d.tier ? d.tier : (i + 1)) + ' <span style="color:#58a6ff;">(x ' + formatNum(mult) + ')</span></div>' +
                        '<div style="color:#8b949e; margin-top:2px;">Active: ' + formatNum(count) + ' | Bought: ' + formatNum(bought) + '</div>' +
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