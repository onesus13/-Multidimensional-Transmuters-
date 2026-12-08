(function() {
    const BREAK_INF_COST = 1000;
    const origFormat = window.formatNum;

    function getExpOffset() {
        return Number(game.fluxExp) ? Number(game.fluxExp) : 0;
    }

    function isBroken() {
        return Boolean(game.infinityBroken);
    }

    window.formatNum = function(num) {
        const expOffset = getExpOffset();
        if (num === game.flux && expOffset > 0 && Number.isFinite(num) && num > 0) {
            const totalExp = Math.log10(num) + expOffset;
            const e = Math.floor(totalExp);
            const m = Math.pow(10, totalExp - e).toFixed(2);
            const mode = typeof window.getCurrentNotation === "function" ? window.getCurrentNotation() : "standard";
            if (mode === "something") return "something";
            if (mode === "pain") return "A".repeat(Math.min(40, Math.floor(Math.log10(e + 1) * 10) + 15));
            if (mode === "logarithmic") return "e" + totalExp.toFixed(2);
            return m + "e" + e;
        }
        return origFormat(num);
    };

    window.purchaseBreakInfinity = function() {
        if (isBroken()) return;
        const cores = Number(game.flashCores) ? Number(game.flashCores) : 0;
        if (cores < BREAK_INF_COST) return;
        game.flashCores = cores - BREAK_INF_COST;
        game.infinityBroken = true;
        if (typeof saveGame === "function") saveGame();
        if (typeof updatePrestigeUI === "function") updatePrestigeUI();
        if (typeof updateUI === "function") updateUI();
    };

    setInterval(function() {
        if (!Number.isFinite(game.flux)) {
            game.flux = 1e300;
            game.fluxExp = getExpOffset() + 8;
        }

        if (game.flux >= 1e300) {
            if (!isBroken()) {
                game.flux = 1e308;
                game.fluxExp = 0;
            } else {
                game.flux /= 1e100;
                game.fluxExp = getExpOffset() + 100;
            }
        }

        const btn = document.getElementById("breakInfBtn");
        if (btn) {
            const cores = Number(game.flashCores) ? Number(game.flashCores) : 0;
            if (isBroken()) {
                btn.disabled = true;
                btn.innerText = "🔥 INFINITY BROKEN (e308+ Unlocked)";
                btn.style.borderColor = "#d29922";
                btn.style.color = "#e3b341";
            } else {
                btn.disabled = cores < BREAK_INF_COST;
                btn.innerText = "🔓 Break Infinity — " + formatNum(BREAK_INF_COST) + " Cores";
            }
        }
    }, 50);

    function mountBreakInfButton() {
        if (document.getElementById("breakInfBtn")) return;
        const flashBtn = document.getElementById("flashBtn");
        if (!flashBtn || !flashBtn.parentElement) return;

        const btn = document.createElement("button");
        btn.id = "breakInfBtn";
        btn.style.marginTop = "8px";
        btn.style.width = "100%";
        btn.onclick = window.purchaseBreakInfinity2234332;
        flashBtn.parentElement.insertBefore(btn, flashBtn.nextSibling);
    }

    mountBreakInfButton();
    setTimeout(mountBreakInfButton, 200);
})();