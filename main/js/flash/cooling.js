(function() {
    if (window.__systemCoolingLoaded) return;
    window.__systemCoolingLoaded = true;

    const COOLANT_CAP = new Decimal("1.79e308");
    const UNLOCK_COST = 100;

    function D(v) {
        if (v instanceof Decimal) return v;
        if (v && typeof v === "object" && "mantissa" in v && "exponent" in v) {
            return Decimal.fromMantissaExponent(v.mantissa, v.exponent);
        }
        return new Decimal(v ?? 1);
    }

    function ensureCoolingState() {
        if (!window.game) return null;
        if (!game.cooling) {
            game.cooling = {
                unlocked: false,
                coolant: new Decimal(1),
                chanceUpgrades: 0,   
                intervalUpgrades: 0,  
                maxCondenserUpgrades: 0, 
                condensers: 0          
            };
        }
        game.cooling.coolant = D(game.cooling.coolant ?? 1);
        if (game.cooling.coolant.lt(1)) game.cooling.coolant = new Decimal(1);
        game.cooling.chanceUpgrades = Number(game.cooling.chanceUpgrades) || 0;
        game.cooling.intervalUpgrades = Number(game.cooling.intervalUpgrades) || 0;
        game.cooling.maxCondenserUpgrades = Number(game.cooling.maxCondenserUpgrades) || 0;
        game.cooling.condensers = Number(game.cooling.condensers) || 0;
        if (game.cooling.unlocked) game.coolingUnlocked = true;
        game.cryoCondensers = game.cooling.condensers;
        return game.cooling;
    }

    function getCoolingStats() {
        const c = ensureCoolingState();
        if (!c) return { mult: new Decimal(1), cycleMs: 1000, growthPerCycle: 1.02, maxCondensers: 1 };

        const cycleMs = Math.max(50, Math.round(1000 * Math.pow(0.88, c.intervalUpgrades)));
       
        const growthPerCycle = 1.02 + c.chanceUpgrades * 0.015;
       
        const maxCondensers = 1 + c.maxCondenserUpgrades;

        const logCoolant = Math.max(0, Number(c.coolant.log10()) || 0);
        const expPower = 0.18 + c.condensers * 0.04;
        const mult = logCoolant > 0 ? new Decimal(10).pow(logCoolant * expPower) : new Decimal(1);

        return {
            mult,
            cycleMs,
            growthPerCycle,
            maxCondensers,
            chanceCost: Math.floor(40 * Math.pow(2.4, c.chanceUpgrades)),
            intervalCost: Math.floor(60 * Math.pow(2.8, c.intervalUpgrades)),
            capCost: Math.floor(120 * Math.pow(3.5, c.maxCondenserUpgrades))
        };
    }

    function mountCoolingSection() {
        const flashPanel = document.getElementById("flashUpgradesPanel");
        if (!flashPanel) return null;
        let box = document.getElementById("systemCoolingSection");
        if (!box) {
            box = document.createElement("div");
            box.id = "systemCoolingSection";
            box.className = "control-block";
            box.style.marginTop = "16px";
            box.style.marginBottom = "0";
            box.style.borderColor = "#38bdf8";
            flashPanel.appendChild(box);
        }
        return box;
    }

    function renderCoolingUI() {
        const box = mountCoolingSection();
        const c = ensureCoolingState();
        if (!box || !c) return;

        const flashCores = Number(game.flashCores) || 0;
        const reqMet = window.REQ ? window.REQ.isUnlocked("cooling") : (flashCores >= UNLOCK_COST);
        const stats = getCoolingStats();
        const vanillaBtn = "background:#000000; color:#ffffff; cursor:pointer;";

        if (!c.unlocked) {
            box.innerHTML = `
                <div class="control-title" style="color:#38bdf8;">❄️ Cryo-Loop System Cooling (Replicanti Sublayer)</div>
                <div class="control-desc" style="margin-bottom:8px;">
                    Initialize a self-replicating liquid-helium cooling loop using Flash Cores. Coolant multiplies exponentially every cycle and boosts all 9 Dimensions!
                </div>
                <button id="unlockCoolingBtn" ${flashCores >= UNLOCK_COST ? "" : "disabled"} style="${vanillaBtn} color:#38bdf8; font-weight:bold;">
                    ❄️ Initialize Cryo-Loop (Cost: ${UNLOCK_COST} ⚡ Flash Cores)
                </button>
                <span style="font-size:11px; color:#8b949e; margin-left:8px;">Requirement: ${window.REQ ? window.REQ.getLabel("cooling") : "100 ⚡ Flash Cores"}</span>
            `;
            const uBtn = document.getElementById("unlockCoolingBtn");
            if (uBtn) {
                uBtn.onclick = () => {
                    if ((Number(game.flashCores) || 0) < UNLOCK_COST) return;
                    game.flashCores -= UNLOCK_COST;
                    c.unlocked = true;
                    game.coolingUnlocked = true;
                    if (typeof window.saveGame === "function") window.saveGame();
                    renderCoolingUI();
                };
            }
            return;
        }

        const atCap = c.coolant.gte(COOLANT_CAP);
        const canCondense = atCap && c.condensers < stats.maxCondensers;
        const fNum = v => (typeof formatNum === "function" ? formatNum(v) : String(v));

        box.innerHTML = `
            <div style="display:flex; justify-content:space-between; align-items:center; flex-wrap:wrap; gap:8px; margin-bottom:8px;">
                <div class="control-title" style="color:#38bdf8; margin:0;">❄️ Cryo-Loop System Cooling</div>
                <div style="font-size:12px; color:#7dd3fc;">
                    Cryo-Condensers: <b>${c.condensers} / ${stats.maxCondensers}</b> (+4% Exponent Power each)
                </div>
            </div>

            <div class="control-desc" style="margin-bottom:10px; line-height:1.5;">
                Active Coolant: <strong style="color:#38bdf8; font-size:14px;">${fNum(c.coolant)}</strong> / 1.79e308
                &nbsp;→&nbsp; Dimension Multiplier: <strong style="color:#3fb950;">x${fNum(stats.mult)}</strong><br>
                Cycle Speed: <b>${stats.cycleMs}ms</b> (${(1000 / stats.cycleMs).toFixed(1)}/sec) &nbsp;|&nbsp; Growth / Cycle: <b>x${stats.growthPerCycle.toFixed(3)}</b>
            </div>

            <div style="display:grid; grid-template-columns:repeat(auto-fit, minmax(220px, 1fr)); gap:8px; margin-bottom:10px;">
                <button id="coolChanceBtn" ${flashCores >= stats.chanceCost ? "" : "disabled"} style="${vanillaBtn} text-align:left;">
                    🔁 Pump Replication Rate (Lv.${c.chanceUpgrades})<br>
                    <span style="font-size:11px; color:#58a6ff;">+1.5% Cycle Growth — Cost: ${fNum(stats.chanceCost)} ⚡</span>
                </button>
                <button id="coolIntervalBtn" ${flashCores >= stats.intervalCost && stats.cycleMs > 50 ? "" : "disabled"} style="${vanillaBtn} text-align:left;">
                    ⏱️ Thermal Cycle Interval (Lv.${c.intervalUpgrades})<br>
                    <span style="font-size:11px; color:#d2a8ff;">${stats.cycleMs <= 50 ? "MAXED (50ms)" : "-12% Cycle Time — Cost: " + fNum(stats.intervalCost) + " ⚡"}</span>
                </button>
                <button id="coolCapBtn" ${flashCores >= stats.capCost ? "" : "disabled"} style="${vanillaBtn} text-align:left;">
                    🧊 Condenser Bay Capacity (Lv.${c.maxCondenserUpgrades})<br>
                    <span style="font-size:11px; color:#3fb950;">+1 Max Condenser — Cost: ${fNum(stats.capCost)} ⚡</span>
                </button>
            </div>

            <div>
                <button id="condenseCoolantBtn" ${canCondense ? "" : "disabled"} style="${vanillaBtn} color:${canCondense ? "#ffd54f" : "#8b949e"}; font-weight:bold;">
                    💎 Condense 1.79e308 Coolant → +1 Cryo-Condenser (${canCondense ? "READY!" : atCap ? "Max Condensers Reached" : "Requires 1.79e308 Coolant"})
                </button>
            </div>
        `;

        document.getElementById("coolChanceBtn").onclick = () => {
            if ((Number(game.flashCores) || 0) < stats.chanceCost) return;
            game.flashCores -= stats.chanceCost;
            c.chanceUpgrades += 1;
            renderCoolingUI();
        };
        document.getElementById("coolIntervalBtn").onclick = () => {
            if ((Number(game.flashCores) || 0) < stats.intervalCost || stats.cycleMs <= 50) return;
            game.flashCores -= stats.intervalCost;
            c.intervalUpgrades += 1;
            renderCoolingUI();
        };
        document.getElementById("coolCapBtn").onclick = () => {
            if ((Number(game.flashCores) || 0) < stats.capCost) return;
            game.flashCores -= stats.capCost;
            c.maxCondenserUpgrades += 1;
            renderCoolingUI();
        };
        document.getElementById("condenseCoolantBtn").onclick = () => {
            if (!canCondense) return;
            c.coolant = new Decimal(1);
            c.condensers += 1;
            game.cryoCondensers = c.condensers;
            if (typeof window.saveGame === "function") window.saveGame();
            renderCoolingUI();
        };
    }

    setInterval(function() {
        const c = ensureCoolingState();
        if (!c || !c.unlocked) return;
        const stats = getCoolingStats();
        const cyclesThisTick = 50 / stats.cycleMs;
        const factor = Math.pow(stats.growthPerCycle, cyclesThisTick);
        c.coolant = c.coolant.mul(factor);
        if (c.coolant.gt(COOLANT_CAP)) c.coolant = new Decimal(COOLANT_CAP);

        const flashPanel = document.getElementById("flashUpgradesPanel");
        if (flashPanel && flashPanel.style.display !== "none") {
            renderCoolingUI();
        }
    }, 50);

    setInterval(function() {
        const flashPanel = document.getElementById("flashUpgradesPanel");
        if (flashPanel && flashPanel.style.display !== "none" && !document.getElementById("systemCoolingSection")) {
            renderCoolingUI();
        }
    }, 250);

    window.getCoolingMultiplier = function() {
        return getCoolingStats().mult;
    };
    window.getCryoCondensers = function() {
        const c = ensureCoolingState();
        return c ? c.condensers : 0;
    };
    window.renderCoolingUI = renderCoolingUI;
})();