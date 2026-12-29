(function() {
    const MODULES = [
        "js/litho/litho.js",
        "js/litho/litho-nodes.js",
        "js/litho/litho-ui.js",
        "js/litho/litho-galaxies.js",
        "js/litho/litho-galaxies-ui.js",
        "js/updater.js",
        "js/graphs.js",
        "js/requirements.js",
        "js/flash/cooling.js",
        "js/mobile-drawer.js"
    ];

    let loaded = 0;

    MODULES.forEach(function(src) {
        const s = document.createElement("script");
        s.src = src;
        s.async = false;

        s.onload = function() {
            loaded++;
            if (loaded === MODULES.length) {
                console.log("%c[Loader]%c All " + loaded + " Beta v0.2 modules loaded.", "color:#3fb950;font-weight:bold;", "color:#8b949e;");
                if (typeof window.onModulesReady === "function") window.onModulesReady();
            }
        };

        s.onerror = function() {
            console.warn("[Loader] Skipped or missing module:", src);
        };

        document.body.appendChild(s);
    });
})();