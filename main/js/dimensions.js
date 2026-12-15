(function() {
    const EXTRA_DIMS = [
        { tier: 4, name: "Tier 4 Transmuter", unlockCost: 50,    baseCost: 1e9,  costMult: 3.0 },
        { tier: 5, name: "Tier 5 Transmuter", unlockCost: 250,   baseCost: 1e16, costMult: 4.0 },
        { tier: 6, name: "Tier 6 Transmuter", unlockCost: 1000,  baseCost: 1e25, costMult: 5.5 },
        { tier: 7, name: "Tier 7 Transmuter", unlockCost: 3000,  baseCost: 1e38, costMult: 7.5 },
        { tier: 8, name: "Tier 8 Transmuter", unlockCost: 6000,  baseCost: 1e55, costMult: 10.0 },
        { tier: 9, name: "Tier 9 Transmuter [FORBIDDEN 9TH]", unlockCost: 10000, baseCost: 1e75, costMult: 14.0 }
    ];

    if (typeof game.lobotomyFX !== "boolean") game.lobotomyFX = true;

(function() {
    const style = document.createElement("style");
    style.innerHTML =
        "@keyframes lobotomyShake {" +
            "0% { transform: translate(0px, 0px) rotate(0deg); }" +
            "20% { transform: translate(-4px, 3px) rotate(-0.6deg); }" +
            "40% { transform: translate(4px, -3px) rotate(0.6deg); }" +
            "60% { transform: translate(-3px, -2px) rotate(-0.4deg); }" +
            "80% { transform: translate(3px, 2px) rotate(0.4deg); }" +
            "100% { transform: translate(0px, 0px) rotate(0deg); }" +
        "}" +
        ".lobotomy-shake { animation: lobotomyShake 0.35s ease-in-out; }";
    document.head.appendChild(style);
    if (typeof game.lobotomyFX !== "boolean") game.lobotomyFX = true;

(function() {
    const style = document.createElement("style");
    style.innerHTML =
        "@keyframes lobotomyShake {" +
            "0% { transform: translate(0px, 0px) rotate(0deg); }" +
            "20% { transform: translate(-5px, 4px) rotate(-0.7deg); }" +
            "40% { transform: translate(5px, -4px) rotate(0.7deg); }" +
            "60% { transform: translate(-4px, -3px) rotate(-0.5deg); }" +
            "80% { transform: translate(4px, 3px) rotate(0.5deg); }" +
            "100% { transform: translate(0px, 0px) rotate(0deg); }" +
        "}" +
        ".lobotomy-shake { animation: lobotomyShake 0.4s ease-in-out; }";
    document.head.appendChild(style);

    const flashOverlay = document.createElement("div");
    flashOverlay.id = "lobotomyOverlay";
    flashOverlay.style.position = "fixed";
    flashOverlay.style.top = "0";
    flashOverlay.style.left = "0";
    flashOverlay.style.width = "100vw";
    flashOverlay.style.height = "100vh";
    flashOverlay.style.pointerEvents = "none";
    flashOverlay.style.zIndex = "99990";
    flashOverlay.style.opacity = "0";
    flashOverlay.style.transition = "opacity 0.6s ease-in-out";
    flashOverlay.style.background =
        "radial-gradient(circle, rgba(248,81,73,0.18) 0%, rgba(163,113,247,0.52) 100%), " +
        "url('assets/lobotomy.jpg') center center / contain no-repeat, #0d1117";
    document.body.appendChild(flashOverlay);


    const lobotomyAudio = new Audio("assets/lobotomy-but-worse.mp3");
    let lobotomyActive = false;

    function playLobotomySound(intense) {
        if (window.gameMuted) return;
        try {
            lobotomyAudio.pause();
            lobotomyAudio.currentTime = 0;
            lobotomyAudio.volume = intense ? 0.9 : 0.45;
            lobotomyAudio.play();
        } catch (e) {}
    }

    function shakeScreen() {
        document.body.classList.remove("lobotomy-shake");
        void document.body.offsetWidth;
        document.body.classList.add("lobotomy-shake");
    }

    window.triggerLobotomyPulse = function(intense) {
        if (!game.lobotomyFX) return;

        if (!intense) {
            shakeScreen();
            flashOverlay.style.opacity = "0.45";
            setTimeout(function() { flashOverlay.style.opacity = "0"; }, 350);
            return;
        }

        if (lobotomyActive) return;
        lobotomyActive = true;

        playLobotomySound(true);
        shakeScreen();
        flashOverlay.style.opacity = "0.88";

        if (typeof window.spawnBullet === "function") {
            window.spawnBullet("🧠 THAT FEELING WHEN THE LOBOTOMY IS TOMORROW", "#3fb950", true);
        }

        setTimeout(function() {
            shakeScreen();
            if (typeof window.spawnBullet === "function") {
                window.spawnBullet("🧠 THE FORBIDDEN 9TH HAS AWAKENED", "#f85149", true);
            }
        }, 3800);

        setTimeout(function() {
            shakeScreen();
            flashOverlay.style.opacity = "0.95";
            if (typeof window.spawnBullet === "function") {
                window.spawnBullet("🔥 REALITY.EXE HAS STOPPED RESPONDING 🔥", "#ffd700", true);
            }
        }, 7800);

        setTimeout(function() {
            flashOverlay.style.opacity = "0";
            lobotomyActive = false;
        }, 11500);
    };
})();

    let lastShownTier = null;

    function getUnlockedList() {
        if (!Array.isArray(game.unlockedTiers)) {
            game.unlockedTiers = [];
        }
        return game.unlockedTiers;
    }

    function ensureUnlockedDimensions() {
        const unlocked = getUnlockedList();
        for (let i = 0; i < EXTRA_DIMS.length; i++) {
            const d = EXTRA_DIMS.at(i);
            if (unlocked.includes(d.tier) && game.dimensions.length < d.tier) {
                game.dimensions.push({
                    tier: d.tier,
                    name: d.name,
                    count: 0,
                    bought: 0,
                    cost: d.baseCost,
                    baseCost: d.baseCost,
                    costMult: d.costMult,
                    mult: 1
                });
            }
        }
    }

    function getNextLockedDim() {
        const unlocked = getUnlockedList();
        for (let i = 0; i < EXTRA_DIMS.length; i++) {
            const d = EXTRA_DIMS.at(i);
            if (!unlocked.includes(d.tier)) return d;
        }
        return null;
    }

    window.unlockExtraDimension = function(tier) {
        const spec = EXTRA_DIMS.find(function(d) { return d.tier === tier; });
        if (!spec) return;
        const unlocked = getUnlockedList();
        if (unlocked.includes(tier)) return;
        const cores = Number(game.flashCores) ? Number(game.flashCores) : 0;
        if (cores < spec.unlockCost) return;

        game.flashCores = cores - spec.unlockCost;
        unlocked.push(tier);
            if (tier === 9 && typeof window.triggerLobotomyPulse === "function") {
        window.triggerLobotomyPulse(true);
        setTimeout(function() { window.triggerLobotomyPulse(true); }, 600);
        setTimeout(function() { window.triggerLobotomyPulse(true); }, 1200);
    }
        ensureUnlockedDimensions();
        lastShownTier = null;

        if (typeof saveGame === "function") saveGame();
        if (typeof buildUI === "function") buildUI();
        if (typeof updatePrestigeUI === "function") updatePrestigeUI();
        if (typeof updateUI === "function") updateUI();
    };

    function renderBreakthroughBox() {
        let container = document.getElementById("dimensionsList");
        if (!container) container = document.getElementById("dimensionsContainer");
        if (!container) {
            const headings = document.querySelectorAll("h2");
            for (let i = 0; i < headings.length; i++) {
                if (headings.at(i).innerText.toLowerCase().includes("dimension")) {
                    container = headings.at(i).parentElement;
                    break;
                }
            }
        }
        if (!container) return;

        let box = document.getElementById("dimBreakthroughBox");
        if (!box) {
            box = document.createElement("div");
            box.id = "dimBreakthroughBox";
            box.style.marginTop = "14px";
            box.style.padding = "14px";
            box.style.borderRadius = "10px";
            box.style.border = "1px solid #30363d";
            box.style.background = "rgba(13, 17, 23, 0.85)";
            container.appendChild(box);
            lastShownTier = null;
        }

        const nextDim = getNextLockedDim();
        if (!nextDim) {
            if (lastShownTier !== "ALL") {
                lastShownTier = "ALL";
                box.innerHTML = '<div style="text-align:center; color:#e3b341; font-weight:bold;">★ ALL 9 DIMENSIONS UNLOCKED — THE FORBIDDEN 9TH IS REAL ★</div>';
            }
            return;
        }

        const cores = Number(game.flashCores) ? Number(game.flashCores) : 0;
        const canAfford = cores >= nextDim.unlockCost;
        const currentMode = typeof window.getCurrentNotation === "function" ? window.getCurrentNotation() : "standard";
        const stateKey = nextDim.tier + "_" + canAfford + "_" + currentMode;

        if (lastShownTier !== stateKey) {
            lastShownTier = stateKey;
            box.innerHTML =
                '<div style="font-weight:bold; color:#58a6ff; margin-bottom:4px;">Dimensional Breakthrough: ' + nextDim.name + '</div>' +
                '<div style="font-size:12px; color:#8b949e; margin-bottom:10px;">Permanently unlocks Tier ' + nextDim.tier + ' (Base Cost: ' + formatNum(nextDim.baseCost) + ' Flux)</div>' +
                '<button onclick="unlockExtraDimension(' + nextDim.tier + ')" ' + (canAfford ? '' : 'disabled') + '>Unlock — ' + formatNum(nextDim.unlockCost) + ' Cores</button>';
        }
    }

    ensureUnlockedDimensions();
    if (typeof buildUI === "function") buildUI();

    setInterval(function() {
        ensureUnlockedDimensions();
        renderBreakthroughBox();
    }, 100);
})();
})();