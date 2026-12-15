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

    window.formatNum = function(num) {
        if (typeof window.isDrunkChallengeActive === "function" && window.isDrunkChallengeActive()) {
    const units = new Array("bps", "Kbps", "Mbps", "Gbps", "Tbps", "Pbps", "Ebps", "Zbps", "Ybps", "Rbps", "Qbps");
    const unit = units.at(Math.floor(Math.random() * units.length));
    const val = (Math.random() * 998.99 + 1).toFixed(2);
    const useSci = Math.random() < 0.35;
    if (useSci) {
        const exp = Math.floor(Math.random() * 999) + 1;
        return (Math.random() * 8.99 + 1).toFixed(2) + "e" + exp + " " + unit;
    }
    return val + " " + unit;
}
        if (!Number.isFinite(num)) {
        if (currentNotation === "pain") return "AAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAA";
        if (currentNotation === "something") {
            return "something";
        }
            if (currentNotation === "binary") return "111111111111111111111111";
            return "∞ INFINITY";
        }
if (currentNotation === "something") {
             if (Number(num) === 0) return "nothing";
            return "something";
        }
        if (currentNotation === "something") {
            return "something";
        }

        if (currentNotation === "pain") {
            if (num <= 1) return "A";
            const screamLength = Math.min(40, Math.max(1, Math.floor(Math.log10(num) * 1.5) + 1));
            return "A".repeat(screamLength);
        }

        if (currentNotation === "binary") {
            if (num < 1048576) {
                return Math.floor(num).toString(2);
            }
            const exp2 = Math.floor(Math.log2(num));
            const mantissa = (num / Math.pow(2, exp2)).toFixed(2);
            return mantissa + "×10^" + exp2.toString(2);
        }

        if (num < 1000) return Math.floor(num).toString();

        if (currentNotation === "scientific") {
            return num.toExponential(2).replace("+", "");
        }

        if (currentNotation === "logarithmic") {
            return "e" + Math.log10(num).toFixed(2);
        }

        if (currentNotation === "hex") {
            if (num < 1e15) {
                return "0x" + Math.floor(num).toString(16).toUpperCase();
            }
            const exp16 = Math.floor(Math.log(num) / Math.log(16));
            return "0xF^" + exp16.toString(16).toUpperCase();
        }

        return typeof origFormatNum === "function" ? origFormatNum(num) : num.toExponential(2);
    };

    const tabBar = document.querySelector(".tab-bar");
    if (tabBar) {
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