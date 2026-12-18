(function() {
    const origFormatNum = window.formatNum;
    let currentNotation = localStorage.getItem("transmutersNotation") ? localStorage.getItem("transmutersNotation") : "standard";

    window.getCurrentNotation = function() {
        return currentNotation;
    };

    window.setNotation = function(mode) {
        currentNotation = mode;
        localStorage.setItem("transmutersNotation", mode);
        if (typeof window.updateUI === "function") window.updateUI();
    };

    function formatSciDecimal(d) {
        if (d.mantissa === 0) return "0";
        const exp = Math.floor(d.log10());
        const mant = d.mantissa * Math.pow(10, d.exponent - exp);
        return mant.toFixed(2) + "e" + exp;
    }

    window.formatNum = function(num) {
        if (typeof window.isDrunkChallengeActive === "function" && window.isDrunkChallengeActive()) {
            const units = ["bps", "Kbps", "Mbps", "Gbps", "Tbps", "Pbps", "Ebps", "Zbps", "Ybps", "Rbps", "Qbps"];
            const unit = units[Math.floor(Math.random() * units.length)];
            const val = (Math.random() * 998.99 + 1).toFixed(2);
            if (Math.random() < 0.35) {
                const exp = Math.floor(Math.random() * 999) + 1;
                return (Math.random() * 8.99 + 1).toFixed(2) + "e" + exp + " " + unit;
            }
            return val + " " + unit;
        }

        const d = num instanceof Decimal ? num : new Decimal(num ?? 0);
        const isInfinite = d.exponent >= 9e15 || Number.isNaN(d.mantissa);

        if (isInfinite) {
            if (currentNotation === "pain") return "AAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAA";
            if (currentNotation === "something") return "something";
            if (currentNotation === "binary") return "111111111111111111111111";
            return "∞ INFINITY";
        }

        if (currentNotation === "something") {
            return d.eq(0) ? "nothing" : "something";
        }

        if (currentNotation === "pain") {
            if (d.lte(1)) return "A";
            const screamLength = Math.min(40, Math.max(1, Math.floor(d.log10() * 1.5) + 1));
            return "A".repeat(screamLength);
        }

        if (currentNotation === "binary") {
            if (d.lt(1048576)) {
                return Math.floor(d.toNumber()).toString(2);
            }
            const exp2 = Math.floor(d.log10() / Math.log10(2));
            const frac = (d.log10() / Math.log10(2)) - exp2;
            const mantissa = Math.pow(2, frac).toFixed(2);
            return mantissa + "×10^" + exp2.toString(2);
        }

        if (d.lt(1000)) return Math.floor(d.toNumber()).toString();

        if (currentNotation === "scientific") {
            return formatSciDecimal(d);
        }

        if (currentNotation === "logarithmic") {
            return "e" + d.log10().toFixed(2);
        }

        if (currentNotation === "hex") {
            if (d.lt(1e15)) {
                return "0x" + Math.floor(d.toNumber()).toString(16).toUpperCase();
            }
            const exp16 = Math.floor(d.log10() / Math.log10(16));
            return "0xF^" + exp16.toString(16).toUpperCase();
        }

        return typeof origFormatNum === "function" ? origFormatNum(d) : formatSciDecimal(d);
    };

    const tabBar = document.querySelector(".tab-bar");
    if (tabBar && !document.getElementById("notationSelect")) {
        const wrap = document.createElement("div");
        wrap.style.display = "flex";
        wrap.style.alignItems = "center";
        wrap.style.gap = "6px";
        wrap.innerHTML =
            '<span style="font-size:12px; color:#8b949e;">Notation:</span>' +
            '<select id="notationSelect" onchange="setNotation(this.value)" style="background:#161b22; color:#c9d1d9; border:1px solid #30363d; border-radius:6px; padding:4px 8px; font-size:11px; cursor:pointer;">' +
                '<option value="standard">Standard (Qa, Qi)</option>' +
                '<option value="scientific">Scientific (1.00e15)</option>' +
                '<option value="logarithmic">Logarithmic (e15.00)</option>' +
                '<option value="hex">Hacker HEX (0xFF)</option>' +
                '<option value="pain">Pain (AAAAAAAAAA)</option>' +
                '<option value="binary">Binary (10110101)</option>' +
                '<option value="something">Something (something)</option>' +
            '</select>';
        tabBar.appendChild(wrap);

        const selectEl = document.getElementById("notationSelect");
        if (selectEl) selectEl.value = currentNotation;
    }
})();