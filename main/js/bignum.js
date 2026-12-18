(function() {
    const LIMIT_777 = new Decimal("7e777");

    function isBroken() {
        return Boolean(game.infinityBroken) || (Array.isArray(game.flashUpgrades) && game.flashUpgrades.includes("u5"));
    }

    const baseFormat = window.formatNum;
    window.formatNum = function(num) {
        const d = num instanceof Decimal ? num : new Decimal(num ?? 0);
        const mode = typeof window.getCurrentNotation === "function" ? window.getCurrentNotation() : "standard";

        if (mode === "something") return "something";
        if (d.exponent >= 9e15) return "∞ INFINITY";

        const log10 = d.log10();
        if (mode === "logarithmic" && d.gte(1000)) {
            return "e" + log10.toFixed(2);
        }
        if (mode === "pain" && d.gte(1000)) {
            return "A".repeat(Math.min(40, Math.floor(Math.log10(log10 + 1) * 10) + 12));
        }

        if (typeof baseFormat === "function") return baseFormat(d);
        if (d.lt(1000)) return Math.floor(d.toNumber()).toString();
        const e = Math.floor(log10);
        const m = d.mantissa * Math.pow(10, d.exponent - e);
        return m.toFixed(2) + "e" + e;
    };

    window.enforceFluxCeiling = function() {
        if (!window.game) return;
        if (!(game.flux instanceof Decimal)) game.flux = new Decimal(game.flux ?? 10);
        if (!isBroken() && game.flux.gt(LIMIT_777)) {
            game.flux = new Decimal(LIMIT_777);
        }
    };
})();