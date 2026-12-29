(function() {
        const IMAGES = [
        "assets/hacker.jpg",
        "assets/balloony.jpg",
        "assets/kojima.jpg",
        "assets/book.jpg",
        "assets/ladno.jpg"
    ];

    const QUOTES = [
        "Initializing 9th-order Taylor polynomials...",
        "Teaching Tier 1 Transmuters how to count past 1.79e308...",
        "Deleting missing brackets from reality...",
        "Surviving an Acer Nitro 5 blackout session...",
        "Consulting High-Quality Hideo Kojima on dimension balance...",
        "Compressing 100,000 gacha textures into 50 KB of pure math...",
        "Warning: Something notation may contain nothing.",
        "99% of Transmuters quit right before unlocking the Forbidden 9th.",
        "Ладно. Transmuting Flux anyway...",
        "Bypassing JavaScript Infinity with duct tape and exponents..."
    ];

    function shuffle(arr) {
        const copy = arr.slice();
        for (let i = copy.length - 1; i > 0; i--) {
            const j = Math.floor(Math.random() * (i + 1));
            const tmp = copy.at(i);
            copy[i] = copy.at(j);
            copy[j] = tmp;
        }
        return copy;
    }

    const imgQueue = shuffle(IMAGES);
    const quoteQueue = shuffle(QUOTES);
    let imgIdx = 0;
    let quoteIdx = 0;
    let activeLayer = 0;
    let entering = false;

    const styleTag = document.createElement("style");
    styleTag.innerHTML =
        "@keyframes gtaKenBurns { 0% { transform: scale(1.0) translate(0px, 0px); } 100% { transform: scale(1.13) translate(-12px, -8px); } }" +
        "@keyframes gtaSpin { 0% { transform: rotate(0deg); } 100% { transform: rotate(360deg); } }";
    document.head.appendChild(styleTag);

    const overlay = document.createElement("div");
    overlay.id = "gtaLoadingOverlay";
    overlay.style.position = "fixed";
    overlay.style.top = "0";
    overlay.style.left = "0";
    overlay.style.width = "100vw";
    overlay.style.height = "100vh";
    overlay.style.background = "#05070a";
    overlay.style.overflow = "hidden";
    overlay.style.zIndex = "99999";
    overlay.style.fontFamily = "'Segoe UI', Tahoma, Geneva, Verdana, sans-serif";
    overlay.style.transition = "opacity 7s ease";

        const isMob = window.innerWidth <= 768;

    overlay.innerHTML =
        '<img id="gtaSlide0" src="' + imgQueue.at(0) + '" style="position:absolute; top:0; left:0; width:100%; height:100%; object-fit:contain; opacity:1; transition:opacity 1.2s ease-in-out; animation:gtaKenBurns 6s ease-out forwards;">' +
        '<img id="gtaSlide1" src="' + imgQueue.at(1) + '" style="position:absolute; top:0; left:0; width:100%; height:100%; object-fit:contain; opacity:0; transition:opacity 1.2s ease-in-out;">' +

        '<div style="position:absolute; inset:0; background:radial-gradient(circle, rgba(5,7,10,0.15) 45%, rgba(5,7,10,0.88) 100%); pointer-events:none;"></div>' +
        '<div style="position:absolute; left:0; right:0; bottom:0; height:210px; background:linear-gradient(to top, rgba(5,7,10,0.96), rgba(5,7,10,0)); pointer-events:none;"></div>' +

        '<div style="position:absolute; top:' + (isMob ? '18px' : '24px') + '; left:' + (isMob ? '16px' : '28px') + '; right:' + (isMob ? '16px' : 'auto') + '; color:#58a6ff; font-weight:900; font-size:' + (isMob ? '15px' : '20px') + '; letter-spacing:' + (isMob ? '1.5px' : '3px') + '; text-align:' + (isMob ? 'center' : 'left') + '; text-shadow:0 2px 12px rgba(0,0,0,0.9);">|MULTIDIMENSIONAL TRANSMUTERS|</div>' +

        '<div style="position:absolute; inset:0; display:flex; align-items:center; justify-content:center; pointer-events:none;">' +
            '<button id="gtaEnterBtn" style="pointer-events:auto; display:none; background:rgba(13,17,23,0.92); color:#58a6ff; border:2px solid #58a6ff; border-radius:10px; padding:' + (isMob ? '12px 22px' : '14px 30px') + '; font-size:' + (isMob ? '14px' : '16px') + '; font-weight:bold; letter-spacing:2px; cursor:pointer; box-shadow:0 0 25px rgba(88,166,255,0.45);">▶ ENTER REALITY</button>' +
        '</div>' +

        '<div style="position:absolute; bottom:' + (isMob ? '76px' : '30px') + '; left:' + (isMob ? '16px' : '32px') + '; right:' + (isMob ? '16px' : 'auto') + '; max-width:' + (isMob ? '100%' : '65%') + ';">' +
            '<div style="font-size:10px; text-transform:uppercase; letter-spacing:2px; color:#58a6ff; margin-bottom:4px; font-weight:bold;">Dimensional Telemetry</div>' +
            '<div id="gtaQuoteText" style="font-size:' + (isMob ? '13px' : '16px') + '; line-height:1.35; color:#e6edf3; text-shadow:0 2px 8px rgba(0,0,0,0.95); transition:opacity 0.5s ease;">' + quoteQueue.at(0) + '</div>' +
        '</div>' +

        '<div id="gtaStatusBox" style="position:absolute; bottom:' + (isMob ? '22px' : '30px') + '; right:' + (isMob ? '16px' : '32px') + '; display:flex; align-items:center; gap:10px;">' +
            '<div style="text-align:right;">' +
                '<div style="font-size:11px; font-weight:bold; letter-spacing:1.5px; color:#c9d1d9;">LOADING REALITY</div>' +
                '<div id="gtaPercentText" style="font-size:12px; color:#3fb950; font-family:monospace;">0%</div>' +
            '</div>' +
            '<div id="gtaSpinner" style="width:24px; height:24px; border:3px solid rgba(88,166,255,0.25); border-top-color:#58a6ff; border-radius:50%; animation:gtaSpin 0.9s linear infinite;"></div>' +
        '</div>';

    document.body.appendChild(overlay);

    const s0 = document.getElementById("gtaSlide0");
    const s1 = document.getElementById("gtaSlide1");
    function attachFallback(imgEl) {
        imgEl.onerror = function() {
            if (imgEl.src.endsWith(".jpg")) {
                imgEl.src = imgEl.src.replace(".jpg", ".png");
            }
        };
    }
    attachFallback(s0);
    attachFallback(s1);

    const slideTimer = setInterval(function() {
        imgIdx = (imgIdx + 1) % imgQueue.length;
        const incoming = activeLayer === 0 ? s1 : s0;
        const outgoing = activeLayer === 0 ? s0 : s1;
        activeLayer = 1 - activeLayer;

        incoming.src = imgQueue.at(imgIdx);
        incoming.style.animation = "none";
        void incoming.offsetWidth;
        incoming.style.animation = "gtaKenBurns 6s ease-out forwards";
        incoming.style.opacity = "1";
        outgoing.style.opacity = "0";
    }, 3400);

    const quoteEl = document.getElementById("gtaQuoteText");
    const quoteTimer = setInterval(function() {
        if (!quoteEl) return;
        quoteEl.style.opacity = "0";
        setTimeout(function() {
            quoteIdx = (quoteIdx + 1) % quoteQueue.length;
            quoteEl.innerText = quoteQueue.at(quoteIdx);
            quoteEl.style.opacity = "1";
        }, 450);
    }, 2800);

    const enterBtn = document.getElementById("gtaEnterBtn");
    enterBtn.onclick = function() {
        if (entering) return;
        entering = true;
        enterBtn.style.display = "none";
        overlay.style.pointerEvents = "none";

        const muted = localStorage.getItem("transmutersMuted") === "true";
        if (!muted) {
            try {
                const audio = new Audio("assets/Master.mp3");
                audio.volume = 0.5;
                audio.play().catch(function() {});
            } catch (e) {}
        }

        overlay.style.opacity = "0";
        setTimeout(function() {
            clearInterval(slideTimer);
            clearInterval(quoteTimer);
            if (overlay.parentElement) overlay.parentElement.removeChild(overlay);
        }, 7000);
    };

    let progress = 0;
    const pctEl = document.getElementById("gtaPercentText");
    const progressTimer = setInterval(function() {
        progress += Math.floor(Math.random() * 6) + 4;
        if (progress >= 100) {
            progress = 100;
            if (pctEl) pctEl.innerText = "READY";
            const spinner = document.getElementById("gtaSpinner");
            if (spinner) spinner.style.display = "none";
            enterBtn.style.display = "block";
            clearInterval(progressTimer);
        } else {
            if (pctEl) pctEl.innerText = progress + "%";
        }
    }, 320);
})();