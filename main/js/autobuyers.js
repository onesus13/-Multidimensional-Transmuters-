(function() {
    if (window.__autobuyersLoaded) return;
    window.__autobuyersLoaded = true;

    const blackBtn = "background:#000000; color:#ffffff; border:1px solid #555555; padding:5px 10px; font-family:Consolas,monospace; font-size:12px; cursor:pointer;";

    function ensureAutoState() {
        if (!window.game) return null;
        if (!Array.isArray(game.autoDims) || game.autoDims.length < 9) game.autoDims = Array(9).fill(false);
        if (typeof game.autoTickspeed !== "boolean") game.autoTickspeed = false;
        if (typeof game.autoMode !== "string") game.autoMode = "single";
        if (typeof game.autoPriority !== "string") game.autoPriority = "topDown";
        if (typeof game.autoPaused !== "boolean") game.autoPaused = false;
        if (typeof game.autoOem !== "boolean") game.autoOem = false;
        if (typeof game.autoFlash !== "boolean") game.autoFlash = false;
        if (typeof game.autoFlashTarget !== "number" || game.autoFlashTarget < 1) game.autoFlashTarget = 10;
        if (typeof game.autoShrink !== "boolean") game.autoShrink = false;
        if (typeof game.autoGalaxy !== "boolean") game.autoGalaxy = false;
        if (typeof game.autoScript !== "string") {
            game.autoScript = [
                "# TRANSMUTER AUTOMATION SCRIPT",
                "DIMS = ALL",
                "TICKSPEED = ON",
                "MODE = TO_10",
                "ORDER = T9_TO_T1",
                "AUTO_OEM = OFF",
                "AUTO_FLASH_AT = 10",
                "AUTO_SHRINK = OFF",
                "AUTO_GALAXY = OFF"
            ].join("\n");
        }
        return game;
    }

    function isBulkMaxUnlocked() {
        const g = ensureAutoState();
        if (!g) return false;
        return Boolean((g.oemUpgrades && g.oemUpgrades.prefetch >= 1) || g.infinityBroken || (Array.isArray(g.flashUpgrades) && g.flashUpgrades.length >= 2));
    }

    function executeDimAuto(tierIdx) {
        const g = ensureAutoState();
        if (!g || !g.dimensions || !g.dimensions[tierIdx] || g.dimensions[tierIdx].unlocked === false) return;
        const mode = (g.autoMode === "max" && !isBulkMaxUnlocked()) ? "to10" : g.autoMode;
        if (typeof window.buyDim === "function") {
            if (mode === "single") window.buyDim(tierIdx, false);
            else if (mode === "to10") window.buyDim(tierIdx, true);
            else if (mode === "max") {
                let guard = 0;
                while (guard++ < 200 && g.flux && g.dimensions[tierIdx].cost && g.flux.gte(g.dimensions[tierIdx].cost)) {
                    window.buyDim(tierIdx, true);
                }
            }
        }
    }

    function executeTickspeedAuto() {
        const g = ensureAutoState();
        if (!g || typeof window.buyTickspeed !== "function") return;
        const mode = (g.autoMode === "max" && !isBulkMaxUnlocked()) ? "to10" : g.autoMode;
        const loops = mode === "max" ? 40 : (mode === "to10" ? 10 : 1);
        for (let i = 0; i < loops; i++) {
            if (g.flux && g.tickspeedCost && g.flux.lt(g.tickspeedCost)) break;
            window.buyTickspeed();
        }
    }

    function runAutobuyerTick() {
        const g = ensureAutoState();
        if (!g || g.autoPaused) return;
        if (g.autoTickspeed) executeTickspeedAuto();
        if (g.autoPriority === "topDown") {
            for (let i = 8; i >= 0; i--) if (g.autoDims[i]) executeDimAuto(i);
        } else {
            for (let i = 0; i < 9; i++) if (g.autoDims[i]) executeDimAuto(i);
        }
        if (g.autoOem && (g.oemBought >= 5 || g.infinityBroken)) {
            const maxOemBtn = document.getElementById("buyMaxOemBtn");
            if (maxOemBtn) maxOemBtn.click();
        }
        if (g.autoFlash && g.infinityBroken && typeof window.performTransmuterFlash === "function") {
            const flashBtn = document.getElementById("flash-btn");
            if (flashBtn && !flashBtn.disabled) {
                const match = flashBtn.textContent.match(/\+([\d.eE+]+)/);
                const pending = match ? Number(match[1]) : 0;
                if (pending >= g.autoFlashTarget) window.performTransmuterFlash();
            }
        }
        if (g.autoShrink && window.lithoCore && typeof window.lithoCore.shrinkTransistors === "function") {
            window.lithoCore.shrinkTransistors();
        }
        if (g.autoGalaxy && window.lithoGalaxies && typeof window.lithoGalaxies.buyRamGalaxy === "function") {
            for (let i = 17; i >= 0; i--) {
                window.lithoGalaxies.buyRamGalaxy(i);
            }
        }
    }

    function compileAutoScript(text) {
        const g = ensureAutoState();
        if (!g) return "ERR: No game state.";
        g.autoScript = text;
        let log = [];

        text.split(/\r?\n/).forEach(raw => {
            const line = raw.trim().toUpperCase();
            if (!line || line.startsWith("#") || line.startsWith("//")) return;
            const parts = line.split("=");
            const key = (parts[0] || "").trim();
            const val = (parts[1] || "").trim();

            if (key === "DIMS") {
                if (val === "ALL" || val === "ON") {
                    g.autoDims = Array(9).fill(true);
                    log.push("DIMS=ALL");
                } else if (val === "NONE" || val === "OFF") {
                    g.autoDims = Array(9).fill(false);
                    log.push("DIMS=NONE");
                } else {
                    const next = Array(9).fill(false);
                    val.split(",").forEach(tok => {
                        const n = Number(tok.replace(/[^0-9]/g, ""));
                        if (n >= 1 && n <= 9) next[n - 1] = true;
                    });
                    g.autoDims = next;
                    log.push("DIMS=" + val);
                }
            } else if (key === "TICKSPEED") {
                g.autoTickspeed = (val === "ON" || val === "TRUE" || val === "1");
                log.push("TICK=" + (g.autoTickspeed ? "ON" : "OFF"));
            } else if (key === "MODE") {
                if (val.includes("MAX")) g.autoMode = isBulkMaxUnlocked() ? "max" : "to10";
                else if (val.includes("10")) g.autoMode = "to10";
                else g.autoMode = "single";
                log.push("MODE=" + g.autoMode.toUpperCase());
            } else if (key === "ORDER") {
                g.autoPriority = val.includes("T1_TO_T9") ? "bottomUp" : "topDown";
                log.push("ORDER=" + (g.autoPriority === "topDown" ? "T9->T1" : "T1->T9"));
            } else if (key === "AUTO_OEM") {
                g.autoOem = (val === "ON" || val === "TRUE" || val === "1");
                log.push("OEM=" + (g.autoOem ? "ON" : "OFF"));
            } else if (key === "AUTO_FLASH_AT") {
                const num = Number(val);
                if (num >= 1) { g.autoFlash = true; g.autoFlashTarget = num; log.push("FLASH>=" + num); }
            } else if (key === "AUTO_FLASH") {
                g.autoFlash = (val === "ON" || val === "TRUE" || val === "1");
                log.push("FLASH=" + (g.autoFlash ? "ON" : "OFF"));
            } else if (key === "AUTO_SHRINK") {
                g.autoShrink = (val === "ON" || val === "TRUE" || val === "1");
                log.push("SHRINK=" + (g.autoShrink ? "ON" : "OFF"));
            } else if (key === "AUTO_GALAXY") {
                g.autoGalaxy = (val === "ON" || val === "TRUE" || val === "1");
                log.push("GALAXY=" + (g.autoGalaxy ? "ON" : "OFF"));
            }
        });

        if (typeof window.saveGame === "function") window.saveGame();
        return log.length ? "COMPILED OK -> " + log.join(" | ") : "WARN: No valid directives compiled.";
    }

    const tabBar = document.querySelector(".tab-bar");
    if (tabBar && !document.getElementById("tabAutobuyers")) {
        const btn = document.createElement("button");
        btn.className = "tab-btn";
        btn.id = "tabAutobuyers";
        btn.innerText = "🤖 Autobuyers";
        const settingsBtn = document.getElementById("settingsTabBtn");
        if (settingsBtn) tabBar.insertBefore(btn, settingsBtn);
        else tabBar.appendChild(btn);
    }

    if (!document.getElementById("autobuyersPanel")) {
        const container = document.getElementById("contentArea") || document.body;
        const view = document.createElement("div");
        view.id = "autobuyersPanel";
        view.className = "panel";
        view.style.display = "none";
        container.appendChild(view);
    }

    function renderAutobuyersPanel() {
        const panel = document.getElementById("autobuyersPanel");
        const g = ensureAutoState();
        if (!panel || !g) return;

        const activeTiers = g.autoDims.map((on, i) => on ? ("T" + (i + 1)) : null).filter(Boolean).join(",") || "NONE";

        panel.innerHTML = `
            <div class="panel-header" style="display:flex; justify-content:space-between; flex-wrap:wrap; gap:8px;">
                <span>🤖 Programmable Automator Console</span>
                <span style="color:#58a6ff;">Cycle: <b>120ms</b> | Master: <b style="color:${g.autoPaused ? "#f85149" : "#3fb950"};">${g.autoPaused ? "HALTED" : "EXECUTING"}</b></span>
            </div>

            <div class="control-block">
                <div class="control-title">📘 Quick Kickstart Guide</div>
                <div class="control-desc" style="margin-bottom:0; line-height:1.55;">
                    • All automation routing is controlled by writing directives in the <b>Automator Script Console</b> below and clicking <b>▶ Compile & Execute</b>.<br>
                    • <code>DIMS = ALL</code> or <code>DIMS = T1,T2,T9</code> &nbsp;|&nbsp; <code>TICKSPEED = ON|OFF</code> &nbsp;|&nbsp; <code>MODE = SINGLE|TO_10|MAX</code><br>
                    • <code>ORDER = T9_TO_T1|T1_TO_T9</code> &nbsp;|&nbsp; <code>AUTO_OEM = ON|OFF</code> &nbsp;|&nbsp; <code>AUTO_FLASH_AT = 25</code> &nbsp;|&nbsp; <code>AUTO_SHRINK = ON|OFF</code> &nbsp;|&nbsp; <code>AUTO_GALAXY = ON|OFF</code>
                </div>
            </div>

            <div class="control-block">
                <div style="display:flex; justify-content:space-between; align-items:center; flex-wrap:wrap; gap:8px; margin-bottom:8px;">
                    <div class="control-title" style="margin:0;">💻 Automator Script Console</div>
                    <div style="display:flex; gap:6px; flex-wrap:wrap;">
                        <button id="abMasterHalt" style="${blackBtn} color:${g.autoPaused ? "#3fb950" : "#ff7b72"};">${g.autoPaused ? "▶️ Resume Execution" : "⏸ Master Halt"}</button>
                        <button id="abPresetClimb" style="${blackBtn}">Preset: 7.00e777 Climb</button>
                        <button id="abPresetEndgame" style="${blackBtn}">Preset: Litho + Galaxy Loop</button>
                    </div>
                </div>
                <div style="font-family:Consolas,monospace; font-size:11px; color:#8b949e; background:#090d13; border:1px solid #30363d; padding:6px 8px; margin-bottom:8px;">
                    ACTIVE CONFIG: DIMS=[<b style="color:#58a6ff;">${activeTiers}</b>] | TICK=[<b>${g.autoTickspeed ? "ON" : "OFF"}</b>] | MODE=[<b>${g.autoMode.toUpperCase()}</b>] | ORDER=[<b>${g.autoPriority === "topDown" ? "T9->T1" : "T1->T9"}</b>] | OEM=[<b>${g.autoOem ? "ON" : "OFF"}</b>] | FLASH=[<b>${g.autoFlash ? ">=" + g.autoFlashTarget : "OFF"}</b>] | SHRINK=[<b>${g.autoShrink ? "ON" : "OFF"}</b>] | GALAXY=[<b>${g.autoGalaxy ? "ON" : "OFF"}</b>]
                </div>
                <textarea id="abScriptBox" rows="9" style="width:100%; font-family:Consolas,monospace; font-size:12px; background:#05070a; color:#3fb950; border:1px solid #30363d; padding:10px; line-height:1.45;">${g.autoScript}</textarea>
                <div style="display:flex; gap:10px; align-items:center; margin-top:8px;">
                    <button id="abRunScript" style="${blackBtn} border-color:#3fb950; color:#3fb950; font-weight:bold;">▶ Compile & Execute Script</button>
                    <span id="abScriptStatus" style="font-family:Consolas,monospace; font-size:12px; color:#79c0ff;">Ready.</span>
                </div>
            </div>`;

        document.getElementById("abMasterHalt").onclick = () => {
            g.autoPaused = !g.autoPaused;
            renderAutobuyersPanel();
        };
        document.getElementById("abPresetClimb").onclick = () => {
            document.getElementById("abScriptBox").value = "# Fast Climb to 7.00e777\nDIMS = ALL\nTICKSPEED = ON\nMODE = MAX\nORDER = T9_TO_T1\nAUTO_OEM = ON\nAUTO_FLASH = OFF\nAUTO_SHRINK = OFF\nAUTO_GALAXY = OFF";
        };
        document.getElementById("abPresetEndgame").onclick = () => {
            document.getElementById("abScriptBox").value = "# Post-Infinity Litho & RAM Galaxy Loop\nDIMS = ALL\nTICKSPEED = ON\nMODE = MAX\nORDER = T9_TO_T1\nAUTO_OEM = ON\nAUTO_FLASH_AT = 50\nAUTO_SHRINK = ON\nAUTO_GALAXY = ON";
        };
        document.getElementById("abRunScript").onclick = () => {
            const msg = compileAutoScript(document.getElementById("abScriptBox").value);
            renderAutobuyersPanel();
            const st = document.getElementById("abScriptStatus");
            if (st) st.textContent = msg;
        };
    }

    setInterval(runAutobuyerTick, 120);
    window.autobuyerController = { ensureAutoState, renderAutobuyersPanel, renderAutoMasterBar: renderAutobuyersPanel, runAutobuyerTick };
})();