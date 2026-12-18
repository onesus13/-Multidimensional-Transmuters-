(function() {
    function ensureOemState() {
        if (!window.game) return null;
        if (typeof game.oemCores !== "number" || !Number.isFinite(game.oemCores)) game.oemCores = 0;
        if (typeof game.oemBought !== "number" || !Number.isFinite(game.oemBought)) game.oemBought = 0;
        if (!game.oemUpgrades || typeof game.oemUpgrades !== "object") {
            game.oemUpgrades = { resonance: 0, density: 0, bus: 0, discount: 0 };
        }
        return game;
    }

    const OEM_UPGRADES = [
        {
            id: "resonance",
            name: "⚡ Flux Self-Resonance",
            desc: "Reworks Flux scaling: multiplies all Dimensions & Flux by (log10(Flux) + 1)^(0.85 × lvl).",
            baseCost: 1,
            costMult: 2,
            maxLvl: 25
        },
        {
            id: "density",
            name: "🧬 Dimension Density Overclock",
            desc: "Replaces weak log density with polynomial scaling: (1 + Total Bought)^(0.4 × lvl).",
            baseCost: 1,
            costMult: 2,
            maxLvl: 25
        },
        {
            id: "bus",
            name: "🔌 64-Bit OEM Bus",
            desc: "Direct hardware throughput boost: ×1,000 (1e3) to all production per level.",
            baseCost: 2,
            costMult: 3,
            maxLvl: 30
        },
        {
            id: "discount",
            name: "🏭 Wafer Yield Expansion",
            desc: "Expands OEM Core capacity by lowering OEM Core Flux cost scaling.",
            baseCost: 3,
            costMult: 3,
            maxLvl: 10
        }
    ];

        function getOemCoreCost() {
        const g = ensureOemState();
        if (!g) return new Decimal("1e7");
        const discountLvl = g.oemUpgrades.discount || 0;
        const baseStep = Math.max(1.25, 2.0 - discountLvl * 0.075);
        return new Decimal("1e7").mul(new Decimal(baseStep).pow(g.oemBought));
    }

    function getUpgradeCost(upg) {
        const g = ensureOemState();
        const lvl = (g && g.oemUpgrades[upg.id]) || 0;
        return Math.floor(upg.baseCost * Math.pow(upg.costMult, lvl));
    }

    window.getOemGlobalMultiplier = function() {
        const g = ensureOemState();
        if (!g) return new Decimal(1);

        let mult = new Decimal(1);
        const u = g.oemUpgrades;

        if (u.resonance > 0 && g.flux) {
            const f = g.flux instanceof Decimal ? g.flux : new Decimal(g.flux);
            const logF = Math.max(0, typeof f.log10 === "function" ? f.log10() : Math.log10(Number(f) || 1));
            mult = mult.mul(new Decimal(logF + 1).pow(0.85 * u.resonance));
        }

        if (u.density > 0 && Array.isArray(g.dimensions)) {
            let totalBought = 0;
            for (let i = 0; i < g.dimensions.length; i++) {
                totalBought += Number(g.dimensions[i] && g.dimensions[i].bought) || 0;
            }
            mult = mult.mul(new Decimal(1 + totalBought).pow(0.4 * u.density));
        }

        if (u.bus > 0) {
            mult = mult.mul(new Decimal(10).pow(3 * u.bus));
        }

        return mult;
    };

    window.resetOemOnFlash = function() {
        const g = ensureOemState();
        if (!g) return;

        if (Array.isArray(g.flashUpgrades) && g.flashUpgrades.includes("u7")) {
            renderOemUI();
            return;
        }

        g.oemCores = 0;
        g.oemBought = 0;
        g.oemUpgrades = { resonance: 0, density: 0, bus: 0, discount: 0 };
        renderOemUI();
    };

    function buyOemCore() {
        const g = ensureOemState();
        if (!g) return;
        const cost = getOemCoreCost();
        if (g.flux.gte(cost)) {
            g.flux = g.flux.sub(cost);
            g.oemCores += 1;
            g.oemBought += 1;
            if (typeof window.saveGame === "function") window.saveGame();
            renderOemUI();
        }
    }

    function buyMaxOemCores() {
        const g = ensureOemState();
        if (!g) return;
        let boughtAny = false;
        while (g.flux.gte(getOemCoreCost())) {
            const cost = getOemCoreCost();
            g.flux = g.flux.sub(cost);
            g.oemCores += 1;
            g.oemBought += 1;
            boughtAny = true;
        }
        if (boughtAny) {
            if (typeof window.saveGame === "function") window.saveGame();
            renderOemUI();
        }
    }

    function buyOemUpgrade(upgId) {
        const g = ensureOemState();
        if (!g) return;
        const upg = OEM_UPGRADES.find(function(u) { return u.id === upgId; });
        if (!upg) return;
        const lvl = g.oemUpgrades[upgId] || 0;
        if (lvl >= upg.maxLvl) return;
        const cost = getUpgradeCost(upg);
        if (g.oemCores >= cost) {
            g.oemCores -= cost;
            g.oemUpgrades[upgId] = lvl + 1;
            if (typeof window.saveGame === "function") window.saveGame();
            renderOemUI();
        }
    }

    const tabBar = document.querySelector(".tab-bar");
    if (tabBar && !document.getElementById("tabOemCores")) {
        const btn = document.createElement("button");
        btn.className = "tab-btn";
        btn.id = "tabOemCores";
        btn.innerText = "🔧 OEM Cores";
        const settingsBtn = document.getElementById("settingsTabBtn");
        if (settingsBtn) tabBar.insertBefore(btn, settingsBtn);
        else tabBar.appendChild(btn);
    }

    if (!document.getElementById("oemCoresPanel")) {
        const dimsEl = document.getElementById("dimensionsList") || document.getElementById("flash-btn");
        const gameWrapper = dimsEl && dimsEl.closest(".panel") ? dimsEl.closest(".panel").parentElement : null;
        const view = document.createElement("div");
        view.id = "oemCoresPanel";
        view.className = "panel";
        view.style.display = "none";
        if (gameWrapper && gameWrapper.parentElement) {
            gameWrapper.parentElement.insertBefore(view, gameWrapper.nextSibling);
        } else {
            document.body.appendChild(view);
        }
    }

    function getOemContainer() {
        return document.getElementById("oemCoresPanel");
    }

    const vanillaBtn = "background:#000000; color:#ffffff; padding:5px 10px; font-family:inherit; font-size:13.3333px; cursor:pointer;";
    let oemDomBuilt = false;

    function buildOemDom() {
        const container = getOemContainer();
        if (!container) return;

        let upgHtml = "";
        OEM_UPGRADES.forEach(function(upg) {
            upgHtml +=
                '<div class="control-block" style="margin-bottom:0; display:flex; flex-direction:column; justify-content:space-between;">' +
                    '<div>' +
                        '<div class="control-title" style="display:flex; justify-content:space-between;">' +
                            '<span>' + upg.name + '</span>' +
                            '<span id="oemUpgLvl_' + upg.id + '" style="color:#58a6ff;">Lv. 0/' + upg.maxLvl + '</span>' +
                        '</div>' +
                        '<div class="control-desc" style="font-size:12px; margin-bottom:10px;">' + upg.desc + '</div>' +
                    '</div>' +
                    '<button id="oemUpgBtn_' + upg.id + '" data-oem-upg="' + upg.id + '" style="' + vanillaBtn + ' width:100%;">Upgrade</button>' +
                '</div>';
        });

        container.innerHTML =
            '<div class="panel-header" style="display:flex; justify-content:space-between; align-items:center;">' +
                '<span>🔧 OEM Core Fabricator (Flux → Flash Bridge)</span>' +
                '<span id="oemCoresHeaderCount" style="color:#d2a8ff; font-weight:bold;">OEM Cores: 0</span>' +
            '</div>' +
            '<div class="control-block">' +
                '<div class="control-desc">OEM Cores give <b>no passive boost</b> on their own. Fabricate them using Flux, then spend them below to rework Flux scaling all the way to <b>7.00e777</b>.</div>' +
                '<div style="display:flex; gap:8px; flex-wrap:wrap; align-items:center; margin-top:8px;">' +
                    '<button id="buyOemCoreBtn" style="' + vanillaBtn + '">➕ Fabricate 1 OEM Core</button>' +
                    '<button id="buyMaxOemBtn" style="' + vanillaBtn + ' color:#58a6ff;">⚡ Buy Max</button>' +
                    '<span style="font-size:12px; color:#79c0ff;">Active OEM Scaling Multiplier: <b id="oemActiveMultText">×1.00</b></span>' +
                '</div>' +
            '</div>' +
            '<div style="display:grid; grid-template-columns:repeat(auto-fit, minmax(240px, 1fr)); gap:10px;">' +
                upgHtml +
            '</div>';

        document.getElementById("buyOemCoreBtn").onclick = buyOemCore;
        document.getElementById("buyMaxOemBtn").onclick = buyMaxOemCores;
        container.querySelectorAll("button[data-oem-upg]").forEach(function(btn) {
            btn.onclick = function() {
                buyOemUpgrade(btn.getAttribute("data-oem-upg"));
            };
        });

        oemDomBuilt = true;
    }

    function renderOemUI() {
        const container = getOemContainer();
        const g = ensureOemState();
        if (!container || !g) return;

        if (!oemDomBuilt || !document.getElementById("buyOemCoreBtn")) {
            buildOemDom();
        }

        const fCost = getOemCoreCost();
        const costStr = typeof formatNum === "function" ? formatNum(fCost) : fCost.toExponential(2);
        const multVal = window.getOemGlobalMultiplier();
        const multStr = typeof formatNum === "function" ? formatNum(multVal) : multVal.toExponential(2);
        const canAfford = g.flux.gte(fCost);

        const coresStr = typeof formatNum === "function" ? formatNum(g.oemCores) : String(g.oemCores);
document.getElementById("oemCoresHeaderCount").textContent = "OEM Cores: " + coresStr;


        const buyBtn = document.getElementById("buyOemCoreBtn");
        buyBtn.textContent = "➕ Fabricate 1 OEM Core (Cost: " + costStr + " Flux)";
        buyBtn.style.color = canAfford ? "#3fb950" : "#ff7b72";

        document.getElementById("oemActiveMultText").textContent = "×" + multStr;

        OEM_UPGRADES.forEach(function(upg) {
            const lvl = g.oemUpgrades[upg.id] || 0;
            const maxed = lvl >= upg.maxLvl;
            const cost = getUpgradeCost(upg);
            const affordable = !maxed && g.oemCores >= cost;

            const lvlEl = document.getElementById("oemUpgLvl_" + upg.id);
            const btnEl = document.getElementById("oemUpgBtn_" + upg.id);
            if (lvlEl) lvlEl.textContent = "Lv. " + lvl + "/" + upg.maxLvl;
            if (btnEl) {
                const upgCostStr = typeof formatNum === "function" ? formatNum(cost) : String(cost);
btnEl.textContent = maxed ? "MAXED" : "Upgrade (" + upgCostStr + " OEM Core" + (cost === 1 ? "" : "s") + ")";
                btnEl.style.color = maxed ? "#8b949e" : (affordable ? "#3fb950" : "#ff7b72");
            }
        });
    }

    renderOemUI();

    document.addEventListener("click", function(e) {
        if (e.target.closest("#tabOemCores")) {
            renderOemUI();
            setTimeout(renderOemUI, 20);
        }
    }, true);

    setInterval(function() {
        const panel = getOemContainer();
        if (panel && panel.style.display !== "none") {
            renderOemUI();
        }
    }, 250);
})();
