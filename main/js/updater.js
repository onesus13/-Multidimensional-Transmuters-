(function() {
    const CURRENT_VERSION = "Beta v0.2";
    const ITCH_PAGE_URL = "https://salfetka379.itch.io/multidimensional-transmuters";

    async function checkItchUpdate() {
        try {
            const res = await fetch(ITCH_PAGE_URL + "/data.json?t=" + Date.now(), { cache: "no-store" });
            if (!res.ok) return;
            const data = await res.json();

            const remoteVer = data && data.build && (data.build.user_version || data.build.version);
            if (!remoteVer || String(remoteVer).trim() === CURRENT_VERSION) return;

            if (document.getElementById("mtdUpdateBanner")) return;
            const banner = document.createElement("div");
            banner.id = "mtdUpdateBanner";
            banner.style.cssText = "position:fixed; bottom:12px; right:12px; z-index:99990; background:#0d1117; border:1px solid #3fb950; padding:10px 14px; font-family:inherit; font-size:12px; color:#e6edf3; box-shadow:0 8px 24px rgba(0,0,0,0.85); display:flex; align-items:center; gap:10px;";
            banner.innerHTML =
                '<span>🆕 <b>' + remoteVer + '</b> is now live on itch.io!</span>' +
                '<button id="mtdUpdateGoBtn" style="background:#000; color:#3fb950; border:1px solid #3fb950; padding:4px 8px; cursor:pointer; font-weight:bold;">⬇️ Get Update</button>' +
                '<button id="mtdUpdateCloseBtn" style="background:#000; color:#8b949e; border:1px solid #30363d; padding:4px 7px; cursor:pointer;">✕</button>';

            document.body.appendChild(banner);
            document.getElementById("mtdUpdateGoBtn").onclick = () => {
                window.open(ITCH_PAGE_URL, "_blank", "noopener");
            };
            document.getElementById("mtdUpdateCloseBtn").onclick = () => banner.remove();
        } catch (e) {
        }
    }

    setTimeout(checkItchUpdate, 2500);
})();