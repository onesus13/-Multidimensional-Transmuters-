(function() {
    if (window.__requirementsLoaded) return;
    window.__requirementsLoaded = true;

    function logFlux() {
        if (typeof getLog10Flux === "function") return getLog10Flux();
        if (window.game && game.flux && typeof game.flux.log10 === "function") {
            return Number(game.flux.log10()) || 0;
        }
        return 0;
    }

    const UNLOCK_REQS = {
        oem: {
            label: "Reach 1.00e6 Flux",
            check: () => Boolean(game.oemTabUnlocked) || logFlux() >= 6 || (Number(game.oemCores) || 0) > 0 || (Number(game.totalFlashes) || 0) >= 1
        },
        flash: {
            label: "Reach 7.00e777 Flux",
            check: () => logFlux() >= 777 || (Number(game.totalFlashes) || 0) >= 1 || (Number(game.flashCores) || 0) > 0
        },
        challenges: {
            label: "Trigger 1 Transmuter Flash",
            check: () => (Number(game.totalFlashes) || 0) >= 1
        },
        cooling: {
            label: "Hold 100 ⚡ Flash Cores (or 1.00e1000 Flux)",
            check: () => Boolean(game.coolingUnlocked) || (Number(game.flashCores) || 0) >= 100 || logFlux() >= 1000
        },
        litho: {
            label: "3 Cryo-Condensers (or 1.00e1500 Flux / 250 ⚡ Flash Cores)",
            check: () => Boolean(game.lithoUnlocked) || (Number(game.cryoCondensers) || 0) >= 3 || logFlux() >= 1500 || (Number(game.flashCores) || 0) >= 250
        },
        galaxies: {
            label: "Unlock Lithography (3 Cryo-Condensers or 1.00e1500 Flux)",
            check: () => UNLOCK_REQS.litho.check()
        },
        graphs: {
            label: "Decrypt 「译」 on Endfield PCB + 1.00e6 Packets (PKT)",
            check: () => Boolean(game.graphsUnlocked) || (Array.isArray(game.lithoNodes) && game.lithoNodes.includes("译") && (Number(game.lithoPackets) || 0) >= 1e6)
        },
        soc: {
            label: "Compile 3 Algebraic Functions + 1.00e5000 Flux (Beta v0.4)",
            check: () => Boolean(game.socUnlocked) || ((Array.isArray(game.compiledGraphs) && game.compiledGraphs.length >= 3) && logFlux() >= 5000)
        }
    };

    window.REQ = {
        list: UNLOCK_REQS,
        isUnlocked: function(key) {
            if (!window.game || !UNLOCK_REQS[key]) return false;
            try { return Boolean(UNLOCK_REQS[key].check()); } catch (e) { return false; }
        },
        getLabel: function(key) {
            return UNLOCK_REQS[key] ? UNLOCK_REQS[key].label : "Unknown Requirement";
        }
    };
})();