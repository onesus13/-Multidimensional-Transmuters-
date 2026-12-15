(function() {
    function openTab(targetKey) {
        const views = {
            main: document.getElementById("mainLayout"),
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

        if (targetKey === "flash" && typeof window.renderFlashUpgrades === "function") {
            window.renderFlashUpgrades();
        }
        if (targetKey === "challenges" && typeof window.renderChallenges === "function") {
            window.renderChallenges();
        }
        if (targetKey === "achievements" && typeof window.renderAchievements === "function") {
            window.renderAchievements();
        }
        if (targetKey === "changelog" && typeof window.renderChangelog === "function") {
            window.renderChangelog();
        }

        document.querySelectorAll(".tab-btn").forEach(function(btn) {
            const id = btn.id;
            const isMatch = (targetKey === "main" && id === "tabMainBtn")
                || (targetKey === "flash" && id === "tabFlash")
                || (targetKey === "settings" && id === "settingsTabBtn")
                || (targetKey === "stats" && id === "statsTabBtn")
                || (targetKey === "challenges" && id === "tabChallenges")
                || (targetKey === "achievements" && id === "tabAchievements")
                || (targetKey === "changelog" && id === "tabChangelog");
            btn.classList.toggle("active", isMatch);
        });
    }

    document.querySelectorAll(".tab-btn").forEach(function(btn) {
        btn.removeAttribute("onclick");
    });

    document.addEventListener("click", function(e) {
        const btn = e.target.closest(".tab-btn");
        if (!btn) return;
        e.preventDefault();
        e.stopImmediatePropagation();

        if (btn.id === "tabMainBtn") openTab("main");
        else if (btn.id === "tabFlash") openTab("flash");
        else if (btn.id === "settingsTabBtn") openTab("settings");
        else if (btn.id === "statsTabBtn") openTab("stats");
        else if (btn.id === "tabChallenges") openTab("challenges");
        else if (btn.id === "tabAchievements") openTab("achievements");
        else if (btn.id === "tabChangelog") openTab("changelog");
    }, true);

    window.switchTab = openTab;
    openTab("main");
})();