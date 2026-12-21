(function() {
    if (window.__lithoCoreLoaded) return;
    window.__lithoCoreLoaded = true;

    const PROCESS_NODES = [
        { nm: "777nm (Legacy Dip)",      density: 1,       baseLeak: 0,  baseYield: 100, cost: "0",      pkts: 0   },
        { nm: "500nm (Pentium Era)",     density: 2.5,     baseLeak: 3,  baseYield: 96,  cost: "1e779",  pkts: 2   },
        { nm: "250nm (Copper Inter.)",   density: 6,       baseLeak: 6,  baseYield: 92,  cost: "1e792",  pkts: 3   },
        { nm: "130nm (Strained Si)",     density: 15,      baseLeak: 10, baseYield: 87,  cost: "1e810",  pkts: 5   },
        { nm: "65nm (Dual-Core Die)",    density: 40,      baseLeak: 15, baseYield: 81,  cost: "1e835",  pkts: 8   },
        { nm: "32nm (High-K Metal)",     density: 110,     baseLeak: 21, baseYield: 75,  cost: "1e865",  pkts: 12  },
        { nm: "14nm (Tri-Gate FinFET)",  density: 320,     baseLeak: 28, baseYield: 68,  cost: "1e905",  pkts: 18  },
        { nm: "7nm (DUV Multi-Pattern)", density: 950,     baseLeak: 36, baseYield: 60,  cost: "1e955",  pkts: 26  },
        { nm: "3nm (GAA Nanosheet)",     density: 3000,    baseLeak: 45, baseYield: 52,  cost: "1e1020", pkts: 38  },
        { nm: "1.4nm (High-NA EUV)",     density: 10000,   baseLeak: 55, baseYield: 43,  cost: "1e1100", pkts: 55  },
        { nm: "0.7nm (CFET Stacked)",    density: 38000,   baseLeak: 66, baseYield: 34,  cost: "1e1200", pkts: 80  },
        { nm: "0.2nm (Angstrom Atomic)", density: 150000,  baseLeak: 78, baseYield: 25,  cost: "1e1330", pkts: 120 },
        { nm: "0.05nm (Sub-Bohr Gate)",  density: 750000,  baseLeak: 89, baseYield: 16,  cost: "1e1500", pkts: 185 },
        { nm: "Planck Scale (1.6e-26nm)",density: 5000000, baseLeak: 97, baseYield: 8,   cost: "1e1750", pkts: 300 }
    ];

    function ensureLithoState() {
        if (!window.game) return null;
        if (!Number.isInteger(game.nmStep) || game.nmStep < 0) game.nmStep = 0;
        if (game.nmStep >= PROCESS_NODES.length) game.nmStep = PROCESS_NODES.length - 1;
        if (typeof game.lithoPackets !== "number" || !Number.isFinite(game.lithoPackets)) game.lithoPackets = 0;
        if (typeof game.scrapSilicon !== "number" || !Number.isFinite(game.scrapSilicon)) game.scrapSilicon = 0;
        if (!Array.isArray(game.lithoNodes)) game.lithoNodes = [];
        return game;
    }

    function getLithoStats() {
        const g = ensureLithoState();
        if (!g) return { node: PROCESS_NODES[0], effDensity: 1, leakPct: 0, yieldPct: 100, scrapMult: 1 };
        const node = PROCESS_NODES[g.nmStep] || PROCESS_NODES[0];
        const owned = g.lithoNodes;

        let leakReduction = owned.includes("参") ? 0.35 : 0;
        if (owned.includes("壹")) leakReduction += 0.25;
        const leakPct = Math.max(0, Math.round(node.baseLeak * (1 - leakReduction)));

        let yieldBonus = owned.includes("四") ? 15 : 0;
        if (owned.includes("貳")) yieldBonus += 20;
        const yieldPct = Math.min(100, node.baseYield + yieldBonus);

        const scrapMult = 1 + Math.log10(1 + g.scrapSilicon) * 0.25;
        const leakPenalty = owned.includes("肆") ? 0.225 : 0.45;
        const effDensity = Math.max(1, node.density * (1 - (leakPct / 100) * leakPenalty) * scrapMult);

        return { node, effDensity, leakPct, yieldPct, scrapMult };
    }

    function isLithoUnlocked() {
        const g = ensureLithoState();
        if (!g) return false;
        const broken = Boolean(g.infinityBroken || (Array.isArray(g.flashUpgrades) && g.flashUpgrades.includes("u5")));
        return broken || g.nmStep > 0 || g.lithoPackets > 0 || g.lithoNodes.length > 0;
    }

    function shrinkTransistors() {
        const g = ensureLithoState();
        if (!g) return;
        const next = PROCESS_NODES[g.nmStep + 1];
        if (!next || !(g.flux instanceof Decimal) || g.flux.lt(new Decimal(next.cost))) return;

        g.flux = g.flux.sub(new Decimal(next.cost));
        g.nmStep += 1;

        const stats = getLithoStats();
        const goodPackets = Math.max(1, Math.round(next.pkts * (stats.yieldPct / 100)));
        const scrapGained = Math.max(1, (next.pkts - goodPackets) * 4 + (g.nmStep * 5));

        g.lithoPackets += goodPackets;
        g.scrapSilicon += scrapGained;

        if (typeof window.saveGame === "function") window.saveGame();
        if (typeof window.renderLithoBoard === "function") window.renderLithoBoard();
    }

    const tabBar = document.querySelector(".tab-bar");
    if (tabBar && !document.getElementById("tabLitho")) {
        const btn = document.createElement("button");
        btn.className = "tab-btn";
        btn.id = "tabLitho";
        btn.innerText = "🔬 Lithography";
        const settingsBtn = document.getElementById("settingsTabBtn");
        if (settingsBtn) tabBar.insertBefore(btn, settingsBtn);
        else tabBar.appendChild(btn);
    }

    if (!document.getElementById("lithoPanel")) {
        const container = document.getElementById("contentArea") || document.body;
        const view = document.createElement("div");
        view.id = "lithoPanel";
        view.className = "panel";
        view.style.display = "none";
        container.appendChild(view);
    }

    window.lithoCore = { PROCESS_NODES, ensureLithoState, getLithoStats, isLithoUnlocked, shrinkTransistors };
})();