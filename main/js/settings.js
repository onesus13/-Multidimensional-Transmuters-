(function() {
    const PROFILES_KEY = "transmuterProfiles_v1";
    const ACTIVE_SLOT_KEY = "transmuterActiveSlot_v1";
    const LEGACY_KEY = "transmutersV1Save";

    const HACKER_PROFILES = [
        { name: 'vibecoder (✅)',        style: 'filter: none;' },
        { name: 'overtime worker (✅)',  style: 'filter: contrast(180%) saturate(220%) hue-rotate(-30deg);' },
        { name: '5 hours incident (✅)', style: 'filter: sepia(100%) hue-rotate(85deg) saturate(300%) brightness(0.95);' },
        { name: 'something (☢️)',        style: 'filter: invert(100%) contrast(150%); transform: scale(1.25);' }
    ];

    function loadProfilesMeta() {
        let meta = null;
        try {
            meta = JSON.parse(localStorage.getItem(PROFILES_KEY) || "null");
        } catch (e) {}
        if (!Array.isArray(meta) || meta.length !== 4) {
            meta = [
                { id: 0, name: "vibecoder (✅)",        avatar: "👨‍💻" },
                { id: 1, name: "overtime worker (✅)",  avatar: "🔥" },
                { id: 2, name: "5 hours incident (✅)", avatar: "⏳" },
                { id: 3, name: "something (☢️)",        avatar: "☢️" }
            ];
            localStorage.setItem(PROFILES_KEY, JSON.stringify(meta));
        }
        return meta;
    }

    function getActiveSlot() {
        const s = Number(localStorage.getItem(ACTIVE_SLOT_KEY));
        return (s >= 0 && s <= 3) ? s : 0;
    }

    function getSlotStorageKey(slotId) {
        return "transmuterSlot_" + slotId;
    }

    if (!localStorage.getItem(getSlotStorageKey(0)) && localStorage.getItem(LEGACY_KEY)) {
        localStorage.setItem(getSlotStorageKey(0), localStorage.getItem(LEGACY_KEY));
    }

    window.saveGame = function() {
        if (!window.game) return;
        const slot = getActiveSlot();
        const serialized = JSON.stringify(game);
        localStorage.setItem(getSlotStorageKey(slot), serialized);
        if (slot === 0) localStorage.setItem(LEGACY_KEY, serialized);
    };

    window.loadSlotData = function(slotId) {
        const raw = localStorage.getItem(getSlotStorageKey(slotId));
        if (!raw) return typeof getDefaultState === "function" ? getDefaultState() : {};
        try {
            const parsed = JSON.parse(raw);
            if (typeof hydrateGameDecimals === "function") return hydrateGameDecimals(parsed);
            return parsed;
        } catch (e) {
            return typeof getDefaultState === "function" ? getDefaultState() : {};
        }
    };

    const initialSlot = getActiveSlot();
    if (initialSlot !== 0 && localStorage.getItem(getSlotStorageKey(initialSlot))) {
        const loaded = window.loadSlotData(initialSlot);
        Object.keys(game).forEach(function(k) { delete game[k]; });
        Object.assign(game, loaded);
    }

    window.switchSaveProfile = function(slotId) {
        if (slotId < 0 || slotId > 3) return;
        if (typeof window.saveGame === "function") window.saveGame();
        localStorage.setItem(ACTIVE_SLOT_KEY, String(slotId));
        const nextData = window.loadSlotData(slotId);
        Object.keys(game).forEach(function(k) { delete game[k]; });
        Object.assign(game, nextData);
        if (typeof hydrateGameDecimals === "function") hydrateGameDecimals(game);
        if (typeof buildUI === "function") buildUI();
        if (typeof updatePrestigeUI === "function") updatePrestigeUI();
        if (typeof updateUI === "function") updateUI();
        renderProfileCards();
    };

    window.renameSaveProfile = function(slotId) {
        const meta = loadProfilesMeta();
        const current = meta[slotId] ? meta[slotId].name : (HACKER_PROFILES[slotId].name);
        const nextName = prompt("Enter profile name (max 22 chars):", current);
        if (!nextName) return;
        meta[slotId].name = nextName.trim().slice(0, 22) || current;
        localStorage.setItem(PROFILES_KEY, JSON.stringify(meta));
        renderProfileCards();
    };

    function getSlotPreviewText(slotId) {
        const raw = localStorage.getItem(getSlotStorageKey(slotId));
        if (!raw) return "Empty Slot (New Run)";
        try {
            const p = JSON.parse(raw);
            const fStr = typeof formatNum === "function" ? formatNum(p.flux ?? 10) : "10";
            const cores = Number(p.flashCores) || 0;
            return "Flux: " + fStr + " | Cores: " + cores;
        } catch (e) {
            return "Saved Run";
        }
    }

    function renderProfileCards() {
        const meta = loadProfilesMeta();
        const active = getActiveSlot();
        const targets = [document.getElementById("settingsProfilesGrid"), document.getElementById("modalProfilesGrid")];

        targets.forEach(function(grid) {
            if (!grid) return;
            grid.innerHTML = "";
            meta.forEach(function(prof, idx) {
                const isCurrent = idx === active;
                const card = document.createElement("div");
                card.className = "control-block";
                card.style.cssText = "margin-bottom:0; text-align:center; border-color:" + (isCurrent ? "#3fb950" : "#30363d") + ";";

                const displayName = (prof.name && !prof.name.startsWith("Transmuter "))
                    ? prof.name
                    : (HACKER_PROFILES[idx] ? HACKER_PROFILES[idx].name : prof.name);

                card.innerHTML =
                    '<div style="width:84px; height:84px; overflow:hidden; border:2px solid ' + (isCurrent ? '#3fb950' : '#30363d') + '; margin:0 auto 8px; background:#000; border-radius:4px;">' +
                        '<img src="assets/hacker.jpg" alt="Transmuter" style="width:100%; height:100%; object-fit:cover; display:block; ' + (HACKER_PROFILES[idx] ? HACKER_PROFILES[idx].style : '') + '">' +
                    '</div>' +
                    '<div style="font-weight:bold; color:' + (isCurrent ? '#58a6ff' : '#c9d1d9') + '; margin-bottom:4px;">' + displayName + '</div>' +
                    '<div style="font-size:11px; color:#8b949e; margin-bottom:8px;">' + getSlotPreviewText(idx) + '</div>' +
                    '<div style="display:flex; gap:6px; justify-content:center;">' +
                        '<button data-switch="' + idx + '" style="background:' + (isCurrent ? '#1f4e2e' : '#000') + '; color:' + (isCurrent ? '#3fb950' : '#fff') + '; padding:3px 8px; font-size:11px; cursor:pointer;">' + (isCurrent ? '✅ Active' : '▶️ Play') + '</button>' +
                        '<button data-rename="' + idx + '" style="background:#000; color:#8b949e; padding:3px 8px; font-size:11px; cursor:pointer;">✏️ Rename</button>' +
                    '</div>';

                grid.appendChild(card);
            });

            grid.querySelectorAll("button[data-switch]").forEach(function(b) {
                b.onclick = function(e) {
                    e.stopPropagation();
                    window.switchSaveProfile(Number(b.getAttribute("data-switch")));
                    const modal = document.getElementById("whoTransmutingModal");
                    if (modal) modal.remove();
                };
            });
            grid.querySelectorAll("button[data-rename]").forEach(function(b) {
                b.onclick = function(e) {
                    e.stopPropagation();
                    window.renameSaveProfile(Number(b.getAttribute("data-rename")));
                };
            });
        });
    }

    window.openProfileSelectorModal = function() {
        const existing = document.getElementById("whoTransmutingModal");
        if (existing) existing.remove();

        const overlay = document.createElement("div");
        overlay.id = "whoTransmutingModal";
        overlay.style.cssText = "position:fixed; inset:0; background:rgba(0,0,0,0.88); z-index:99998; display:flex; align-items:center; justify-content:center; padding:16px;";
        overlay.innerHTML =
            '<div class="panel" style="max-width:760px; width:100%; background:#0d1117; border:1px solid #30363d; padding:18px;">' +
                '<div style="display:flex; justify-content:space-between; align-items:center; margin-bottom:14px;">' +
                    '<span style="font-size:18px; font-weight:bold; color:#58a6ff;">👤 Who\'s Transmuting?</span>' +
                    '<button id="closeWhoModalBtn" style="background:#000; color:#fff; padding:4px 10px; cursor:pointer;">✕</button>' +
                '</div>' +
                '<div id="modalProfilesGrid" style="display:grid; grid-template-columns:repeat(auto-fit, minmax(150px, 1fr)); gap:12px;"></div>' +
            '</div>';

        document.body.appendChild(overlay);
        renderProfileCards();

        document.getElementById("closeWhoModalBtn").onclick = function() { overlay.remove(); };
        overlay.onclick = function(e) { if (e.target === overlay) overlay.remove(); };
    };

    const tabBar = document.querySelector(".tab-bar");
    if (!tabBar) return;

    let settingsTabBtn = document.getElementById("settingsTabBtn");
    if (!settingsTabBtn) {
        settingsTabBtn = document.createElement("button");
        settingsTabBtn.className = "tab-btn";
        settingsTabBtn.id = "settingsTabBtn";
        settingsTabBtn.innerText = "⚙️ Settings";
        tabBar.appendChild(settingsTabBtn);
    }

    const dimsEl = document.getElementById("dimensionsList") ? document.getElementById("dimensionsList") : document.getElementById("flash-btn");
    const gameWrapper = dimsEl && dimsEl.closest(".panel") ? dimsEl.closest(".panel").parentElement : null;

    let settingsView = document.getElementById("settingsView");
    if (!settingsView) {
        settingsView = document.createElement("div");
        settingsView.id = "settingsView";
        settingsView.className = "panel";
        settingsView.style.display = "none";
        if (gameWrapper && gameWrapper.parentElement) {
            gameWrapper.parentElement.insertBefore(settingsView, gameWrapper.nextSibling);
        } else {
            document.body.appendChild(settingsView);
        }
    }

    const vanillaBtn = "background:#000000; color:#ffffff; padding:5px 10px; font-family:inherit; font-size:13.3333px; cursor:pointer;";

    settingsView.innerHTML =
        '<div class="panel-header" style="display:flex; justify-content:space-between; align-items:center;">' +
            '<span>⚙️ Dimensional Settings & Save Profiles</span>' +
            '<button id="openWhoModalBtn" style="' + vanillaBtn + ' color:#58a6ff;">👤 Who\'s Transmuting?</button>' +
        '</div>' +

        '<div class="control-block">' +
            '<div class="control-title">👤 Transmuter Save Profiles (4 Slots)</div>' +
            '<div class="control-desc">Switch between 4 independent save slots anytime. Your progress auto-saves to the active slot.</div>' +
            '<div id="settingsProfilesGrid" style="display:grid; grid-template-columns:repeat(auto-fit, minmax(170px, 1fr)); gap:10px;"></div>' +
        '</div>' +

        '<div class="control-block">' +
            '<div class="control-title">🔢 Number Notation</div>' +
            '<div id="settingsNotationSlot"></div>' +
        '</div>' +

        '<div class="control-block">' +
            '<div class="control-title">🎨 Visuals, Audio & Community</div>' +
            '<div style="display:flex; gap:8px; flex-wrap:wrap; align-items:center;">' +
                '<button id="muteAudioBtn" style="' + vanillaBtn + '">🔊 Sound: ON</button>' +
                '<button id="openCssConsoleBtn" style="' + vanillaBtn + ' color:#d2a8ff;">🖌️ UI & CSS Customizer</button>' +
                '<button id="discordLinkBtn" style="background:#1b2240; color:#79c0ff; padding:5px 10px; font-family:inherit; font-size:13.3333px; cursor:pointer;">💬 Join Official Discord ↗</button>' +
            '</div>' +
        '</div>' +

        '<div class="control-block" style="margin-bottom:0;">' +
            '<div class="control-title">💾 Save Management & .MTD File Backup</div>' +
            '<div style="display:flex; gap:8px; flex-wrap:wrap; margin-bottom:10px;">' +
                '<button id="manualSaveBtn" style="' + vanillaBtn + '">💾 Save Now</button>' +
                '<button id="downloadMtdBtn" style="' + vanillaBtn + ' color:#3fb950;">⬇️ Download .MTD File</button>' +
                '<button id="uploadMtdBtn" style="' + vanillaBtn + ' color:#58a6ff;">⬆️ Load .MTD File</button>' +
                '<button id="exportSaveBtn" style="' + vanillaBtn + '">📤 Copy Text Code</button>' +
                '<button id="importSaveBtn" style="' + vanillaBtn + '">📥 Import Text Code</button>' +
                '<button id="safeHardResetBtn" style="background:#3a0d0d; color:#ff7b72; padding:5px 10px; font-family:inherit; font-size:13.3333px; cursor:pointer;">🗑️ Hard Reset Slot</button>' +
            '</div>' +
            '<input type="file" id="mtdFileInput" accept=".mtd,.txt,.json" style="display:none;">' +
            '<textarea id="saveBox" rows="3" placeholder="Paste Base64 save code here or click Copy Text Code..." style="width:100%; box-sizing:border-box; background:#0d1117; color:#c9d1d9; border:1px solid #30363d; padding:8px; font-family:monospace; font-size:11px;"></textarea>' +
            '<div id="saveStatus" style="font-size:12px; color:#3fb950; margin-top:6px;"></div>' +
        '</div>';

    renderProfileCards();

    const notationSelect = document.getElementById("notationSelect");
    if (notationSelect && notationSelect.parentElement) {
        document.getElementById("settingsNotationSlot").appendChild(notationSelect.parentElement);
    }

    function setSettingsVisible(visible) {
        if (gameWrapper) gameWrapper.style.display = visible ? "none" : "";
        const statsView = document.getElementById("statsView");
        if (visible && statsView) statsView.style.display = "none";
        settingsView.style.display = visible ? "block" : "none";
        if (visible) renderProfileCards();

        const allTabs = tabBar.querySelectorAll(".tab-btn");
        for (let i = 0; i < allTabs.length; i++) {
            allTabs.item(i).classList.remove("active");
        }
        if (visible) settingsTabBtn.classList.add("active");
        const flashView = document.getElementById("flashUpgradesPanel");
        if (visible && flashView) flashView.style.display = "none";
    }

    settingsTabBtn.addEventListener("click", function(e) {
        e.stopImmediatePropagation();
        setSettingsVisible(settingsView.style.display !== "block");
    });

    tabBar.addEventListener("click", function(e) {
        const btn = e.target.closest(".tab-btn");
        if (btn && btn.id !== "settingsTabBtn") {
            setSettingsVisible(false);
        }
    });

    document.getElementById("openWhoModalBtn").onclick = window.openProfileSelectorModal;

    window.gameMuted = localStorage.getItem("transmutersMuted") === "true";
    const muteBtn = document.getElementById("muteAudioBtn");
    muteBtn.innerText = window.gameMuted ? "🔇 Sound: MUTED" : "🔊 Sound: ON";
    muteBtn.onclick = function() {
        window.gameMuted = !window.gameMuted;
        localStorage.setItem("transmutersMuted", String(window.gameMuted));
        muteBtn.innerText = window.gameMuted ? "🔇 Sound: MUTED" : "🔊 Sound: ON";
    };

    document.getElementById("discordLinkBtn").onclick = function() {
        window.open("https://discord.gg/2fz5JCGdZ", "_blank", "noopener");
    };

    const statusEl = document.getElementById("saveStatus");
    const saveBox = document.getElementById("saveBox");

    function applyImportedState(rawJsonObj) {
        const base = typeof getDefaultState === "function" ? getDefaultState() : {};
        const merged = Object.assign({}, base, rawJsonObj);
        Object.keys(game).forEach(function(k) { delete game[k]; });
        Object.assign(game, merged);
        if (typeof hydrateGameDecimals === "function") hydrateGameDecimals(game);
        if (typeof window.saveGame === "function") window.saveGame();
        if (typeof buildUI === "function") buildUI();
        if (typeof updatePrestigeUI === "function") updatePrestigeUI();
        if (typeof updateUI === "function") updateUI();
        renderProfileCards();
    }

    document.getElementById("manualSaveBtn").onclick = function() {
        if (typeof window.saveGame === "function") window.saveGame();
        renderProfileCards();
        statusEl.innerText = "✅ Saved to Profile Slot " + (getActiveSlot() + 1) + "!";
    };

    document.getElementById("downloadMtdBtn").onclick = function() {
        if (typeof window.saveGame === "function") window.saveGame();
        const slot = getActiveSlot() + 1;
        const payload = btoa(unescape(encodeURIComponent(JSON.stringify(game))));
        const blob = new Blob([payload], { type: "text/plain;charset=utf-8" });
        const url = URL.createObjectURL(blob);
        const a = document.createElement("a");
        a.href = url;
        a.download = "MultidimensionalTransmuters_Slot" + slot + ".mtd";
        document.body.appendChild(a);
        a.click();
        a.remove();
        URL.revokeObjectURL(url);
        statusEl.innerText = "⬇️ Downloaded MultidimensionalTransmuters_Slot" + slot + ".mtd!";
    };

    const mtdInput = document.getElementById("mtdFileInput");
    document.getElementById("uploadMtdBtn").onclick = function() {
        mtdInput.click();
    };

    mtdInput.onchange = function(e) {
        const file = e.target.files && e.target.files[0];
        if (!file) return;
        const reader = new FileReader();
        reader.onload = function(ev) {
            try {
                const text = String(ev.target.result || "").trim();
                const jsonStr = text.startsWith("{") ? text : decodeURIComponent(escape(atob(text)));
                applyImportedState(JSON.parse(jsonStr));
                statusEl.innerText = "⬆️ Loaded save from " + file.name + "!";
            } catch (err) {
                statusEl.innerText = "❌ Invalid .MTD save file!";
            }
        };
        reader.readAsText(file);
        mtdInput.value = "";
    };

    document.getElementById("exportSaveBtn").onclick = function() {
        if (typeof window.saveGame === "function") window.saveGame();
        saveBox.value = btoa(unescape(encodeURIComponent(JSON.stringify(game))));
        saveBox.select();
        statusEl.innerText = "📤 Save code ready! Press Ctrl+C to copy.";
    };

    document.getElementById("importSaveBtn").onclick = function() {
        try {
            const text = saveBox.value.trim();
            const jsonStr = text.startsWith("{") ? text : decodeURIComponent(escape(atob(text)));
            applyImportedState(JSON.parse(jsonStr));
            statusEl.innerText = "📥 Save imported into Slot " + (getActiveSlot() + 1) + "!";
        } catch (err) {
            statusEl.innerText = "❌ Invalid save code!";
        }
    };

    let resetArmed = false;
    const resetBtn = document.getElementById("safeHardResetBtn");
    resetBtn.onclick = function() {
        if (!resetArmed) {
            resetArmed = true;
            resetBtn.innerText = "⚠️ Click Again to Confirm!";
            statusEl.innerText = "⚠️ Click again within 4s to wipe active Slot " + (getActiveSlot() + 1) + ".";
            setTimeout(function() {
                resetArmed = false;
                resetBtn.innerText = "🗑️ Hard Reset Slot";
            }, 4000);
                 } else {
         const slot = getActiveSlot();
         if (typeof getDefaultState === "function" && window.game) {
             const fresh = getDefaultState();
             Object.keys(game).forEach(function(k) { delete game[k]; });
             Object.assign(game, fresh);
         }
         window.saveGame = function() {};
         localStorage.removeItem(getSlotStorageKey(slot));
         localStorage.removeItem("transmutersV1Save");
         location.reload();
        }
    }
})();