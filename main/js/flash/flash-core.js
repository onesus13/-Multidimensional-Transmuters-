const INF_LOG = 777.8450980400142;

const FLASH_UPGRADES = new Array(
    { id: "u1", name: "Core Overdrive", desc: "Unspent Flash Cores boost all Transmuters 3.5x harder", cost: 1 },
    { id: "u2", name: "Fast Start", desc: "Start every Flash reset with 10,000 Flux & 10 Tier 1 Transmuters", cost: 2 },
    { id: "u3", name: "Tickspeed Overclock", desc: "Base Tickspeed upgrade multiplier increases from 1.125x to 1.18x", cost: 4 },
    { id: "u4", name: "Dimensional Echo", desc: "Boosts Compound Dimensional Synergy by +50%", cost: 8 },
    { id: "u5", name: "Break Infinity Matrix", desc: "Shatters the 7.00e777 Flux cap so you can farm multi-Core Flashes", cost: 15 },
    { id: "u6", name: "Forbidden Resonance", desc: "All 9 Dimension Tiers gain a permanent 10x multiplier", cost: 30 },
    { id: "u7", name: "OEM Silicon Memory", desc: "Keep all Fabricated OEM Cores and OEM Upgrades across Flash Resets", cost: 50 }
);

function initPrestigeState() {
    if (typeof game.flashCores !== "number") game.flashCores = 0;
    if (typeof game.totalFlashes !== "number") game.totalFlashes = 0;
    if (!Array.isArray(game.flashUpgrades)) game.flashUpgrades = new Array();
}

function hasFlashUpgrade(id) {
    return Array.isArray(game.flashUpgrades) && game.flashUpgrades.includes(id);
}

function getLog10Flux() {
    if (!game || game.flux == null) return 0;
    if (game.flux instanceof Decimal) return game.flux.log10();
    if (typeof game.flux === "object") return new Decimal(game.flux).log10();
    const f = Number(game.flux);
    return f > 0 ? Math.log10(f) : 0;
}

function canTransmuterFlash() {
    return getLog10Flux() >= INF_LOG;
}

function calculateFlashCoreGain() {
    const logF = getLog10Flux();
    if (logF < INF_LOG) return 0;
    const raw = Math.floor(Math.pow(10, (logF - INF_LOG) / 80));
    const gain = Math.max(1, raw);
    return hasFlashUpgrade("u5") ? gain : 1;
}

function getFlashMultiplier() {
    const cores = Number(game.flashCores) ? Number(game.flashCores) : 0;
    if (cores <= 0) return 1;
    const base = hasFlashUpgrade("u1") ? 3.5 : 2.0;
    return Math.pow(base, Math.log2(cores + 1));
}

function buyFlashUpgrade(id) {
    const upg = FLASH_UPGRADES.find(function(u) { return u.id === id; });
    if (!upg || hasFlashUpgrade(id)) return;
    if (game.flashCores < upg.cost) return;

    game.flashCores -= upg.cost;
    game.flashUpgrades.push(id);
    if (id === "u5") game.infinityBroken = true;

    if (typeof saveGame === "function") saveGame();
    if (typeof window.renderFlashUpgrades === "function") window.renderFlashUpgrades();
}