(function() {
    if (window.__graphsModuleLoaded) return;
    window.__graphsModuleLoaded = true;

    const IRRATIONALS = {
        pi:  { sym: "π", val: Math.PI, name: "Archimedes' Constant (3.14159...)" },
        e:   { sym: "e", val: Math.E, name: "Euler's Number (2.71828...)" },
        phi: { sym: "φ", val: (1 + Math.sqrt(5)) / 2, name: "Golden Ratio (1.61803...)" },
        tau: { sym: "τ", val: Math.PI * 2, name: "Circle Constant (6.28318...)" }
    };

    const SLOTS_META = [
        { id: "dimSlot",  name: "Slot α: Dimension Harmonic", buffLabel: "Dimension Multiplier", debuffLabel: "Tickspeed Drag" },
        { id: "tickSlot", name: "Slot β: Tickspeed Resonance", buffLabel: "Tickspeed Multiplier", debuffLabel: "Cost Scaling Friction" },
        { id: "pktSlot",  name: "Slot γ: Silicon & Coolant Wave", buffLabel: "PKT & Coolant Gain", debuffLabel: "Quantum Leakage" }
    ];

    function ensureGraphState() {
        if (!window.game) return null;
        if (!game.graphState) {
            game.graphState = {
                activeSlot: 0,
                firewallLevel: 1,
                irrationalBotCharges: 3,
                slots: [
                    { expr: "3 * sin(pi * x / 2) + 1.5", compiled: false, buffMult: 1, debuffMult: 1, posArea: 0, negArea: 0 },
                    { expr: "2.5 * cos(e * x) + 0.8", compiled: false, buffMult: 1, debuffMult: 1, posArea: 0, negArea: 0 },
                    { expr: "4 * sin(phi * x) - 0.5", compiled: false, buffMult: 1, debuffMult: 1, posArea: 0, negArea: 0 }
                ]
            };
        }
        return game.graphState;
    }

    function getFirewallConfig() {
        const gs = ensureGraphState();
        const lvl = gs ? gs.firewallLevel : 1;
        return {
            level: lvl,
            maxLength: 28 + lvl * 8,
            maxMagnitude: 8 + lvl * 4,
            minNegRatio: Math.max(0.12, 0.35 - lvl * 0.03), // Must have at least X% negative area vs positive area
            upgradeCostPkt: Math.floor(2e6 * Math.pow(6.5, lvl - 1))
        };
    }

    // Safe sandboxed mathematical expression compiler
    function compileMathFn(rawExpr) {
        if (!rawExpr || typeof rawExpr !== "string") return { error: "Empty expression." };
        const cleaned = rawExpr.trim().toLowerCase();
        if (cleaned.length > 80) return { error: "Expression exceeds 80 characters." };

        // Reject any dangerous characters or identifiers
        const stripped = cleaned
            .replace(/\b(sin|cos|tan|abs|sqrt|log|ln|exp|min|max|pi|e|phi|tau|x)\b/g, "")
            .replace(/[0-9+\-*/^().,\s]/g, "");
        if (stripped.length > 0) {
            return { error: "Blocked token(s): " + stripped };
        }

        const jsExpr = cleaned
            .replace(/\^/g, "**")
            .replace(/\bpi\b/g, "Math.PI")
            .replace(/\btau\b/g, "(Math.PI*2)")
            .replace(/\bphi\b/g, "1.618033988749895")
            .replace(/\be\b/g, "Math.E")
            .replace(/\bsin\b/g, "Math.sin")
            .replace(/\bcos\b/g, "Math.cos")
            .replace(/\btan\b/g, "Math.tan")
            .replace(/\babs\b/g, "Math.abs")
            .replace(/\bsqrt\b/g, "Math.sqrt")
            .replace(/\bln\b/g, "Math.log")
            .replace(/\blog\b/g, "Math.log10")
            .replace(/\bmin\b/g, "Math.min")
            .replace(/\bmax\b/g, "Math.max");

        try {
            const fn = new Function("x", "return (" + jsExpr + ");");
            const test = fn(1.5);
            if (typeof test !== "number" || Number.isNaN(test)) {
                return { error: "Function returned NaN at x = 1.5." };
            }
            return { fn, raw: cleaned };
        } catch (err) {
            return { error: "Syntax error in f(x)." };
        }
    }

    // Evaluates function across [-10, 10] and runs Buff Decomposition Firewall audit
    function analyzeFunction(expr) {
        const fw = getFirewallConfig();
        const compiled = compileMathFn(expr);
        if (compiled.error) return { ok: false, reason: compiled.error };

        if (compiled.raw.length > fw.maxLength) {
            return { ok: false, reason: `Firewall Limit: Max ${fw.maxLength} chars (current: ${compiled.raw.length}).` };
        }

        const hasIrrational = /\b(pi|e|phi|tau)\b/.test(compiled.raw);
        if (!hasIrrational) {
            return { ok: false, reason: "Firewall Rule: Function must include an irrational constant (π, e, φ, or τ)." };
        }

        const samples = 240;
        const xMin = -10, xMax = 10;
        const dx = (xMax - xMin) / samples;
        let posArea = 0;
        let negArea = 0;
        let peakAbs = 0;
        const points = [];

        for (let i = 0; i <= samples; i++) {
            const x = xMin + i * dx;
            let y = 0;
            try {
                y = compiled.fn(x);
                if (!Number.isFinite(y)) y = 0;
            } catch (e) {
                y = 0;
            }
            if (Math.abs(y) > peakAbs) peakAbs = Math.abs(y);
            if (y > 0) posArea += y * dx;
            else if (y < 0) negArea += Math.abs(y) * dx;
            points.push({ x, y });
        }

        if (peakAbs > fw.maxMagnitude) {
            return {
                ok: false,
                points,
                reason: `Firewall Amplitude Trip: |f(x)| peaked at ${peakAbs.toFixed(2)} (Max allowed: ${fw.maxMagnitude}).`
            };
        }

        const requiredNeg = posArea * fw.minNegRatio;
        if (posArea <= 0.5) {
            return { ok: false, points, reason: "Positive buff area too weak (needs > 0.50)." };
        }
        if (negArea < requiredNeg) {
            return {
                ok: false,
                points,
                reason: `Buff Decomposition Firewall: Negative debuff area (${negArea.toFixed(2)}) < ${(fw.minNegRatio * 100).toFixed(0)}% of positive buff (${requiredNeg.toFixed(2)} needed).`
            };
        }

        // Balance reward: higher net positive wave + deeper harmonic oscillation = stronger buff, tempered by debuff
        const buffMult = Math.pow(1 + posArea * 0.45, 1.35 + fw.level * 0.15);
        const debuffMult = Math.max(0.25, 1 / (1 + negArea * 0.04));

        return {
            ok: true,
            points,
            posArea,
            negArea,
            buffMult,
            debuffMult
        };
    }

    function drawGraphCanvas(canvas, analysis) {
        if (!canvas) return;
        const ctx = canvas.getContext("2d");
        const w = canvas.width;
        const h = canvas.height;
        const fw = getFirewallConfig();

        ctx.fillStyle = "#06090f";
        ctx.fillRect(0, 0, w, h);

        const yRange = fw.maxMagnitude * 1.15;
        const toPxX = x => ((x + 10) / 20) * w;
        const toPxY = y => h / 2 - (y / yRange) * (h / 2);

        // Grid lines
        ctx.strokeStyle = "#161f2c";
        ctx.lineWidth = 1;
        for (let gx = -10; gx <= 10; gx += 2) {
            const px = toPxX(gx);
            ctx.beginPath(); ctx.moveTo(px, 0); ctx.lineTo(px, h); ctx.stroke();
        }
        const yStep = Math.max(2, Math.round(yRange / 5));
        for (let gy = -yStep * 5; gy <= yStep * 5; gy += yStep) {
            const py = toPxY(gy);
            ctx.beginPath(); ctx.moveTo(0, py); ctx.lineTo(w, py); ctx.stroke();
        }

        // Firewall amplitude ceiling & floor dashed lines
        ctx.save();
        ctx.setLineDash([5, 5]);
        ctx.strokeStyle = "#f85149";
        ctx.lineWidth = 1.2;
        const topClamp = toPxY(fw.maxMagnitude);
        const botClamp = toPxY(-fw.maxMagnitude);
        ctx.beginPath(); ctx.moveTo(0, topClamp); ctx.lineTo(w, topClamp); ctx.stroke();
        ctx.beginPath(); ctx.moveTo(0, botClamp); ctx.lineTo(w, botClamp); ctx.stroke();
        ctx.restore();

        // X & Y Axes
        ctx.strokeStyle = "#3b4758";
        ctx.lineWidth = 1.5;
        ctx.beginPath(); ctx.moveTo(0, h / 2); ctx.lineTo(w, h / 2); ctx.stroke();
        ctx.beginPath(); ctx.moveTo(w / 2, 0); ctx.lineTo(w / 2, h); ctx.stroke();

        if (!analysis || !analysis.points || analysis.points.length === 0) return;

        // Fill positive buff (green) and negative debuff (red) areas
        const zeroY = h / 2;
        for (let i = 0; i < analysis.points.length - 1; i++) {
            const p1 = analysis.points[i];
            const p2 = analysis.points[i + 1];
            const x1 = toPxX(p1.x), y1 = toPxY(p1.y);
            const x2 = toPxX(p2.x), y2 = toPxY(p2.y);

            ctx.beginPath();
            ctx.moveTo(x1, zeroY);
            ctx.lineTo(x1, y1);
            ctx.lineTo(x2, y2);
            ctx.lineTo(x2, zeroY);
            ctx.closePath();
            ctx.fillStyle = (p1.y + p2.y) >= 0 ? "rgba(63, 185, 80, 0.22)" : "rgba(248, 81, 73, 0.22)";
            ctx.fill();
        }

        // Plot main curve
        ctx.strokeStyle = analysis.ok ? "#58a6ff" : "#ffa657";
        ctx.lineWidth = 2.4;
        ctx.beginPath();
        analysis.points.forEach((pt, idx) => {
            const px = toPxX(pt.x);
            const py = Math.max(-10, Math.min(h + 10, toPxY(pt.y)));
            if (idx === 0) ctx.moveTo(px, py);
            else ctx.lineTo(px, py);
        });
        ctx.stroke();
    }

    // Create dedicated sidebar tab + panel (auto-discovered by ui-polish.js)
    const tabBar = document.querySelector(".tab-bar");
    if (tabBar && !document.getElementById("tabGraphs")) {
        const btn = document.createElement("button");
        btn.className = "tab-btn";
        btn.id = "tabGraphs";
        btn.innerText = "📈 Graph Plotter";
        const settingsBtn = document.getElementById("settingsTabBtn");
        if (settingsBtn) tabBar.insertBefore(btn, settingsBtn);
        else tabBar.appendChild(btn);
    }

    if (!document.getElementById("graphsPanel")) {
        const contentArea = document.getElementById("contentArea") || document.body;
        const view = document.createElement("div");
        view.id = "graphsPanel";
        view.className = "panel";
        view.style.display = "none";
        contentArea.appendChild(view);
    }
    function renderGraphsPanel() {
        const panel = document.getElementById("graphsPanel");
        const gs = ensureGraphState();
        if (!panel || !gs) return;

        const fw = getFirewallConfig();
        const slotIdx = gs.activeSlot;
        const slot = gs.slots[slotIdx];
        const slotMeta = SLOTS_META[slotIdx];
        const preview = analyzeFunction(slot.expr);
        const pkt = Number(game.lithoPackets) || 0;

        const vanillaBtn = "background:#000000; color:#ffffff; cursor:pointer;";

        const slotTabsHtml = SLOTS_META.map((m, i) => `
            <button data-gslot="${i}" style="background:${i === slotIdx ? "#1b2838" : "#000000"}; color:${i === slotIdx ? "#58a6ff" : "#8b949e"}; font-weight:${i === slotIdx ? "bold" : "normal"}; cursor:pointer;">
                ${m.name} ${gs.slots[i].compiled ? "✅" : ""}
            </button>
        `).join("");

        const irrationalBtnsHtml = Object.keys(IRRATIONALS).map(k => `
            <button data-irr="${k}" title="${IRRATIONALS[k].name}" style="background:#000000; color:#d2a8ff; font-family:Consolas,monospace; cursor:pointer;">
                + ${IRRATIONALS[k].sym} (${k})
            </button>
        `).join("");

        panel.innerHTML = `
            <div class="panel-header" style="display:flex; justify-content:space-between; flex-wrap:wrap; gap:8px;">
                <span>📈 Manual Algebraic Graph Plotter</span>
                <span style="color:#d2a8ff;">Firewall Lv.${fw.level} | Max |f(x)|: <b>±${fw.maxMagnitude}</b> | Min Debuff Ratio: <b>${(fw.minNegRatio * 100).toFixed(0)}%</b></span>
            </div>

            <div class="control-block">
                <div class="control-title">🛡️ Buff Decomposition Firewall & Irrational Bot</div>
                <div class="control-desc" style="margin-bottom:8px;">
                    Write a continuous wave <code>f(x)</code> over <code>x ∈ [-10, 10]</code> using at least one irrational constant (<code>pi, e, phi, tau</code>).
                    Positive area (green) powers your buff; negative area (red) applies a counter-debuff required to pass the Firewall!
                </div>
                <div style="display:flex; gap:8px; flex-wrap:wrap; align-items:center;">
                    <button id="upgradeFirewallBtn" ${pkt >= fw.upgradeCostPkt ? "" : "disabled"} style="background:#000000; color:#3fb950; cursor:pointer;">
                        ⬆️ Upgrade Firewall (Cost: ${typeof formatNum === "function" ? formatNum(fw.upgradeCostPkt) : fw.upgradeCostPkt} PKT)
                    </button>
                    <button id="irrationalBotBtn" style="background:#000000; color:#ffd54f; cursor:pointer;">
                        ⁉️ Irrational Auto-Wave
                    </button>
                </div>
            </div>

            <div style="display:flex; gap:8px; flex-wrap:wrap; margin-bottom:12px;">
                ${slotTabsHtml}
            </div>

            <div class="control-block" style="margin-bottom:0;">
                <div style="display:flex; justify-content:space-between; flex-wrap:wrap; gap:6px; margin-bottom:8px;">
                    <span class="control-title" style="margin:0;">${slotMeta.name}</span>
                    <span style="font-size:12px; color:#8b949e;">
                        Active Effect: <b style="color:#3fb950;">x${slot.buffMult.toFixed(2)} ${slotMeta.buffLabel}</b> |
                        Debuff: <b style="color:#ff7b72;">x${slot.debuffMult.toFixed(2)} ${slotMeta.debuffLabel}</b>
                    </span>
                </div>

                <div style="display:flex; gap:6px; flex-wrap:wrap; align-items:center; margin-bottom:8px;">
                    <span style="font-family:Consolas,monospace; font-size:14px; color:#58a6ff;">f(x) =</span>
                    <input id="graphExprInput" type="text" value="${slot.expr}" style="flex:1; min-width:220px; font-family:Consolas,monospace; font-size:13px; background:#05070a; color:#7ee787; border:1px solid #30363d; padding:5px 8px;">
                    <button id="compileGraphBtn" style="${vanillaBtn} color:#58a6ff; font-weight:bold;">▶ Compile Wave</button>
                </div>

                <div style="display:flex; gap:6px; flex-wrap:wrap; align-items:center; margin-bottom:10px;">
                    <span style="font-size:11px; color:#8b949e;">Irrational Constants:</span>
                    ${irrationalBtnsHtml}
                </div>

                <canvas id="graphPlotCanvas" width="880" height="260" style="width:100%; height:260px; border:1px solid #30363d; display:block; margin-bottom:8px;"></canvas>

                <div id="graphAuditStatus" style="font-family:Consolas,monospace; font-size:12px; color:${preview.ok ? "#3fb950" : "#ff7b72"};">
                    ${preview.ok
                        ? `✅ FIREWALL PASSED — +Area: ${preview.posArea.toFixed(2)} | -Area: ${preview.negArea.toFixed(2)} | Projected Buff: x${preview.buffMult.toFixed(2)} | Debuff: x${preview.debuffMult.toFixed(2)}`
                        : `⚠️ ${preview.reason}`}
                </div>
            </div>`;

        const canvas = document.getElementById("graphPlotCanvas");
        drawGraphCanvas(canvas, preview);

        const inputEl = document.getElementById("graphExprInput");
        inputEl.oninput = function() {
            slot.expr = inputEl.value;
            const live = analyzeFunction(slot.expr);
            drawGraphCanvas(canvas, live);
            const st = document.getElementById("graphAuditStatus");
            if (st) {
                st.style.color = live.ok ? "#3fb950" : "#ff7b72";
                st.textContent = live.ok
                    ? `✅ FIREWALL PASSED — +Area: ${live.posArea.toFixed(2)} | -Area: ${live.negArea.toFixed(2)} | Projected Buff: x${live.buffMult.toFixed(2)} | Debuff: x${live.debuffMult.toFixed(2)}`
                    : `⚠️ ${live.reason}`;
            }
        };

        panel.querySelectorAll("button[data-gslot]").forEach(b => {
            b.onclick = () => { gs.activeSlot = Number(b.getAttribute("data-gslot")); renderGraphsPanel(); };
        });

        panel.querySelectorAll("button[data-irr]").forEach(b => {
            b.onclick = () => {
                const sym = b.getAttribute("data-irr");
                inputEl.value = (inputEl.value + " " + sym).trim();
                inputEl.dispatchEvent(new Event("input"));
            };
        });

        document.getElementById("irrationalBotBtn").onclick = () => {
            const amp = (fw.maxMagnitude * 0.78).toFixed(1);
            const presets = [
                `${amp} * sin(pi * x / 2) + ${(amp * 0.35).toFixed(1)}`,
                `${amp} * cos(phi * x) + ${(amp * 0.32).toFixed(1)}`,
                `${amp} * sin(tau * x / 3) + ${(amp * 0.38).toFixed(1)}`,
                `${(amp * 0.85).toFixed(1)} * cos(e * x / 1.5) + ${(amp * 0.3).toFixed(1)}`
            ];
            inputEl.value = presets[Math.floor(Math.random() * presets.length)];
            inputEl.dispatchEvent(new Event("input"));
        };

        document.getElementById("compileGraphBtn").onclick = () => {
            const res = analyzeFunction(inputEl.value);
            if (!res.ok) return;
            slot.expr = inputEl.value;
            slot.compiled = true;
            slot.posArea = res.posArea;
            slot.negArea = res.negArea;
            slot.buffMult = res.buffMult;
            slot.debuffMult = res.debuffMult;
            if (!Array.isArray(game.compiledGraphs)) game.compiledGraphs = [];
            if (!game.compiledGraphs.includes(slotMeta.id)) game.compiledGraphs.push(slotMeta.id);
            if (typeof window.saveGame === "function") window.saveGame();
            renderGraphsPanel();
        };

        document.getElementById("upgradeFirewallBtn").onclick = () => {
            if ((Number(game.lithoPackets) || 0) < fw.upgradeCostPkt) return;
            game.lithoPackets -= fw.upgradeCostPkt;
            gs.firewallLevel += 1;
            if (typeof window.saveGame === "function") window.saveGame();
            renderGraphsPanel();
        };
    }

    window.getGraphMultipliers = function() {
        const gs = ensureGraphState();
        if (!gs) return { dimMult: 1, tickMult: 1, pktMult: 1 };
        const s0 = gs.slots[0], s1 = gs.slots[1], s2 = gs.slots[2];
        return {
            dimMult: (s0.compiled ? s0.buffMult : 1),
            tickMult: (s1.compiled ? s1.buffMult : 1) * (s0.compiled ? s0.debuffMult : 1),
            pktMult: (s2.compiled ? s2.buffMult : 1)
        };
    };

    window.renderGraphsPanel = renderGraphsPanel;
})();