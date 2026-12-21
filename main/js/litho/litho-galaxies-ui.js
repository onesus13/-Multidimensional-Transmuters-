(function() {
    if (window.__lithoGalaxiesUiLoaded) return;
    window.__lithoGalaxiesUiLoaded = true;

    const tabBar = document.querySelector(".tab-bar");
    if (tabBar && !document.getElementById("tabGalaxies")) {
        const btn = document.createElement("button");
        btn.className = "tab-btn";
        btn.id = "tabGalaxies";
        btn.innerText = "🌌 RAM Galaxies";
        const settingsBtn = document.getElementById("settingsTabBtn");
        if (settingsBtn) tabBar.insertBefore(btn, settingsBtn);
        else tabBar.appendChild(btn);
    }

    if (!document.getElementById("galaxiesPanel")) {
        const container = document.getElementById("contentArea") || document.body;
        const view = document.createElement("div");
        view.id = "galaxiesPanel";
        view.className = "panel";
        view.style.display = "none";
        container.appendChild(view);
    }

    function renderRamGalaxies() {
        const panel = document.getElementById("galaxiesPanel");
        const g = window.lithoGalaxies && window.lithoGalaxies.ensureGalaxyState();
        if (!panel || !g) return;

        document.querySelectorAll(".tab-btn").forEach(b => b.classList.toggle("active", b.id === "tabGalaxies"));
        panel.style.setProperty("display", "block", "important");

        const fmt = n => typeof formatNum === "function" ? formatNum(n) : String(n);
        const owned = g.lithoNodes;
        const discount = owned.includes("衣") ? 0.01 : 1;

        let globalMult = new Decimal(1);
        if (owned.includes("久")) globalMult = globalMult.mul(5);
        if (owned.includes("世")) globalMult = globalMult.mul(Math.pow(2, Math.min(30, owned.length)));
        let pktPerSec = g.ramGalaxies[0].count.mul(globalMult).toNumber();
        if (owned.includes("己")) pktPerSec *= (1 + Math.log10(1 + g.scrapSilicon));
        if (owned.includes("波")) pktPerSec = Math.pow(pktPerSec, 1.15);

        let rowsHtml = "";
        for (let i = 0; i < 18; i++) {
            const unlocked = window.lithoGalaxies.isGalaxyUnlocked(i);
            if (!unlocked && i > 0) continue;
            if (!unlocked && i === 0) {
                rowsHtml += `<div style="padding:14px; background:#161b22; border:1px solid #30363d; color:#8b949e; text-align:center;">
                    🔒 <b>G1: DDR5 Nebular Galaxy</b> is locked — Shrink to <b>500nm</b> (or unlock node <b>源</b>) in 🔬 Lithography!
                </div>`;
                continue;
            }
            const gal = g.ramGalaxies[i];
            const realCost = Math.max(1, gal.cost.mul(discount).toNumber());
            const canBuy = g.scrapSilicon >= realCost;

            rowsHtml += `
                <div style="display:flex; justify-content:space-between; align-items:center; padding:8px 10px;
                            background:#161b22; border:1px solid #30363d; margin-bottom:6px;">
                    <div>
                        <b style="color:#d2a8ff;">${window.lithoGalaxies.GALAXY_TIERS[i]}</b>
                        <div style="font-size:11px; color:#8b949e;">Owned: <b style="color:#fff;">${fmt(gal.count)}</b> (${gal.bought} bought)</div>
                    </div>
                <button data-buy-gal="${i}" ${canBuy ? "" : "disabled"} style="padding:5px 10px; font-family:inherit; font-size:13.3333px; font-weight:bold; cursor:${canBuy ? "pointer" : "not-allowed"};">
                     Cost: ${fmt(realCost)} Scrap Si
                 </button>
                </div>`;
        }

        panel.innerHTML = `
            <div class="panel-header" style="display:flex; justify-content:space-between; flex-wrap:wrap; gap:8px;">
                <span>🌌 RAM Galaxy Transmuters</span>
                <span style="color:#3fb950;">+${fmt(pktPerSec)} PKT/sec &nbsp;|&nbsp; <span style="color:#d2a8ff;">${fmt(Math.floor(g.lithoPackets))} PKT</span> &nbsp;|&nbsp; Scrap Si: <b>${fmt(g.scrapSilicon)}</b></span>
            </div>
            <div style="max-height:540px; overflow-y:auto; padding-right:4px;">${rowsHtml}</div>`;

               panel.onmousedown = function(e) {
            const btn = e.target.closest("[data-buy-gal]");
            if (btn && !btn.disabled) {
                window.lithoGalaxies.buyRamGalaxy(Number(btn.getAttribute("data-buy-gal")));
            }
        };
    }

        window.getLithoGlobalMultipliers = function() {
        const g = window.lithoCore && window.lithoCore.ensureLithoState();
        if (!g) return { fluxMult: new Decimal(1), fluxExp: 1, tickspeedMult: 1 };
        const stats = window.lithoCore.getLithoStats();
        const owned = g.lithoNodes || [];

        let totalGalaxies = 0;
        if (Array.isArray(g.ramGalaxies)) {
            g.ramGalaxies.forEach(gal => { totalGalaxies += (gal.bought || 0); });
        }
        const galaxyTickspeedBoost = 1 + totalGalaxies * (owned.includes("計") ? 0.12 : 0.05);

        let fluxMult = new Decimal(stats.effDensity);
        let fluxExp = 1;
        if (owned.includes("源")) fluxExp += 0.02;
        if (owned.includes("壹")) fluxExp += 0.04;
        if (owned.includes("乃")) fluxExp += 0.03;
        if (owned.includes("阿")) fluxExp += Math.log10(1 + stats.effDensity) * 0.005;

        const baseTick = owned.includes("壱") ? Math.max(1, Math.log10(10 + stats.effDensity)) : 1;
        const tickspeedMult = baseTick * galaxyTickspeedBoost;
        return { fluxMult, fluxExp, tickspeedMult };
    };

    setInterval(function() {
        const panel = document.getElementById("galaxiesPanel");
        if (panel && panel.style.display !== "none") {
            renderRamGalaxies();
        }
    }, 200);

    window.renderRamGalaxies = renderRamGalaxies;
})();
