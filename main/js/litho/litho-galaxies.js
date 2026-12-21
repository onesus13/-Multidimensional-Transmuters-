(function() {
    if (window.__lithoGalaxiesLoaded) return;
    window.__lithoGalaxiesLoaded = true;

    const GALAXY_TIERS = [
        "G1: DDR5 Nebular Galaxy", "G2: HBM3e Stack Cluster", "G3: Wafer-Scale Supercluster",
        "G4: EUV Photon Stream", "G5: Quantum Cache Halo", "G6: Silicon Singularity",
        "G7: Terabyte Void Ring", "G8: Exabyte Dyson Swarm", "G9: Zettabyte Hypercube",
        "G10: Yottabyte Rift", "G11: Tensor Core Nebula", "G12: Neural Weight Horizon",
        "G13: Sub-Nanometer Abyss", "G14: Planck Bus Filament", "G15: Enfield Interconnect Web",
        "G16: Infinite Swap Partition", "G17: Omega Silicon Core", "G18: $7T Nonexistent Data Center"
    ];

    function ensureGalaxyState() {
        const g = window.lithoCore && window.lithoCore.ensureLithoState();
        if (!g) return null;
        if (!Array.isArray(g.ramGalaxies) || g.ramGalaxies.length !== 18) {
            g.ramGalaxies = Array.from({ length: 18 }, (_, i) => ({
                count: new Decimal(0),
                bought: 0,
                cost: new Decimal("1e" + Math.floor(1 + i * 2.5))

            }));
        } else {
            g.ramGalaxies.forEach((gal, i) => {
                if (!(gal.count instanceof Decimal)) gal.count = new Decimal(gal.count || 0);
                if (!(gal.cost instanceof Decimal)) gal.cost = new Decimal("1e" + Math.floor(1 + i * 2.5));
                if (typeof gal.bought !== "number") gal.bought = 0;
            });
        }
        return g;
    }

    function isGalaxyUnlocked(idx) {
        const g = ensureGalaxyState();
        if (!g) return false;
        if (idx === 0) return g.nmStep >= 1 || g.lithoNodes.includes("源");
        const gateNode = window.lithoData && window.lithoData.LITHO_NODES.find(n => n.galaxy === idx + 1);
        return Boolean(gateNode && g.lithoNodes.includes(gateNode.id));
    }

        function buyRamGalaxy(idx) {
        const g = ensureGalaxyState();
        if (!g || !isGalaxyUnlocked(idx)) return;
        const gal = g.ramGalaxies[idx];
        const costScale = g.lithoNodes.includes("保") ? 1.65 : 2.2;
        const discount = g.lithoNodes.includes("衣") ? 0.01 : 1;
        const realCost = Math.max(1, gal.cost.mul(discount).toNumber());
        if (g.scrapSilicon < realCost) return;

        g.scrapSilicon -= realCost;
        gal.count = gal.count.add(1);
        gal.bought += 1;
        gal.cost = gal.cost.mul(costScale);

        if (Array.isArray(g.achievements) && !g.achievements.includes("a16")) {
            g.achievements.push("a16");
        }
        if (typeof window.saveGame === "function") window.saveGame();
        if (typeof window.renderRamGalaxies === "function") window.renderRamGalaxies();
    }
    
    setInterval(function() {
        const g = ensureGalaxyState();
        if (!g || !window.lithoCore.isLithoUnlocked()) return;
        const owned = g.lithoNodes;
        let globalMult = new Decimal(1);
        if (owned.includes("久")) globalMult = globalMult.mul(5);
        if (owned.includes("世")) globalMult = globalMult.mul(Math.pow(2, Math.min(30, owned.length)));

        for (let i = 17; i >= 1; i--) {
            if (g.ramGalaxies[i].count.gt(0)) {
                const cascadeBonus = owned.includes("參") ? 2 : 1;
                g.ramGalaxies[i - 1].count = g.ramGalaxies[i - 1].count.add(
                    g.ramGalaxies[i].count.mul(globalMult).mul(0.05 * cascadeBonus)
                );
        if (g.nmStep >= 1) {
            let scrapGain = (g.nmStep * 0.5) * (owned.includes("伊") ? 10 : 1);
            if (owned.includes("於") && g.flashCores) scrapGain *= (1 + Math.log10(1 + Number(g.flashCores) || 0));
            g.scrapSilicon += scrapGain;
            if (owned.includes("呂")) g.scrapSilicon *= 1.005; // +5%/sec compound
        }
            }
        }
        if (g.ramGalaxies[0].count.gt(0)) {
            let pktGain = g.ramGalaxies[0].count.mul(globalMult).mul(0.1).toNumber();
            if (owned.includes("己")) pktGain *= (1 + Math.log10(1 + g.scrapSilicon));
            if (owned.includes("波")) pktGain = Math.pow(pktGain, 1.15);
            if (owned.includes("世")) globalMult = globalMult.mul(Math.pow(2, Math.min(30, owned.length)));
            g.lithoPackets += pktGain;
        }
    }, 100);

    window.lithoGalaxies = { GALAXY_TIERS, ensureGalaxyState, isGalaxyUnlocked, buyRamGalaxy };
    
})();
