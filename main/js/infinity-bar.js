(function() {
    const MAX_LOG = 308.25471555991675;

    if (typeof game.bestInfinityPct !== "number") game.bestInfinityPct = 0;

    const barWrap = document.createElement("div");
    barWrap.id = "infinityBarWrap";
    barWrap.style.maxWidth = "860px";
    barWrap.style.margin = "8px auto 12px auto";
    barWrap.style.padding = "7px 12px";
    barWrap.style.background = "rgba(13, 17, 23, 0.85)";
    barWrap.style.border = "1px solid #30363d";
    barWrap.style.borderRadius = "8px";

    barWrap.innerHTML =
        '<div style="display:flex; justify-content:space-between; align-items:center; font-size:11px; color:#8b949e; margin-bottom:5px;">' +
            '<span>∞ Progress to Infinity (1.79e308)</span>' +
            '<span>' +
                '<span id="infPctText" style="color:#58a6ff; font-weight:bold;">0.00%</span>' +
                '<span id="infBestText" style="color:#6e7681; margin-left:8px;">(Best: 0.00%)</span>' +
            '</span>' +
        '</div>' +
        '<div style="position:relative; width:100%; height:9px; background:#161b22; border-radius:999px; overflow:hidden; border:1px solid #21262d;">' +
            '<div id="infBestFill" style="position:absolute; top:0; left:0; width:0%; height:100%; background:rgba(88, 166, 255, 0.22); transition:width 0.2s ease;"></div>' +
            '<div id="infPctFill" style="position:relative; width:0%; height:100%; background:linear-gradient(90deg, #58a6ff, #a371f7, #3fb950); transition:width 0.15s ease;"></div>' +
        '</div>';

    const tabBar = document.querySelector(".tab-bar");
    if (tabBar && tabBar.parentElement) {
        tabBar.parentElement.insertBefore(barWrap, tabBar.nextSibling);
    } else {
        document.body.insertBefore(barWrap, document.body.firstChild);
    }

    setInterval(function() {
        const fill = document.getElementById("infPctFill");
        const bestFill = document.getElementById("infBestFill");
        const txt = document.getElementById("infPctText");
        const bestTxt = document.getElementById("infBestText");
        if (!fill || !txt) return;

        if (game.infinityBroken) {
            game.bestInfinityPct = 100;
            fill.style.width = "100%";
            if (bestFill) bestFill.style.width = "100%";
            txt.innerText = "∞ INFINITY BROKEN";
            txt.style.color = "#3fb950";
            if (bestTxt) bestTxt.innerText = "(100.00%)";
            return;
        }

        const f = Number(game.flux);
        let pct = 0;
        if (!Number.isFinite(f) && f > 0) {
            pct = 100;
        } else if (f > 1) {
            pct = Math.min(100, Math.max(0, (Math.log10(f) / MAX_LOG) * 100));
        }

        if (pct > game.bestInfinityPct) {
            game.bestInfinityPct = pct;
        }

        fill.style.width = pct.toFixed(2) + "%";
        txt.innerText = pct.toFixed(2) + "%";

        if (bestFill) bestFill.style.width = game.bestInfinityPct.toFixed(2) + "%";
        if (bestTxt) bestTxt.innerText = "(Best: " + game.bestInfinityPct.toFixed(2) + "%)";
    }, 150);
})();