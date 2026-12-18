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
    function buildSidebarShell() {
        if (document.getElementById("appShell")) return;
        const tabBar = document.querySelector(".tab-bar");
        const topBar = document.querySelector(".top-bar");
        if (!tabBar) return;

        Array.from(tabBar.children).forEach(function(child) {
            if (child.tagName === "DIV") {
                const mainBtn = child.querySelector("#tabMainBtn");
                if (mainBtn) {
                    tabBar.insertBefore(mainBtn, child);
                    child.remove();
                } else if (topBar) {
                    child.classList.add("theme-selector");
                    topBar.appendChild(child);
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
    }

    function updateProgressiveTabs() {
        const log10Flux = typeof getLog10Flux === "function" ? getLog10Flux() : 0;
        const flashes = Number(window.game && game.totalFlashes) || 0;
        const flashUnlocked = log10Flux >= 777 || flashes >= 1 || (Number(window.game && game.flashCores) > 0);
        const challengesUnlocked = flashes >= 1;

        const tabOem = document.getElementById("tabOemCores");
        const tabFlash = document.getElementById("tabFlash");
        const tabChallenges = document.getElementById("tabChallenges");
             if (!game.oemTabUnlocked && (
    (game.flux && game.flux.gte("1e6")) ||
    (game.oemCores || 0) > 0 ||
    (game.oemBought || 0) > 0 ||
    (game.flashCores || 0) > 0
)) {
    game.oemTabUnlocked = true;
}
const oemUnlocked = Boolean(game.oemTabUnlocked);

        if (tabFlash) tabFlash.style.setProperty("display", flashUnlocked ? "flex" : "none", "important");
        if (tabChallenges) tabChallenges.style.setProperty("display", challengesUnlocked ? "flex" : "none", "important");
    }

    function openTab(targetKey) {
        const views = {
            main: document.getElementById("mainLayout"),
            oem: document.getElementById("oemCoresPanel"),
            flash: document.getElementById("flashUpgradesPanel"),
            settings: document.getElementById("settingsView"),
            stats: document.getElementById("statsView"),
            challenges: document.getElementById("challengesPanel"),
            achievements: document.getElementById("achievementsPanel"),
            changelog: document.getElementById("changelogPanel")
        };

        Object.keys(views).forEach(function(key) {
            const el = views[key];
            if (!el) return;
            if (key === targetKey) {
                el.style.setProperty("display", key === "main" ? "grid" : "block", "important");
            } else {
                el.style.setProperty("display", "none", "important");
            }
        });

        if (targetKey === "oem" && typeof window.renderOemCores === "function") window.renderOemCores();
        if (targetKey === "flash" && typeof window.renderFlashUpgrades === "function") window.renderFlashUpgrades();
        if (targetKey === "challenges" && typeof window.renderChallenges === "function") window.renderChallenges();
        if (targetKey === "achievements" && typeof window.renderAchievements === "function") window.renderAchievements();
        if (targetKey === "changelog" && typeof window.renderChangelog === "function") window.renderChangelog();

        document.querySelectorAll(".tab-btn").forEach(function(btn) {
            const id = btn.id;
            const isMatch = (targetKey === "main" && id === "tabMainBtn")
                || (targetKey === "oem" && id === "tabOemCores")
                || (targetKey === "flash" && id === "tabFlash")
                || (targetKey === "settings" && id === "settingsTabBtn")
                || (targetKey === "stats" && id === "statsTabBtn")
                || (targetKey === "challenges" && id === "tabChallenges")
                || (targetKey === "achievements" && id === "tabAchievements")
                || (targetKey === "changelog" && id === "tabChangelog");
            btn.classList.toggle("active", isMatch);
        });
    }

    buildSidebarShell();
    updateProgressiveTabs();
    setInterval(updateProgressiveTabs, 500);

    document.querySelectorAll(".tab-btn").forEach(function(btn) {
        btn.removeAttribute("onclick");
    });

    document.addEventListener("click", function(e) {
        const btn = e.target.closest(".tab-btn");
        if (!btn) return;
        e.preventDefault();
        e.stopImmediatePropagation();

        if (btn.id === "tabMainBtn") openTab("main");
        else if (btn.id === "tabOemCores") openTab("oem");
        else if (btn.id === "tabFlash") openTab("flash");
        else if (btn.id === "settingsTabBtn") openTab("settings");
        else if (btn.id === "statsTabBtn") openTab("stats");
        else if (btn.id === "tabChallenges") openTab("challenges");
        else if (btn.id === "tabAchievements") openTab("achievements");
        else if (btn.id === "tabChangelog") openTab("changelog");
    }, true);

    window.switchTab = openTab;
    openTab("main");
        const contentArea = document.getElementById("contentArea");
    const titleEl = document.getElementById("gameTitle");
    const resBox = document.querySelector(".resource-box");
    if (contentArea && titleEl && resBox && !document.querySelector(".top-bar")) {
        const topBar = document.createElement("div");
        topBar.className = "top-bar";
        contentArea.insertBefore(topBar, titleEl);
        topBar.appendChild(titleEl);
        topBar.appendChild(resBox);
    }
        const infBar = document.getElementById("infinityBarWrap");
    const topBarEl = document.querySelector(".top-bar");
    if (contentArea && infBar && topBarEl) {
        contentArea.insertBefore(infBar, topBarEl.nextSibling);
        infBar.style.width = "100%";
        infBar.style.maxWidth = "960px";
        infBar.style.margin = "0 auto 16px auto";
    }
})();