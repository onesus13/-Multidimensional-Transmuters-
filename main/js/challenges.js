(function() {
    const BASE_DIM_COSTS = new Array(10, 100, 10000, 1e6, 1e9, 1e13, 1e18, 1e24, 1e31);

    const CHALLENGES = new Array(
        {
            id: "c1",
            name: "C1: School Potato PC",
            img: "assets/c1.jpg",
            curse: "Tickspeed is capped at 0.90x and UI refreshes lag at 900 ms.",
            rewardName: "Hardware Upgrade",
            rewardDesc: "Unlocks Tier 1-3 Autobuyers + permanent 1.5x Tickspeed boost."
        },
        {
            id: "c2",
            name: "C2: Am I Drunk?",
            img: "assets/c2.jpg",
            curse: "Forces Drunk Notation: all numbers display randomized 1-1e999 Gbps gibberish!",
            rewardName: "20/20 Vision",
            rewardDesc: "Unlocks Buy Max / Buy 10 button + permanent 2x Global Flux multiplier."
        },
        {
            id: "c3",
            name: "C3: Overtime Tax",
            img: "assets/c3.jpg",
            curse: "Buying any Transmuter cuts all other tiers' production by 50% for 5 seconds.",
            rewardName: "Tax Exemption",
            rewardDesc: "Unlocks Tier 4-6 Autobuyers + +20% Compound Dimensional Synergy."
        },
        {
            id: "c4",
            name: "C4: Curse of Ra",
            img: "assets/c4.jpg",
            curse: "Your Flux crumbles into desert sand (1.5%/s + 0.01%/s^2). Manual Induction is 5x stronger!",
            rewardName: "Eternal Hourglass (Thoth)",
            rewardDesc: "Passively generates 1% of your pending Flash Cores every second."
        },
        {
            id: "c5",
            name: "C5: The Forbidden Curse",
            img: "assets/c5.gif",
            curse: "Only Odd Tiers (1, 3, 5, 7, 9) function; Even Tiers are completely sealed.",
            rewardName: "Forbidden Mastery",
            rewardDesc: "Unlocks Tier 7-9 Autobuyers + 3x multiplier to [THE FORBIDDEN 9TH]."
        },
        {
            id: "c6",
            name: "C6: WinRAR Trial Expired",
            img: "assets/c6.jpg",
            curse: "A dismissible WinRAR trial evaluation modal pops up every 15 seconds.",
            rewardName: "Licensed Copy",
            rewardDesc: "Unlocks Tickspeed Autobuyer + permanent 15% cost discount on all Transmuters."
        },
        {
            id: "c7",
            name: "C7: Lviv Cobblestones",
            img: "assets/c7.jpg",
            curse: "Tickspeed violently bounces between 0.10x and 3.00x like driving over Lviv cobblestones.",
            rewardName: "Suspension Upgrade",
            rewardDesc: "Boosts Tickspeed by +0.02x per total Transmuter owned."
        },
        {
            id: "c8",
            name: "C8: Hyperinflation",
            img: "assets/c8.png",
            curse: "1.5x steeper cost scaling, and buying any higher tier resets Tier 1 count to 0.",
            rewardName: "Economic Stimulus",
            rewardDesc: "Start every Flash reset with extra Flux and Tier 1 Transmuters scaling with Cores."
        },
        {
            id: "c9",
            name: "C9: Lobotomy Loop",
            img: "assets/c9.jpg",
            curse: "Constant Lobotomy tremor + buying 10 of a tier cuts a random tier's output by 50%.",
            rewardName: "Brainrot Immunity",
            rewardDesc: "All 10-buy tier multipliers increase from 2.0x to 2.5x."
        },
        {
            id: "c10",
            name: "C10: Total Meltdown",
            img: "assets/c10.jpg",
            curse: "ALL NINE CURSES ACTIVE AT ONCE. Peak 5G school-laptop agony.",
            rewardName: "Transcendent Overlord",
            rewardDesc: "10x Global Multiplier to all 9 Dimensions + 2x Flash Core gain!"
        }
    );

    let taxPenaltyUntil = 0;
    let raDecayBonus = 0;
    let lastWinrarPopup = 0;

    function initChallengeState() {
        if (typeof game.activeChallenge !== "string") game.activeChallenge = "";
        if (!Array.isArray(game.completedChallenges)) game.completedChallenges = new Array();
    }

    function hasChallengeCompleted(id) {
        initChallengeState();
        return game.completedChallenges.includes(id);
    }

    function hasChallengeModifier(id) {
        initChallengeState();
        if (!game.activeChallenge) return false;
        return game.activeChallenge === id || game.activeChallenge === "c10";
    }

    function isDrunkChallengeActive() {
        return hasChallengeModifier("c2");
    }

    function ensureChallengesTabAndPanel() {
        const tabBar = document.querySelector(".tab-bar");
        const tabFlash = document.getElementById("tabFlash");
        let tabBtn = document.getElementById("tabChallenges");

        if (!tabBtn && tabBar) {
            tabBtn = document.createElement("button");
            tabBtn.id = "tabChallenges";
            tabBtn.className = "tab-btn";
            tabBtn.textContent = "⚔️ Challenges";
            if (tabFlash && tabFlash.parentElement) {
                tabFlash.parentElement.insertBefore(tabBtn, tabFlash.nextSibling);
            } else {
                tabBar.appendChild(tabBtn);
            }
        }

        let panel = document.getElementById("challengesPanel");
        if (!panel) {
            const mainLayout = document.getElementById("mainLayout");
            panel = document.createElement("div");
            panel.id = "challengesPanel";
            panel.className = "panel";
            panel.style.display = "none";
            panel.style.maxWidth = "980px";
            panel.style.margin = "20px auto";
            if (mainLayout && mainLayout.parentElement) {
                mainLayout.parentElement.insertBefore(panel, mainLayout.nextSibling);
            } else {
                document.body.appendChild(panel);
            }
        }
        return panel;
    }

    function performChallengeReset() {
        const fastStart = typeof hasFlashUpgrade === "function" && hasFlashUpgrade("u2");
        game.flux = fastStart ? 10000 : 10;
        game.tickspeedBought = 0;
        game.tickspeedCost = 1000;
        taxPenaltyUntil = 0;
        raDecayBonus = 0;
        lastWinrarPopup = Date.now();

        if (Array.isArray(game.dimensions)) {
            game.dimensions.forEach(function(dim, idx) {
                const startAmt = (idx === 0 && fastStart) ? 10 : 0;
                const cleanBase = typeof dim.initialCost === "number" ? dim.initialCost : (BASE_DIM_COSTS.at(idx) ? BASE_DIM_COSTS.at(idx) : 10);
                dim.count = startAmt;
                dim.bought = startAmt;
                dim.mult = 1;
                dim.cost = cleanBase;
            });
        }
        if (typeof updateUI === "function") updateUI();
    }

    function startChallenge(id) {
        initChallengeState();
        game.activeChallenge = id;
        performChallengeReset();

        const found = CHALLENGES.find(function(c) { return c.id === id; });
        if (found && typeof window.spawnBulletComment === "function") {
            window.spawnBulletComment("⚔️ ENTERED " + found.name.toUpperCase() + "!");
        }

        if (typeof saveGame === "function") saveGame();
        renderChallenges();
        if (typeof window.switchTab === "function") window.switchTab("main");
    }

    function exitChallenge() {
        initChallengeState();
        if (!game.activeChallenge) return;
        game.activeChallenge = "";
        performChallengeReset();
        if (typeof saveGame === "function") saveGame();
        renderChallenges();
    }

    function checkChallengeCompletion() {
        initChallengeState();
        if (!game.activeChallenge) return;
        const ready = typeof canTransmuterFlash === "function" ? canTransmuterFlash() : false;
        if (!ready) return;

        const finishedId = game.activeChallenge;
        if (!game.completedChallenges.includes(finishedId)) {
            game.completedChallenges.push(finishedId);
        }
        game.activeChallenge = "";
        performChallengeReset();

        const found = CHALLENGES.find(function(c) { return c.id === finishedId; });
        if (found && typeof window.spawnBulletComment === "function") {
            window.spawnBulletComment("🏆 CONQUERED " + found.name.toUpperCase() + " — " + found.rewardName + " UNLOCKED!");
        }
        if (typeof saveGame === "function") saveGame();
        renderChallenges();
    }
    function showWinrarModal() {
        if (document.getElementById("winrarCurseModal")) return;
        const overlay = document.createElement("div");
        overlay.id = "winrarCurseModal";
        overlay.style.cssText = "position:fixed; inset:0; background:rgba(0,0,0,0.72); z-index:9999; display:flex; align-items:center; justify-content:center;";

        const box = document.createElement("div");
        box.style.cssText = "background:#ece9d8; color:#000000; border:3px solid #0054e3; border-radius:6px; width:360px; max-width:90vw; font-family:Tahoma, sans-serif; box-shadow:0 12px 32px rgba(0,0,0,0.7);";

        const bar = document.createElement("div");
        bar.style.cssText = "background:linear-gradient(90deg, #0058e6, #2780ff); color:#fff; font-weight:bold; padding:6px 10px; display:flex; justify-content:space-between;";
        const barTitle = document.createElement("span");
        barTitle.textContent = "Please purchase WinRAR license";
        const closeX = document.createElement("span");
        closeX.textContent = "X";
        closeX.style.cursor = "pointer";
        closeX.onclick = function() { overlay.remove(); };
        bar.appendChild(barTitle);
        bar.appendChild(closeX);

        const body = document.createElement("div");
        body.style.cssText = "padding:14px; font-size:13px; line-height:1.45;";

        const pic = document.createElement("img");
        pic.src = "assets/r6.jpg";
        pic.style.cssText = "width:100%; border-radius:4px; margin-bottom:10px;";
        pic.onerror = function() { pic.style.display = "none"; };
        body.appendChild(pic);

        const msg = document.createElement("div");
        msg.textContent = "Please note that WinRAR is not free software. After a 40 day trial period you must either buy a license or remove it from your Transmuters.";
        body.appendChild(msg);

        const btnRow = document.createElement("div");
        btnRow.style.cssText = "margin-top:12px; display:flex; justify-content:flex-end;";
        const closeBtn = document.createElement("button");
        closeBtn.textContent = "Close";
        closeBtn.style.cssText = "padding:4px 12px; cursor:pointer;";
        closeBtn.onclick = function() { overlay.remove(); };
        btnRow.appendChild(closeBtn);
        body.appendChild(btnRow);

        box.appendChild(bar);
        box.appendChild(body);
        overlay.appendChild(box);
        document.body.appendChild(overlay);
    }

    function tickChallengeEffects(dt) {
        initChallengeState();
        checkChallengeCompletion();

        if (hasChallengeModifier("c4")) {
            raDecayBonus += 0.0001 * dt;
            const decayRate = Math.min(0.12, 0.015 + raDecayBonus);
            if (typeof game.flux === "number" && game.flux > 10) {
                game.flux = Math.max(10, game.flux * (1 - decayRate * dt));
            }
        }

        if (hasChallengeModifier("c6")) {
            const now = Date.now();
            if (now - lastWinrarPopup >= 15000) {
                lastWinrarPopup = now;
                showWinrarModal();
            }
        }

        if (hasChallengeCompleted("c4") && typeof canTransmuterFlash === "function" && canTransmuterFlash()) {
            const pending = typeof calculateFlashCoreGain === "function" ? calculateFlashCoreGain() : 0;
            if (pending > 0) {
                game.flashCores += pending * 0.01 * dt;
            }
        }

        if (hasChallengeModifier("c1")) {
            const speedEl = document.getElementById("tickspeedDisplay") ? document.getElementById("tickspeedDisplay") : document.getElementById("currentSpeed");
            if (speedEl) speedEl.textContent = "x0.90 (CAPPED)";
        }
    }

    function onChallengePurchase(tierIndex) {
        initChallengeState();
        if (hasChallengeModifier("c3")) {
            taxPenaltyUntil = Date.now() + 5000;
        }
        if (hasChallengeModifier("c8") && tierIndex > 0 && Array.isArray(game.dimensions)) {
            const t1 = game.dimensions.at(0);
            if (t1) t1.count = 0;
        }
    }

    function getChallengeTickspeedMultiplier() {
        let mult = 1;
        if (hasChallengeCompleted("c1")) mult *= 1.5;
        if (hasChallengeCompleted("c7") && Array.isArray(game.dimensions)) {
            let totalOwned = 0;
            game.dimensions.forEach(function(d) { totalOwned += Number(d.bought) ? Number(d.bought) : 0; });
            mult *= (1 + totalOwned * 0.02);
        }
        if (hasChallengeModifier("c7")) {
            const wave = 1.55 + 1.45 * Math.sin(Date.now() / 600);
            mult *= wave;
        }
        return mult;
    }

    function applyTickspeedCap(rawSpeed) {
        if (hasChallengeModifier("c1")) {
            return Math.min(rawSpeed, 0.90);
        }
        return rawSpeed;
    }

    function getChallengeGlobalMultiplier() {
        let mult = 1;
        if (hasChallengeCompleted("c2")) mult *= 2;
        if (hasChallengeCompleted("c10")) mult *= 10;
        if (hasChallengeModifier("c3") && Date.now() < taxPenaltyUntil) mult *= 0.5;
        return mult;
    }

    function getChallengeManualMultiplier() {
        return hasChallengeModifier("c4") ? 5 : 1;
    }

    function renderChallenges() {
        initChallengeState();
        const panel = ensureChallengesTabAndPanel();
        panel.textContent = "";

        const activeObj = CHALLENGES.find(function(c) { return c.id === game.activeChallenge; });

        const header = document.createElement("div");
        header.className = "control-block";
        header.style.cssText = "border-color:#00aaff; margin-bottom:14px; display:flex; flex-wrap:wrap; justify-content:space-between; align-items:center; gap:10px;";

        const headerInfo = document.createElement("div");
        const title = document.createElement("h2");
        title.style.cssText = "color:#00aaff; margin:0 0 4px 0;";
        title.textContent = "⚔️ Dimensional Challenges (Goal: 1.79e308 Flux)";
        const sub = document.createElement("div");
        sub.style.fontSize = "13px";
        sub.textContent = "Active Reality: " + (activeObj ? activeObj.name : "Normal Reality") + " | Conquered: " + game.completedChallenges.length + " / 10";
        headerInfo.appendChild(title);
        headerInfo.appendChild(sub);
        header.appendChild(headerInfo);

        if (activeObj) {
            const exitBtn = document.createElement("button");
            exitBtn.className = "btn-red";
            exitBtn.textContent = "🏃 Exit Active Challenge";
            exitBtn.onclick = exitChallenge;
            header.appendChild(exitBtn);
        }
        panel.appendChild(header);

        const grid = document.createElement("div");
        grid.style.cssText = "display:grid; grid-template-columns:repeat(auto-fit, minmax(420px, 1fr)); gap:12px;";

        CHALLENGES.forEach(function(ch) {
            const isDone = hasChallengeCompleted(ch.id);
            const isActive = game.activeChallenge === ch.id;
            const accent = isActive ? "#ff5252" : (isDone ? "#00ff88" : "#00aaff");

            const card = document.createElement("div");
            card.className = "control-block";
            card.style.cssText = "border-color:" + accent + "; display:flex; gap:12px; align-items:stretch;";

            const thumbBox = document.createElement("div");
            thumbBox.style.cssText = "width:96px; min-height:96px; display:flex; align-items:center; justify-content:center; background:#0b131e; border-radius:6px; border:2px solid " + accent + "; flex-shrink:0; overflow:hidden;";

            const thumb = document.createElement("img");
            thumb.src = ch.img;
            thumb.alt = ch.name;
            thumb.style.cssText = "max-width:100%; max-height:96px; object-fit:contain; display:block;";
            thumb.onerror = function() { thumbBox.style.display = "none"; };
            thumbBox.appendChild(thumb);
            card.appendChild(thumbBox);

            const body = document.createElement("div");
            body.style.cssText = "flex:1; display:flex; flex-direction:column; gap:6px;";

            const topRow = document.createElement("div");
            topRow.style.cssText = "display:flex; justify-content:space-between; align-items:center; gap:8px;";
            const cTitle = document.createElement("strong");
            cTitle.style.color = "#ffffff";
            cTitle.textContent = ch.name;
            const badge = document.createElement("span");
            badge.style.cssText = "font-size:11px; font-weight:bold; color:" + accent + ";";
            badge.textContent = isActive ? "ACTIVE" : (isDone ? "COMPLETED" : "READY");
            topRow.appendChild(cTitle);
            topRow.appendChild(badge);
            body.appendChild(topRow);

            const curseEl = document.createElement("div");
            curseEl.style.cssText = "font-size:12.5px; color:#dddddd;";
            curseEl.textContent = "Curse: " + ch.curse;
            body.appendChild(curseEl);

            const rewardEl = document.createElement("div");
            rewardEl.style.cssText = "font-size:12.5px; color:#ffd54f;";
            rewardEl.textContent = "Reward (" + ch.rewardName + "): " + ch.rewardDesc;
            body.appendChild(rewardEl);

            const actionBtn = document.createElement("button");
            actionBtn.className = isActive ? "btn-red" : (isDone ? "btn-green" : "btn-blue");
            actionBtn.style.cssText = "margin-top:auto; width:100%;";
            actionBtn.textContent = isActive ? "🛑 Abort Challenge" : (isDone ? "🔁 Replay Challenge" : "⚔️ Start Challenge");
            actionBtn.onclick = function() {
                if (isActive) exitChallenge();
                else startChallenge(ch.id);
            };
            body.appendChild(actionBtn);

            card.appendChild(body);
                        card.appendChild(body);
            grid.appendChild(card);
        });

        panel.appendChild(grid);
    }
    ensureChallengesTabAndPanel();
    window.CHALLENGES = CHALLENGES;
    window.hasChallengeCompleted = hasChallengeCompleted;
    window.hasChallengeModifier = hasChallengeModifier;
    window.isDrunkChallengeActive = isDrunkChallengeActive;
    window.startChallenge = startChallenge;
    window.exitChallenge = exitChallenge;
    window.tickChallengeEffects = tickChallengeEffects;
    window.onChallengePurchase = onChallengePurchase;
    window.getChallengeTickspeedMultiplier = getChallengeTickspeedMultiplier;
    window.applyTickspeedCap = applyTickspeedCap;
    window.getChallengeGlobalMultiplier = getChallengeGlobalMultiplier;
    window.getChallengeManualMultiplier = getChallengeManualMultiplier;
    window.renderChallenges = renderChallenges;

    setInterval(function() { tickChallengeEffects(0.1); }, 100);
})();