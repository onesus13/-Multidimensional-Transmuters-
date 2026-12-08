(function() {
    const tabBar = document.querySelector(".tab-bar");
    if (!tabBar) return;

    const settingsTabBtn = document.createElement("button");
    settingsTabBtn.className = "tab-btn";
    settingsTabBtn.id = "settingsTabBtn";
    settingsTabBtn.innerText = "⚙️ Settings";
    tabBar.appendChild(settingsTabBtn);

    const dimsEl = document.getElementById("dimensionsList") ? document.getElementById("dimensionsList") : document.getElementById("flashBtn");
    const gameWrapper = dimsEl && dimsEl.closest(".panel") ? dimsEl.closest(".panel").parentElement : null;

    const settingsView = document.createElement("div");
    settingsView.id = "settingsView";
    settingsView.className = "panel";
    settingsView.style.display = "none";
    settingsView.style.maxWidth = "780px";
    settingsView.style.margin = "20px auto";

    const btnCss = "background:#21262d; color:#c9d1d9; border:1px solid #30363d; border-radius:6px; padding:8px 14px; font-size:13px; cursor:pointer;";

    settingsView.innerHTML =
        '<h2 class="panel-header">⚙️ Dimensional Settings</h2>' +
        '<div style="background:rgba(13,17,23,0.75); border:1px solid #30363d; border-radius:8px; padding:14px; margin-bottom:14px;">' +
            '<div style="font-weight:bold; color:#58a6ff; margin-bottom:8px;">🔢 Number Notation</div>' +
            '<div id="settingsNotationSlot"></div>' +
        '</div>' +
        '<div style="background:rgba(13,17,23,0.75); border:1px solid #30363d; border-radius:8px; padding:14px; margin-bottom:14px;">' +
            '<div style="font-weight:bold; color:#58a6ff; margin-bottom:8px;">🔊 Audio & Effects</div>' +
            '<button id="muteAudioBtn" style="' + btnCss + '">🔊 Sound: ON</button>' +
            '<button id="discordLinkBtn" style="' + btnCss + ' margin-left:8px;">💬 Join Discord</button>' +
        '</div>' +
        '<div style="background:rgba(13,17,23,0.75); border:1px solid #30363d; border-radius:8px; padding:14px;">' +
            '<div style="font-weight:bold; color:#58a6ff; margin-bottom:8px;">💾 Save Management</div>' +
            '<div style="display:flex; gap:8px; flex-wrap:wrap; margin-bottom:10px;">' +
                '<button id="manualSaveBtn" style="' + btnCss + '">💾 Save Now</button>' +
                '<button id="exportSaveBtn" style="' + btnCss + '">📤 Export Save</button>' +
                '<button id="importSaveBtn" style="' + btnCss + '">📥 Import Save</button>' +
                '<button id="safeHardResetBtn" style="background:#21262d; color:#f85149; border:1px solid #f85149; border-radius:6px; padding:8px 14px; font-size:13px; cursor:pointer;">🗑️ Hard Reset</button>' +
            '</div>' +
            '<textarea id="saveBox" rows="3" placeholder="Save code appears here..." style="width:100%; box-sizing:border-box; background:#0d1117; color:#c9d1d9; border:1px solid #30363d; border-radius:6px; padding:8px; font-family:monospace; font-size:11px;"></textarea>' +
            '<div id="saveStatus" style="font-size:12px; color:#3fb950; margin-top:6px;"></div>' +
        '</div>';

    if (gameWrapper && gameWrapper.parentElement) {
        gameWrapper.parentElement.insertBefore(settingsView, gameWrapper.nextSibling);
    } else {
        document.body.appendChild(settingsView);
    }

    const notationSelect = document.getElementById("notationSelect");
    if (notationSelect && notationSelect.parentElement) {
        document.getElementById("settingsNotationSlot").appendChild(notationSelect.parentElement);
    }

    function setSettingsVisible(visible) {
        if (gameWrapper) gameWrapper.style.display = visible ? "none" : "";
        const statsView = document.getElementById("statsView");
        if (visible && statsView) statsView.style.display = "none";
        settingsView.style.display = visible ? "block" : "none";

        const allTabs = tabBar.querySelectorAll(".tab-btn");
        for (let i = 0; i < allTabs.length; i++) {
            allTabs.item(i).classList.remove("active");
        }
        if (visible) settingsTabBtn.classList.add("active");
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

    const discordBtn = document.getElementById("discordLinkBtn");
    discordBtn.onclick = function() {
        window.open("https://discord.gg/WgGgwBnu5B", "_blank");
    };

    window.gameMuted = localStorage.getItem("transmutersMuted") === "true";
    const muteBtn = document.getElementById("muteAudioBtn");
    muteBtn.innerText = window.gameMuted ? "🔇 Sound: MUTED" : "🔊 Sound: ON";
    muteBtn.onclick = function() {
        window.gameMuted = !window.gameMuted;
        localStorage.setItem("transmutersMuted", String(window.gameMuted));
        muteBtn.innerText = window.gameMuted ? "🔇 Sound: MUTED" : "🔊 Sound: ON";
    };

    const statusEl = document.getElementById("saveStatus");
    const saveBox = document.getElementById("saveBox");

    document.getElementById("manualSaveBtn").onclick = function() {
        if (typeof saveGame === "function") saveGame();
        statusEl.innerText = "✅ Game saved!";
    };

    document.getElementById("exportSaveBtn").onclick = function() {
        if (typeof saveGame === "function") saveGame();
        saveBox.value = btoa(JSON.stringify(game));
        saveBox.select();
        statusEl.innerText = "📤 Save exported! Press Ctrl+C to copy.";
    };

    document.getElementById("importSaveBtn").onclick = function() {
        try {
            const parsed = JSON.parse(atob(saveBox.value.trim()));
            const merged = Object.assign({}, getDefaultState(), parsed);
            const keys = Object.keys(merged);
            for (let i = 0; i < keys.length; i++) {
                game[keys.at(i)] = merged[keys.at(i)];
            }
            if (typeof saveGame === "function") saveGame();
            if (typeof buildUI === "function") buildUI();
            if (typeof updatePrestigeUI === "function") updatePrestigeUI();
            if (typeof updateUI === "function") updateUI();
            statusEl.innerText = "📥 Save imported!";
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
            statusEl.innerText = "⚠️ Click again within 4s to wipe save.";
            setTimeout(function() {
                resetArmed = false;
                resetBtn.innerText = "🗑️ Hard Reset";
            }, 4000);
        } else {
            window.saveGame = function() {};
            localStorage.clear();
            location.reload();
        }
    };
})();