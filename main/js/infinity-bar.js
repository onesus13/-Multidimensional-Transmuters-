(function() {
    if (!Number.isFinite(Number(game.bestInfinityPct))) game.bestInfinityPct = 0;

    const barWrap = document.createElement("div");
    barWrap.id = "infinityBarWrap";
    barWrap.style.width = "100%";
    barWrap.style.maxWidth = "960px";
    barWrap.style.margin = "0 auto 16px auto";
    barWrap.style.padding = "7px 12px";
    barWrap.style.background = "rgba(13, 17, 23, 0.85)";
    barWrap.style.border = "1px solid #30363d";
    barWrap.style.borderRadius = "8px";

    barWrap.innerHTML =
        '<div style="display:flex; justify-content:space-between; align-items:center; font-size:11px; color:#8b949e; margin-bottom:5px;">' +
            '<span id="infTitleText">∞ Progress to Infinity (7.00e777) </span>' +
            '<span>' +
                '<span id="infPctText" style="color:#58a6ff; font-weight:bold;">0.00%</span>' +
                '<span id="infBestText" style="color:#6e7681; margin-left:8px;">(Best: 0.00%)</span>' +
            '</span>' +
        '</div>' +
        '<div style="position:relative; width:100%; height:9px; background:#161b22; border-radius:999px; overflow:hidden; border:1px solid #21262d;">' +
            '<div id="infBestFill" style="position:absolute; top:0; left:0; width:0%; height:100%; background:rgba(88, 166, 255, 0.22); transition:width 0.2s ease;"></div>' +
            '<div id="infPctFill" style="position:relative; width:0%; height:100%; background:linear-gradient(90deg, #58a6ff, #a371f7, #3fb950); transition:width 0.15s ease;"></div>' +
        '</div>';

    const topBar = document.querySelector(".top-bar");
    const contentArea = document.getElementById("contentArea");
    if (topBar && topBar.parentElement) {
        topBar.parentElement.insertBefore(barWrap, topBar.nextSibling);
    } else if (contentArea) {
        contentArea.insertBefore(barWrap, contentArea.firstChild);
    } else {
        document.body.insertBefore(barWrap, document.body.firstChild);
    }

    setInterval(function() {
        const fill = document.getElementById("infPctFill");
        const bestFill = document.getElementById("infBestFill");
        const txt = document.getElementById("infPctText");
        const bestTxt = document.getElementById("infBestText");
        const titleSpan = document.getElementById("infTitleText");
        if (!fill || !txt) return;

        const activeId = game.activeChallenge || "";
        const goalDec = (activeId && typeof window.getActiveChallengeGoal === "function")
            ? window.getActiveChallengeGoal()
            : new Decimal("7e777");
        const targetLog = Number(goalDec && typeof goalDec.log10 === "function" ? goalDec.log10() : 777.845) || 777.845;

        if (titleSpan) {
            if (activeId) {
                titleSpan.textContent = "⚔️ " + activeId.toUpperCase() + " Goal (" + formatNum(goalDec) + ") ";
                titleSpan.style.color = "#ff7b72";
            } else {
                titleSpan.textContent = "∞ Progress to Infinity (7.00e777) ";
                titleSpan.style.color = "#8b949e";
            }
        }

        const isBroken = !activeId && (Boolean(game.infinityBroken) || (Array.isArray(game.flashUpgrades) && game.flashUpgrades.includes("u5")));
        if (isBroken) {
            game.bestInfinityPct = 100;
            fill.style.width = "100%";
            if (bestFill) bestFill.style.width = "100%";
            txt.innerText = "∞ LIMIT BROKEN";
            txt.style.color = "#3fb950";
            if (bestTxt) bestTxt.innerText = "(100.00%)";
            return;
        }

        const rawLog = typeof getLog10Flux === "function"
            ? getLog10Flux()
            : (game.flux instanceof Decimal ? game.flux.log10() : (Number(game.flux) > 0 ? Math.log10(Number(game.flux)) : 0));
        const totalLog = Number(rawLog) || 0;
        const pct = totalLog > 0 ? Math.min(100, Math.max(0, (totalLog / targetLog) * 100)) : 0;

        if (!Number.isFinite(Number(game.bestInfinityPct))) game.bestInfinityPct = 0;
        if (!activeId && pct > game.bestInfinityPct) {
            game.bestInfinityPct = pct;
        }

        const safePct = Number(pct) || 0;
        const safeBest = Number(game.bestInfinityPct) || 0;

        fill.style.width = safePct.toFixed(2) + "%";
        txt.innerText = safePct.toFixed(2) + "%";

        if (bestFill) bestFill.style.width = (activeId ? safePct : safeBest).toFixed(2) + "%";
        if (bestTxt) bestTxt.innerText = activeId ? "(Challenge Target)" : "(Best: " + safeBest.toFixed(2) + "%)";
    }, 150);
})();