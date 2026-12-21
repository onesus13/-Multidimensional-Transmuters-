(function() {
    const ACHIEVEMENTS = [
        {
            id: "a1",
            name: "First Spark",
            icon: "assets/a1.jpg",
            desc: "Purchase your very first Tier 1 Transmuter.",
            check: function() { return Array.isArray(game.dimensions) && game.dimensions[0] && game.dimensions[0].bought >= 1; }
        },
        {
            id: "a2",
            name: "It Just Says '50 Cores'",
            icon: "assets/a2.webp",
            desc: "Unlock Tier 4 Transmuters using 50 ⚡ Flash Cores (not OEM Cores, dear god).",
            check: function() { return Array.isArray(game.dimensions) && game.dimensions[3] && game.dimensions[3].unlocked; }
        },
        {
            id: "a3",
            name: "Seven Hundred Seventy-Seven",
            icon: "assets/a3.jpg",
            desc: "Own at least 77 total Transmuters across all tiers.",
            check: function() {
                if (!Array.isArray(game.dimensions)) return false;
                let total = 0;
                game.dimensions.forEach(function(d) { total += Number(d.bought) || 0; });
                return total >= 77;
            }
        },
        {
            id: "a4",
            name: "The Forbidden 9th",
            icon: "assets/c5.gif",
            desc: "Awaken [THE FORBIDDEN 9TH] Transmuter.",
            check: function() { return Array.isArray(game.dimensions) && game.dimensions[8] && game.dimensions[8].bought >= 1; }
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
            icon: "assets/a6.jpg",
            desc: "Reach 1.00e154 Flux (50% on the classic 64-bit bar).",
            check: function() { return typeof getLog10Flux === "function" && getLog10Flux() >= 154; }
        },
        {
            id: "a7",
            name: "Break the 64-Bit Limit",
            icon: "assets/a7.jpg",
            desc: "Reach 1.79e308 Flux (IEEE-754 double precision overflow).",
            check: function() { return typeof getLog10Flux === "function" && getLog10Flux() >= 308; }
        },
        {
            id: "a8",
            name: "Think Fast Chucklenuts!",
            icon: "assets/a8.webp",
            desc: "Trigger your very first Transmuter Flash reset at 7.00e777 Flux.",
            check: function() { return Number(game.totalFlashes) >= 1; }
        },
        {
            id: "a9",
            name: "8 KROMER",
            icon: "assets/a9.gif",
            desc: "Hold 10 or more unspent Flash Cores at once ([[Hyperlink Blocked]]).",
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
            desc: "Unlock your first RAM Galaxy in Beta v0.2: The 7 Trillion Dollar Update!",
            check: function() {
                return Array.isArray(game.ramGalaxies) && game.ramGalaxies.some(g => g && g.count && g.count.gte(1));
            }
        },
        {
            id: "a17",
            name: "Kopi's Blessing",
            icon: "assets/a17.png",
            desc: "Fabricate at least 25 OEM Cores (player Kopi asked to improve OEM cores, so here you go).",
            check: function() { return (Number(game.oemBought) || 0) >= 25; }
        },
        {
            id: "a18",
            name: "777th Heaven",
            icon: "assets/a18.jpg",
            desc: "Shatter the 7.00e777 Break Infinity ceiling.",
            check: function() { return Boolean(game.infinityBroken) || (Array.isArray(game.flashUpgrades) && game.flashUpgrades.includes("u5")); }
        },
        {
            id: "a19",
            name: "Quantum Tunneling Victim",
            icon: "assets/a19.jpg",
            desc: "Shrink your Transmuter transistors all the way down to Planck Scale.",
            check: function() { return (Number(game.nmStep) || 0) >= 13; }
        },
        {
            id: "a20",
            name: "Endfield Bus Engineer",
            icon: "assets/a20.webp",
            desc: "Unlock the 「译」 Decoder Node on the Endfield PCB (hope you speak Simplified Chinese).",
            check: function() { return Array.isArray(game.lithoNodes) && game.lithoNodes.includes("译"); }
        },
        {
            id: "a21",
            name: "Vibe-Coded Automation",
            icon: "assets/a21.gif",
            desc: "Compile and run a custom script in the Programmable Automator Console.",
            check: function() { return Boolean(game.autoTickspeed && Array.isArray(game.autoDims) && game.autoDims.some(Boolean)); }
        }
    ];

    function initAchievementState() {
        if (!Array.isArray(game.achievements)) game.achievements = [];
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
            const contentArea = document.getElementById("contentArea") || document.body;
            panel = document.createElement("div");
            panel.id = "achievementsPanel";
            panel.className = "panel";
            panel.style.display = "none";
            contentArea.appendChild(panel);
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
                if (typeof window.spawnBullet === "function") {
                    window.spawnBullet("🏆 ACHIEVEMENT UNLOCKED: " + ach.name + " (+5% Mult)!", "#ffd700", true);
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

        if (!document.getElementById("achHoverStyles")) {
            const st = document.createElement("style");
            st.id = "achHoverStyles";
            st.textContent = `
                .ach-tile {
                    position: relative;
                    width: 164px;
                    height: 164px;
                    background: #06090f;
                    border: 2px solid #30363d;
                    cursor: pointer;
                    transition: transform 0.14s ease, border-color 0.14s ease, box-shadow 0.14s ease;
                    user-select: none;
                    display: flex;
                    align-items: center;
                    justify-content: center;
                }
                .ach-tile.unlocked {
                    border-color: #ffd54f;
                    box-shadow: 0 0 12px rgba(255, 213, 79, 0.28);
                }
                .ach-tile:not(.unlocked) img {
                    filter: grayscale(85%) brightness(0.58);
                }
                .ach-tile:hover {
                    transform: translateY(-3px) scale(1.03);
                    z-index: 30;
                    border-color: #58a6ff;
                }
                .ach-dropdown {
                    position: absolute;
                    top: calc(100% + 6px);
                    left: 50%;
                    transform: translateX(-50%) translateY(-4px);
                    width: 260px;
                    background: #0d1117;
                    border: 1px solid #58a6ff;
                    box-shadow: 0 10px 28px rgba(0, 0, 0, 0.94);
                    padding: 10px 12px;
                    pointer-events: none;
                    opacity: 0;
                    visibility: hidden;
                    transition: opacity 0.14s ease, transform 0.14s ease;
                    z-index: 50;
                    text-align: left;
                }
                .ach-tile:hover .ach-dropdown {
                    opacity: 1;
                    visibility: visible;
                    transform: translateX(-50%) translateY(0);
                }
            `;
            document.head.appendChild(st);
        }

        const mult = getAchievementMultiplier();
        const header = document.createElement("div");
        header.className = "control-block";
        header.style.cssText = "border-color:#ffd54f; margin-bottom:16px;";

        const title = document.createElement("h2");
        title.style.cssText = "color:#ffd54f; margin:0 0 4px 0;";
        title.textContent = "🏆 Dimensional Achievements (" + game.achievements.length + " / " + ACHIEVEMENTS.length + ")";

        const sub = document.createElement("div");
        sub.style.cssText = "font-size:13px; color:#cccccc;";
        sub.textContent = "Hover any tile to inspect details • Each Achievement grants 1.05x to all Dimensions (Current Bonus: " + mult.toFixed(2) + "x)";

        header.appendChild(title);
        header.appendChild(sub);
        panel.appendChild(header);

        const grid = document.createElement("div");
        grid.style.cssText = "display:flex; flex-wrap:wrap; gap:16px; justify-content:center; padding-bottom:125px;";

        ACHIEVEMENTS.forEach(function(ach) {
            const unlocked = hasAchievement(ach.id);

            const tile = document.createElement("div");
            tile.className = "ach-tile" + (unlocked ? " unlocked" : "");

            if (ach.icon.includes("/")) {
                const img = document.createElement("img");
                img.src = ach.icon;
                img.alt = ach.name;
                img.style.cssText = "max-width:100%; max-height:100%; width:auto; height:auto; object-fit:contain; display:block;";
                tile.appendChild(img);
            } else {
                tile.style.fontSize = "56px";
                tile.textContent = ach.icon;
            }

            const badge = document.createElement("div");
            badge.style.cssText = "position:absolute; right:5px; bottom:5px; background:rgba(0,0,0,0.85); padding:1px 6px; font-size:11px; border:1px solid " + (unlocked ? "#ffd54f" : "#484f58") + "; color:" + (unlocked ? "#ffd54f" : "#8b949e") + ";";
            badge.textContent = unlocked ? "✅" : "🔒";
            tile.appendChild(badge);

            const dropdown = document.createElement("div");
            dropdown.className = "ach-dropdown";
            dropdown.innerHTML =
                '<div style="font-size:10px; font-weight:bold; letter-spacing:0.6px; color:' + (unlocked ? '#3fb950' : '#ff7b72') + '; margin-bottom:3px;">' +
                    (unlocked ? 'UNLOCKED (+5% MULT)' : 'LOCKED') +
                '</div>' +
                '<div style="font-weight:bold; font-size:13px; color:' + (unlocked ? '#ffd54f' : '#e6edf3') + '; margin-bottom:4px;">' +
                    ach.name +
                '</div>' +
                '<div style="font-size:11px; color:#c9d1d9; line-height:1.45;">' +
                    ach.desc +
                '</div>';

            tile.appendChild(dropdown);
            grid.appendChild(tile);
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