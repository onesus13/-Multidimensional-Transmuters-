(function() {
    const ACHIEVEMENTS = new Array(
        {
            id: "a1",
            name: "First Spark",
            icon: "⚡",
            desc: "Purchase your very first Tier 1 Transmuter.",
            check: function() { return Array.isArray(game.dimensions) && game.dimensions.at(0) && game.dimensions.at(0).bought >= 1; }
        },
        {
            id: "a2",
            name: "Dimensional Breakthrough",
            icon: "🌌",
            desc: "Unlock Tier 4 Transmuters.",
            check: function() { return Array.isArray(game.dimensions) && game.dimensions.at(3) && game.dimensions.at(3).unlocked; }
        },
        {
            id: "a3",
            name: "Seven Hundred Seventy-Seven",
            icon: "🎰",
            desc: "Own at least 77 total Transmuters across all tiers.",
            check: function() {
                if (!Array.isArray(game.dimensions)) return false;
                let total = 0;
                game.dimensions.forEach(function(d) { total += Number(d.bought) ? Number(d.bought) : 0; });
                return total >= 77;
            }
        },
        {
            id: "a4",
            name: "The Forbidden 9th",
            icon: "assets/c5.gif",
            desc: "Awaken [THE FORBIDDEN 9TH] Transmuter.",
            check: function() { return Array.isArray(game.dimensions) && game.dimensions.at(8) && game.dimensions.at(8).bought >= 1; }
        },
        {
            id: "a5",
            name: "100 Trillion Dollars",
            icon: "assets/c8.png",
            desc: "Reach 1.00e14 Flux (Zimbabwe central bank approved).",
            check: function() { return typeof getLog10Flux === "function" && getLog10Flux() >= 14; }
        },
        {
            id: "a6",
            name: "Halfway to Infinity",
            icon: "⏳",
            desc: "Reach 1.00e154 Flux (50% on the Infinity progress bar).",
            check: function() { return typeof getLog10Flux === "function" && getLog10Flux() >= 154; }
        },
        {
            id: "a7",
            name: "Break the 64-Bit Limit",
            icon: "♾️",
            desc: "Reach 1.79e308 Flux (100% Infinity).",
            check: function() { return typeof canTransmuterFlash === "function" && canTransmuterFlash(); }
        },
        {
            id: "a8",
            name: "Flashbang!",
            icon: "💥",
            desc: "Perform your very first Transmuter Flash reset.",
            check: function() { return Number(game.totalFlashes) >= 1; }
        },
        {
            id: "a9",
            name: "Core Hoarder",
            icon: "💎",
            desc: "Hold 10 or more unspent Flash Cores at once.",
            check: function() { return Number(game.flashCores) >= 10; }
        },
        {
            id: "a10",
            name: "Potato Overclocker",
            icon: "assets/c1.jpg",
            desc: "Conquer C1: School Potato PC.",
            check: function() { return typeof hasChallengeCompleted === "function" && hasChallengeCompleted("c1"); }
        },
        {
            id: "a11",
            name: "Speedtest Hallucination",
            icon: "assets/c2.jpg",
            desc: "Conquer C2: Am I Drunk? without losing your mind.",
            check: function() { return typeof hasChallengeCompleted === "function" && hasChallengeCompleted("c2"); }
        },
        {
            id: "a12",
            name: "Survived the Pharaoh",
            icon: "assets/c4.jpg",
            desc: "Conquer C4: Curse of Ra.",
            check: function() { return typeof hasChallengeCompleted === "function" && hasChallengeCompleted("c4"); }
        },
        {
            id: "a13",
            name: "Is It That Useless?",
            icon: "assets/c6.jpg",
            desc: "Conquer C6: WinRAR Trial Expired.",
            check: function() { return typeof hasChallengeCompleted === "function" && hasChallengeCompleted("c6"); }
        },
        {
            id: "a14",
            name: "Lviv Rally Driver",
            icon: "assets/c7.jpg",
            desc: "Conquer C7: Lviv Cobblestones.",
            check: function() { return typeof hasChallengeCompleted === "function" && hasChallengeCompleted("c7"); }
        },
        {
            id: "a15",
            name: "5G Meltdown Survivor",
            icon: "assets/c10.jpg",
            desc: "Conquer C10: Total Meltdown with all 9 curses active.",
            check: function() { return typeof hasChallengeCompleted === "function" && hasChallengeCompleted("c10"); }
        },
        {
            id: "a16",
            name: "We need 7 Trillion dollars to expand nonexistent data centers",
            icon: "assets/kojima.jpg",
            desc: "Unlock your first RAM Galaxy (Coming in Beta v0.1 Overclocking!).",
            check: function() { return Number(game.ramGalaxies) >= 1; }
        }
    );

    function initAchievementState() {
        if (!Array.isArray(game.achievements)) game.achievements = new Array();
    }

    function hasAchievement(id) {
        initAchievementState();
        return game.achievements.includes(id);
    }

    function getAchievementMultiplier() {
        initAchievementState();
        return Math.pow(1.05, game.achievements.length);
    }
    function ensureAchievementsTabAndPanel() {
        const tabBar = document.querySelector(".tab-bar");
        const tabChallenges = document.getElementById("tabChallenges");
        let tabBtn = document.getElementById("tabAchievements");

        if (!tabBtn && tabBar) {
            tabBtn = document.createElement("button");
            tabBtn.id = "tabAchievements";
            tabBtn.className = "tab-btn";
            tabBtn.textContent = "🏆 Achievements";
            if (tabChallenges && tabChallenges.parentElement) {
                tabChallenges.parentElement.insertBefore(tabBtn, tabChallenges.nextSibling);
            } else {
                tabBar.appendChild(tabBtn);
            }
        }

        let panel = document.getElementById("achievementsPanel");
        if (!panel) {
            const mainLayout = document.getElementById("mainLayout");
            panel = document.createElement("div");
            panel.id = "achievementsPanel";
            panel.className = "panel";
            panel.style.display = "none";
            panel.style.maxWidth = "980px";
            panel.style.margin = "20px auto";
            if (mainLayout && mainLayout.parentElement) {
                mainLayout.parentElement.insertBefore(panel, mainLayout.nextSibling);
            } else {
                document.body.appendChild(panel);
            }
        }
        return panel;
    }

    function checkAchievements() {
        initAchievementState();
        let unlockedAny = false;

        ACHIEVEMENTS.forEach(function(ach) {
            if (hasAchievement(ach.id)) return;
            let passed = false;
            try {
                passed = Boolean(ach.check());
            } catch (err) {
                passed = false;
            }
            if (passed) {
                game.achievements.push(ach.id);
                unlockedAny = true;
                if (typeof window.spawnBulletComment === "function") {
                    window.spawnBulletComment("🏆 ACHIEVEMENT UNLOCKED: " + ach.name + " (+5% Mult)!");
                }
            }
        });

        if (unlockedAny) {
            if (typeof saveGame === "function") saveGame();
            const panel = document.getElementById("achievementsPanel");
            if (panel && panel.style.display !== "none") {
                renderAchievements();
            }
        }
    }

    function renderAchievements() {
        initAchievementState();
        const panel = ensureAchievementsTabAndPanel();
        panel.textContent = "";

        const mult = getAchievementMultiplier();
        const header = document.createElement("div");
        header.className = "control-block";
        header.style.cssText = "border-color:#ffd54f; margin-bottom:14px;";

        const title = document.createElement("h2");
        title.style.cssText = "color:#ffd54f; margin:0 0 4px 0;";
        title.textContent = "🏆 Dimensional Achievements (" + game.achievements.length + " / " + ACHIEVEMENTS.length + ")";

        const sub = document.createElement("div");
        sub.style.cssText = "font-size:13px; color:#cccccc;";
        sub.textContent = "Each Achievement grants a multiplicative 1.05x boost to all Dimensions (Current Bonus: " + mult.toFixed(2) + "x)";

        header.appendChild(title);
        header.appendChild(sub);
        panel.appendChild(header);

        const grid = document.createElement("div");
        grid.style.cssText = "display:grid; grid-template-columns:repeat(auto-fit, minmax(290px, 1fr)); gap:10px;";

        ACHIEVEMENTS.forEach(function(ach) {
            const unlocked = hasAchievement(ach.id);
            const borderCol = unlocked ? "#ffd54f" : "#333333";

            const card = document.createElement("div");
            card.className = "control-block";
            card.style.cssText = "border-color:" + borderCol + "; display:flex; gap:12px; align-items:center; opacity:" + (unlocked ? "1" : "0.62") + ";";

            const badgeBox = document.createElement("div");
            badgeBox.style.cssText = "width:56px; height:56px; border-radius:8px; background:#0b131e; border:2px solid " + borderCol + "; display:flex; align-items:center; justify-content:center; flex-shrink:0; overflow:hidden; font-size:26px;";

            if (ach.icon.includes("/")) {
                const img = document.createElement("img");
                img.src = ach.icon;
                img.alt = ach.name;
                img.style.cssText = "max-width:100%; max-height:100%; object-fit:contain;";
                badgeBox.appendChild(img);
            } else {
                badgeBox.textContent = ach.icon;
            }
            card.appendChild(badgeBox);

            const info = document.createElement("div");
            info.style.cssText = "flex:1; min-width:0;";

            const nameEl = document.createElement("div");
            nameEl.style.cssText = "font-weight:bold; font-size:14px; color:" + (unlocked ? "#ffd54f" : "#aaaaaa") + "; margin-bottom:3px;";
            nameEl.textContent = (unlocked ? "✅ " : "🔒 ") + ach.name;

            const descEl = document.createElement("div");
            descEl.style.cssText = "font-size:12px; color:#cccccc;";
            descEl.textContent = ach.desc;

            info.appendChild(nameEl);
            info.appendChild(descEl);
            card.appendChild(info);

            grid.appendChild(card);
        });

        panel.appendChild(grid);
    }

    ensureAchievementsTabAndPanel();
    window.ACHIEVEMENTS = ACHIEVEMENTS;
    window.hasAchievement = hasAchievement;
    window.getAchievementMultiplier = getAchievementMultiplier;
    window.checkAchievements = checkAchievements;
    window.renderAchievements = renderAchievements;

    checkAchievements();
    setInterval(checkAchievements, 500);
})();