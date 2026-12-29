(function() {
    const origInsertBefore = Node.prototype.insertBefore;
    Node.prototype.insertBefore = function(newNode, refNode) {
        if (refNode && refNode.parentNode && refNode.parentNode !== this) {
            return origInsertBefore.call(refNode.parentNode, newNode, refNode);
        }
        return origInsertBefore.call(this, newNode, refNode);
    };
})();

(function() {
    const LEGACY_MAP = {
        tabMainBtn:      { panelId: "mainLayout",         display: "grid",  render: null },
        tabOemCores:     { panelId: "oemCoresPanel",      display: "block", render: () => window.renderOemCores && window.renderOemCores() },
        tabFlash:        { panelId: "flashUpgradesPanel", display: "block", render: () => window.renderFlashUpgrades && window.renderFlashUpgrades() },
        settingsTabBtn:  { panelId: "settingsView",       display: "block", render: null },
        statsTabBtn:     { panelId: "statsView",          display: "block", render: null },
        tabChallenges:   { panelId: "challengesPanel",    display: "block", render: () => window.renderChallenges && window.renderChallenges() },
        tabAchievements: { panelId: "achievementsPanel",  display: "block", render: () => window.renderAchievements && window.renderAchievements() },
        tabLitho:        { panelId: "lithoPanel",         display: "block", render: () => window.renderLithoBoard && window.renderLithoBoard() },
        tabGalaxies:     { panelId: "galaxiesPanel",      display: "block", render: () => window.renderRamGalaxies && window.renderRamGalaxies() },
        tabGraphs:       { panelId: "graphsPanel",        display: "block", render: () => window.renderGraphsPanel && window.renderGraphsPanel() },
        tabAutobuyers:   { panelId: "autobuyersPanel",    display: "block", render: () => window.autobuyerController && window.autobuyerController.renderAutobuyersPanel() }
    };

    const customTabs = {};

    window.registerGameTab = function(cfg) {
        if (!cfg || !cfg.btnId) return;
        customTabs[cfg.btnId] = cfg;
        updateProgressiveTabs();
    };

    function resolveTabConfig(btnOrKey) {
        let btn = typeof btnOrKey === "string" ? document.getElementById(btnOrKey) : btnOrKey;
        if (!btn && typeof btnOrKey === "string") {
            const byKey = Object.keys(LEGACY_MAP).find(k => k.toLowerCase().includes(btnOrKey.toLowerCase()));
            if (byKey) btn = document.getElementById(byKey);
        }
        const id = btn ? btn.id : String(btnOrKey || "tabMainBtn");

        if (customTabs[id]) return { btn, id, ...customTabs[id] };
        if (LEGACY_MAP[id]) return { btn, id, ...LEGACY_MAP[id] };

        const explicitPanel = btn && btn.getAttribute("data-panel");
        const base = id.replace(/^tab/i, "");
        const camel = base.charAt(0).toLowerCase() + base.slice(1);
        const pascal = base.charAt(0).toUpperCase() + base.slice(1);
        const panelId = explicitPanel || (camel + "Panel");

        return {
            btn,
            id,
            panelId,
            display: id === "tabMainBtn" ? "grid" : "block",
            render: function() {
                if (typeof window["render" + pascal + "Panel"] === "function") window["render" + pascal + "Panel"]();
                else if (typeof window["render" + pascal] === "function") window["render" + pascal]();
            }
        };
    }

    function buildSidebarShell() {
        if (document.getElementById("appShell")) return;
        const tabBar = document.querySelector(".tab-bar");
        if (!tabBar) return;

        // Extract #tabMainBtn and the Theme bar out of .tab-bar cleanly
        let themeStrip = null;
        Array.from(tabBar.children).forEach(function(child) {
            if (child.tagName === "DIV") {
                const mainBtn = child.querySelector("#tabMainBtn");
                if (mainBtn) {
                    tabBar.insertBefore(mainBtn, child);
                    child.remove();
                } else {
                    child.classList.add("theme-selector");
                    themeStrip = child;
                }
            }
        });

        const shell = document.createElement("div");
        shell.id = "appShell";
        const contentArea = document.createElement("div");
        contentArea.id = "contentArea";

        const bodyChildren = Array.from(document.body.children);
        document.body.insertBefore(shell, tabBar);
        shell.appendChild(tabBar);
        shell.appendChild(contentArea);

        bodyChildren.forEach(function(el) {
            if (el === tabBar || el === shell || el.tagName === "SCRIPT" || el.id === "loadingOverlay") return;
            contentArea.appendChild(el);
        });

        const titleEl = document.getElementById("gameTitle");
        const resBox = document.querySelector(".resource-box");
        let topBar = document.querySelector(".top-bar");
        if (!topBar && titleEl && resBox) {
            topBar = document.createElement("div");
            topBar.className = "top-bar";
            contentArea.insertBefore(topBar, titleEl);
            topBar.appendChild(titleEl);
            topBar.appendChild(resBox);
        }

        // Move Theme strip into .top-bar so .tab-bar holds ONLY navigation buttons
        if (themeStrip) {
            if (topBar) topBar.appendChild(themeStrip);
            else contentArea.insertBefore(themeStrip, contentArea.firstChild);
        }

        const infBar = document.getElementById("infinityBarWrap");
        if (infBar && topBar) {
            contentArea.insertBefore(infBar, topBar.nextSibling);
            infBar.style.width = "100%";
            infBar.style.maxWidth = "960px";
            infBar.style.margin = "0 auto 16px auto";
        }
    }

    function updateProgressiveTabs() {
        const log10Flux = typeof getLog10Flux === "function" ? getLog10Flux() : 0;
        const flashes = Number(window.game && game.totalFlashes) || 0;

        const flashUnlocked = window.REQ ? window.REQ.isUnlocked("flash") : (log10Flux >= 777 || flashes >= 1 || (Number(window.game && game.flashCores) > 0));
        const challengesUnlocked = window.REQ ? window.REQ.isUnlocked("challenges") : (flashes >= 1);
        const lithoUnlocked = window.REQ ? window.REQ.isUnlocked("litho") : Boolean(window.lithoCore && window.lithoCore.isLithoUnlocked());
        const graphsUnlocked = window.REQ ? window.REQ.isUnlocked("graphs") : Boolean(window.game && Array.isArray(game.lithoNodes) && game.lithoNodes.includes("译") && (Number(game.lithoPackets) || 0) >= 1e6);

        if (window.game && !game.oemTabUnlocked && (
            (game.flux && game.flux.gte("1e6")) ||
            (game.oemCores || 0) > 0 ||
            (game.oemBought || 0) > 0 ||
            (game.flashCores || 0) > 0
        )) {
            game.oemTabUnlocked = true;
        }

        const tabLitho = document.getElementById("tabLitho");
        if (tabLitho) tabLitho.style.setProperty("display", lithoUnlocked ? "flex" : "none", "important");

        const tabGalaxies = document.getElementById("tabGalaxies");
        if (tabGalaxies) tabGalaxies.style.setProperty("display", lithoUnlocked ? "flex" : "none", "important");

        const tabFlash = document.getElementById("tabFlash");
        if (tabFlash) tabFlash.style.setProperty("display", flashUnlocked ? "flex" : "none", "important");

        const tabChallenges = document.getElementById("tabChallenges");
        if (tabChallenges) tabChallenges.style.setProperty("display", challengesUnlocked ? "flex" : "none", "important");

        const tabGraphs = document.getElementById("tabGraphs");
        if (tabGraphs) tabGraphs.style.setProperty("display", graphsUnlocked ? "flex" : "none", "important");

        Object.keys(customTabs).forEach(function(btnId) {
            const cfg = customTabs[btnId];
            const el = document.getElementById(btnId);
            if (el && typeof cfg.isUnlocked === "function") {
                el.style.setProperty("display", cfg.isUnlocked() ? "flex" : "none", "important");
            }
        });
    }

    function openTab(btnOrKey) {
        const cfg = resolveTabConfig(btnOrKey);
        const targetPanel = document.getElementById(cfg.panelId);

        document.querySelectorAll("#contentArea > .panel, #mainLayout, #settingsView, #statsView").forEach(function(el) {
            if (el !== targetPanel) {
                el.style.setProperty("display", "none", "important");
            }
        });
        Object.keys(LEGACY_MAP).forEach(function(k) {
            const p = document.getElementById(LEGACY_MAP[k].panelId);
            if (p && p !== targetPanel) p.style.setProperty("display", "none", "important");
        });

        if (targetPanel) {
            targetPanel.style.setProperty("display", cfg.display || "block", "important");
        }
        if (typeof cfg.render === "function") {
            cfg.render();
        }

        document.querySelectorAll(".tab-btn").forEach(function(b) {
            b.classList.toggle("active", b.id === cfg.id);
            b.removeAttribute("onclick");
        });
    }

    buildSidebarShell();
    updateProgressiveTabs();
    setInterval(updateProgressiveTabs, 500);

    document.addEventListener("click", function(e) {
        const btn = e.target.closest(".tab-btn");
        if (!btn) return;
        e.preventDefault();
        e.stopImmediatePropagation();
        openTab(btn);
    }, true);

    window.switchTab = openTab;
    openTab("tabMainBtn");
})();