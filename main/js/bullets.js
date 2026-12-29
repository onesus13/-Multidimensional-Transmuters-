(function() {
    if (!game.bulletMode) game.bulletMode = "chill";

    const QUOTES = [
        "Built by a 10th grader between algebra and lunch break",
        "1.9 MB budget and still runs on a school potato PC",
        "TEMPFIX holding the multiverse together with blue electrical tape",
        "WinRAR tried to stop this release",
        "9 minutes of school Blender class = maximum efficiency",
        "Xiaomi Phone Link -> Windows -> GitHub -> itch.io pipeline",
        "certified school potato PC classic",
        "who needs Unreal Engine 5 when you have exponential notation",
        "unspent Flash Cores = free Core Resonance stonks",
        "THE FORBIDDEN 9TH is watching you...",
        "chat is 1.79e308 real??",
        "wait why did my numbers turn into 'something'",
        "powered by 2 hours of electricity and pure stubbornness",
        "running smoother than Lviv cobblestones at 60 FPS",
        "no AC, no problem—my potato PC heats the whole room",
        "Western devs need 32GB RAM; Eastern European devs need 1.9MB",
        "average European train delay: 4 hours. Flux tickrate: 20ms",
        "EU bureaucrats regulating bottle caps while we break Infinity",
        "coded at 1 AM while neighbors argue about parking",
        "Ukrainian engineering: if it works, don't touch it (TEMPFIX)",
        "still cheaper than a bottle of water at a European airport",
        "surviving off sunflower seeds and exponential multipliers",
        "wait why did unlocking '译' turn the whole tech tree into Simplified Chinese?!",
        "50 FLASH CORES, NOT 50 OEM CORES (dear god)",
        "Sam Altman asking for $7 Trillion to buy Tier 18 RAM Galaxies",
        "shrinking transistors to Planck scale until quantum tunneling eats 92% of my Flux",
        "routing Endfield AIC conveyor buses at 12:40 AM on 2 hours of sleep",
        "One Piece pacing: Beta v0.3 and we haven't even reached the Wano Arc yet",
        "writing automation scripts so my school potato PC plays the game for me"
    ];

    const GENIE_QUOTES = [
        "🧞 YOUR WISH IS GRANTED... 10% MORE TICKSPEED",
        "🧞 bro really rubbed the CPU heatsink for 1.79e308 Flux",
        "🧞 3 wishes left: [1] Tier 9 [2] No Softcaps [3] More Sleep",
        "🧞 MIRROR DIMENSION: read this backwards if you dare"
    ];

    const COLORS = ["#58a6ff", "#3fb950", "#e3b341", "#f778ba", "#a371f7", "#ffffff", "#79c0ff", "#ffa657"];

    const layer = document.createElement("div");
    layer.id = "bulletLayer";
    layer.style.position = "fixed";
    layer.style.top = "0";
    layer.style.left = "0";
    layer.style.width = "100vw";
    layer.style.height = "100vh";
    layer.style.pointerEvents = "none";
    layer.style.overflow = "hidden";
    layer.style.zIndex = "5";
    document.body.appendChild(layer);

    const LANES = [12, 22, 32, 42, 52, 62, 72, 82];
    const laneCooldowns = [0, 0, 0, 0, 0, 0, 0, 0];

    function pickFreeLane() {
        const now = Date.now();
        const free = [];
        for (let i = 0; i < LANES.length; i++) {
            if (now - laneCooldowns[i] > 2600) {
                free.push(i);
            }
        }
        const idx = free.length > 0
            ? free[Math.floor(Math.random() * free.length)]
            : Math.floor(Math.random() * LANES.length);
        laneCooldowns[idx] = now;
        return LANES[idx];
    }

    window.spawnBullet = function(customText, customColor, isSpecial) {
        if (game.bulletMode === "off") return;
        if (document.hidden) return;

        const isGenie = !customText && Math.random() < 0.04;
        const text = customText
            ? customText
            : (isGenie ? GENIE_QUOTES[Math.floor(Math.random() * GENIE_QUOTES.length)] : QUOTES[Math.floor(Math.random() * QUOTES.length)]);
        const isLegendary = isSpecial ? true : (!isGenie && Math.random() < 0.06);
        const color = customColor
            ? customColor
            : (isGenie ? "#00f0ff" : (isLegendary ? "#ffd700" : COLORS[Math.floor(Math.random() * COLORS.length)]));

        const isMob = window.innerWidth <= 768;
        const el = document.createElement("div");
        el.innerText = isLegendary && !customText ? "★ " + text : text;
        el.style.position = "absolute";
        el.style.left = (window.innerWidth + 16) + "px";
        el.style.top = pickFreeLane() + "vh";
        el.style.color = color;
        el.style.fontSize = (isMob ? (isLegendary || isGenie ? 13 : 11.5) : (isLegendary || isGenie ? 17 : 13 + Math.floor(Math.random() * 4))) + "px";
        el.style.fontWeight = "bold";
        el.style.whiteSpace = "nowrap";
        el.style.opacity = isLegendary || isGenie ? "0.9" : "0.65";
        el.style.textShadow = "-1px -1px 0 #000, 1px -1px 0 #000, -1px 1px 0 #000, 1px 1px 0 #000";
        el.style.willChange = "transform";
        if (isGenie) {
            el.style.transform = "translateX(0px) scaleX(-1)";
        }

        layer.appendChild(el);

        const travelPx = window.innerWidth + el.offsetWidth + 80;
        const pxPerSec = isMob ? 115 : 155;
        const duration = Math.max(5.5, travelPx / pxPerSec);
        el.style.transition = "transform " + duration.toFixed(2) + "s linear";

        requestAnimationFrame(function() {
            requestAnimationFrame(function() {
                el.style.transform = isGenie
                    ? "translateX(-" + travelPx + "px) scaleX(-1)"
                    : "translateX(-" + travelPx + "px)";
            });
        });

        setTimeout(function() {
            if (el.parentElement) el.parentElement.removeChild(el);
        }, (duration + 0.5) * 1000);
    };

    const settingsView = document.getElementById("settingsView");
    if (settingsView) {
        const row = document.createElement("div");
        row.style.marginTop = "12px";
        row.style.paddingTop = "10px";
        row.style.borderTop = "1px solid #30363d";
        row.style.display = "flex";
        row.style.justifyContent = "space-between";
        row.style.alignItems = "center";

        function getModeLabel(m) {
            if (m === "chaos") return "🔥 CHAOS";
            if (m === "off") return "❌ OFF";
            return "💬 CHILL";
        }

        row.innerHTML =
            '<div>' +
                '<div style="font-size:13px; color:#c9d1d9; font-weight:bold;">Bilibili Bullet Comments</div>' +
                '<div style="font-size:11px; color:#8b949e;">Floating meme & event chatter across the screen</div>' +
            '</div>' +
            '<button id="toggleBulletsBtn" style="padding:6px 12px; font-size:12px; font-weight:bold;">' + getModeLabel(game.bulletMode) + '</button>';

        const targetHost = document.getElementById("settingsBulletSlot") || settingsView;
        targetHost.appendChild(row);

        document.getElementById("toggleBulletsBtn").addEventListener("click", function() {
            if (game.bulletMode === "chill") game.bulletMode = "chaos";
            else if (game.bulletMode === "chaos") game.bulletMode = "off";
            else game.bulletMode = "chill";

            this.innerText = getModeLabel(game.bulletMode);
            if (game.bulletMode === "off") {
                layer.innerHTML = "";
            }
            if (typeof saveGame === "function") saveGame();
        });
    }

    let lastFlashes = Number(game.totalFlashes) ? Number(game.totalFlashes) : 0;
    setInterval(function() {
        const curFlashes = Number(game.totalFlashes) ? Number(game.totalFlashes) : 0;
        if (curFlashes > lastFlashes) {
            lastFlashes = curFlashes;
            window.spawnBullet("⚡ TRANSMUTER FLASH #" + curFlashes + " TRIGGERED!", "#ffd700", true);
            setTimeout(function() {
                window.spawnBullet("W Flash — Core Resonance stonks rising!", "#3fb950", true);
            }, 650);
        }
    }, 300);

    let tickCounter = 0;
    setInterval(function() {
        if (game.bulletMode === "off") return;
        tickCounter++;
        const intervalTicks = game.bulletMode === "chaos" ? 3 : 6;
        if (tickCounter % intervalTicks !== 0) return;

        const mode = typeof window.getCurrentNotation === "function" ? window.getCurrentNotation() : "";
        if (mode === "pain" && Math.random() < 0.45) {
            window.spawnBullet("AAAAAAAAAAAAAAAAAAAAAAAAAAAA", "#f85149", false);
        } else if (mode === "something" && Math.random() < 0.35) {
            window.spawnBullet("something happened... or maybe nothing", "#f778ba", false);
        } else {
            window.spawnBullet();
        }
    }, 1500);
})();