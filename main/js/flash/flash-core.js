const FLASH_BASE_REQ = 10000000;

const FLASH_UPGRADES = [
    { id: "mult2x", name: "Flux Overcharger", desc: "Permanently doubles (2x) all Transmuter output.", cost: 10 },
    { id: "tickBoost", name: "Accelerated Tickspeed", desc: "Tickspeed upgrades give 1.25x instead of 1.15x.", cost: 25 },
    { id: "buy10Boost", name: "Hyper-X1 Compression", desc: "Every 10 bought gives 2.5x instead of 2x.", cost: 75 },
    { id: "headstart", name: "Core Resonance Catalyst", desc: "Start after every Flash with 1,000 Flux & 5 Tier 1s.", cost: 200 }
];

function initPrestigeState() {
    if (typeof game.flashCores !== "number") game.flashCores = 0;
    if (typeof game.totalFlashes !== "number") game.totalFlashes = 0;
    if (typeof game.flashes !== "number") game.flashes = game.totalFlashes;
    if (!Array.isArray(game.flashUpgrades)) game.flashUpgrades = [];
}

function hasFlashUpgrade(id) {
    return Array.isArray(game.flashUpgrades) && game.flashUpgrades.includes(id);
}

function getFlashMultiplier() {
    const c = Number.isFinite(Number(game.flashCores)) ? Number(game.flashCores) : 0;
    let mult = 1;
    if (c > 0) {
        const logTerm = Math.max(0, Math.log10(1 + c));
        mult = 1 + (2.5 * Math.pow(c, 0.5) * logTerm);
    }
    if (hasFlashUpgrade("mult2x")) mult *= 2;
    return mult;
}

function getFlashRequirement() {
    const cores = Number.isFinite(Number(game.flashCores)) ? Number(game.flashCores) : 0;
    if (cores < 500) return FLASH_BASE_REQ;
    const scaled = Number.isFinite(Number(game.scaledFlashes)) ? Number(game.scaledFlashes) : 0;
    const req = FLASH_BASE_REQ * Math.pow(1.25, scaled);
    if (!Number.isFinite(req)) return 1e308;
    if (req < 1000) return 1000;
    return Math.floor(req);
}

function getPendingFlashCores() {
    const req = getFlashRequirement();
    if (!Number.isFinite(game.flux) && !game.infinityBroken) return 0;
    if (game.flux < req) return 0;
    const ratio = game.flux / req;
    let raw = Math.pow(ratio, 0.45) * (1 + Math.log10(1 + ratio));
    if (raw > 10000) {
        raw = 10000 * Math.pow(raw / 10000, 0.35);
    }
    if (!Number.isFinite(raw)) return 1000000;
    return Math.floor(raw);
}

function buyFlashUpgrade(id) {
    const upg = FLASH_UPGRADES.find(function(u) { return u.id === id; });
    if (!upg) return;
    if (hasFlashUpgrade(id)) return;
    const cores = Number(game.flashCores) ? Number(game.flashCores) : 0;
    if (cores < upg.cost) return;

    game.flashCores = cores - upg.cost;
    if (!Array.isArray(game.flashUpgrades)) game.flashUpgrades = [];
    game.flashUpgrades.push(id);

    if (typeof renderFlashUpgrades === "function") renderFlashUpgrades();
    if (typeof updatePrestigeUI === "function") updatePrestigeUI();
    if (typeof updateUI === "function") updateUI();
    if (typeof saveGame === "function") saveGame();
}

function triggerTransmuterFlash() {
    const req = getFlashRequirement();
    if (!Number.isFinite(game.flux) && !game.infinityBroken) return;
    if (game.flux < req) return;

    const pending = getPendingFlashCores();
    if (pending <= 0) return;

    game.flashCores = (Number.isFinite(Number(game.flashCores)) ? Number(game.flashCores) : 0) + pending;
    game.totalFlashes = (Number.isFinite(Number(game.totalFlashes)) ? Number(game.totalFlashes) : 0) + 1;
    game.flashes = game.totalFlashes;

    if (game.flashCores >= 500) {
        game.scaledFlashes = (Number.isFinite(Number(game.scaledFlashes)) ? Number(game.scaledFlashes) : 0) + 1;
    }

    const headstart = hasFlashUpgrade("headstart");
    game.flux = headstart ? 1000 : 10;
    game.tickspeedBought = 0;
    game.tickspeedCost = 1000;

    if (Array.isArray(game.dimensions)) {
        for (let i = 0; i < game.dimensions.length; i++) {
            const d = game.dimensions.at(i);
            const base = Number.isFinite(Number(d.baseCost)) ? Number(d.baseCost) : Math.pow(10, i * 2 + 1);
            d.count = (i === 0 && headstart) ? 5 : 0;
            d.bought = (i === 0 && headstart) ? 5 : 0;
            d.cost = base;
            d.mult = 1;
        }
    }

    if (typeof renderFlashUpgrades === "function") renderFlashUpgrades();
    if (typeof saveGame === "function") saveGame();
    if (typeof buildUI === "function") buildUI();
    if (typeof updatePrestigeUI === "function") updatePrestigeUI();
    if (typeof updateUI === "function") updateUI();
}