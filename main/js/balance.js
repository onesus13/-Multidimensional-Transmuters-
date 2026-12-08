(function() {
    const BALANCE_CONFIG = {
        coreCapPerFlash: 1000,   
        coreGainMult: 1.0        
    };

    const origGetPending = window.getPendingFlashCores;
    window.getPendingFlashCores = function() {
        const raw = typeof origGetPending === "function" ? origGetPending() : 0;
        if (!Number.isFinite(raw)) return 0;
        if (raw <= 0) return 0;

        const scaled = Math.floor(raw * BALANCE_CONFIG.coreGainMult);
        return Math.min(BALANCE_CONFIG.coreCapPerFlash, scaled);
    };
})();
(function() {
    const BALANCE_CONFIG = {
        coreCapPerFlash: 1000,      
        coreGainMult: 1.0,          
        coreResonancePower: 1.35,   
        tierHarmonyWeight: 0.08,     
        tierHarmonyPower: 1.6,       
        densityLogScale: 0.25        
    };

    const origGetPending = window.getPendingFlashCores;
    window.getPendingFlashCores = function() {
        const raw = typeof origGetPending === "function" ? origGetPending() : 0;
        if (!Number.isFinite(raw)) return 0;
        if (raw <= 0) return 0;

        const scaled = Math.floor(raw * BALANCE_CONFIG.coreGainMult);
        return Math.min(BALANCE_CONFIG.coreCapPerFlash, scaled);
    };

    window.getCompoundFluxMult = function() {
        const cores = Number(game.flashCores) > 0 ? Number(game.flashCores) : 0;
        const unlocked = Array.isArray(game.unlockedTiers) ? 3 + game.unlockedTiers.length : 3;

        let totalBought = 0;
        if (Array.isArray(game.dimensions)) {
            for (let i = 0; i < game.dimensions.length; i++) {
                const b = Number(game.dimensions.at(i).bought);
                if (Number.isFinite(b) && b > 0) totalBought += b;
            }
        }

        const coreResonance = Math.pow(1 + Math.log(1 + cores), BALANCE_CONFIG.coreResonancePower);
        const dimHarmony = Math.pow(1 + BALANCE_CONFIG.tierHarmonyWeight * unlocked, BALANCE_CONFIG.tierHarmonyPower);
        const densityBonus = 1 + Math.log10(1 + totalBought) * BALANCE_CONFIG.densityLogScale;
        const achBonus = typeof window.getAchievementMult === "function" ? window.getAchievementMult() : 1;

        const totalMult = coreResonance * dimHarmony * densityBonus * achBonus;
        return Number.isFinite(totalMult) && totalMult > 1 ? totalMult : 1;
    };

    let prevFlux = null;
    setInterval(function() {
        const cur = Number(game.flux);
        if (!Number.isFinite(cur)) return;

        if (prevFlux !== null && cur > prevFlux) {
            const baseGain = cur - prevFlux;
            const mult = window.getCompoundFluxMult();
            if (mult > 1) {
                game.flux = cur + baseGain * (mult - 1);
            }
        }
        prevFlux = Number(game.flux);
    }, 100);
})();
