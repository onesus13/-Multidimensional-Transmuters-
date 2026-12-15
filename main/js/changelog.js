(function() {
    const ENTRIES = new Array(
        {
            version: "Alpha v1.3 — The Trinity Update (Current)",
            date: "Dec 15, 2026",
            tagline: "Made this update big because God loves the trinity.",
            color: "#ffd54f",
            notes: new Array(
                "⚡ Break Infinity Rebalance: Transmuter Flash now requires 1.79e308 Flux (100% Infinity = 1 Flash Core), with Break Infinity Matrix unlocking multi-Core farming.",
                "⚔️ Dimensional Challenges (C1-C10): Added 10 meme-powered curse runs including School Potato PC, Am I Drunk?, Overtime Tax, Curse of Ra, WinRAR Trial Expired, Lviv Cobblestones, Hyperinflation, Lobotomy Loop, and Total Meltdown!",
                "🏆 Achievements System: Added 16 milestones with animated .gif and meme badges, each granting a multiplicative 1.05x boost to all Dimensions.",
                "🧭 Unified Tab Router: Rebuilt tab navigation for instant switching across Transmuters, Flash Upgrades, Challenges, Achievements, Devlog, Stats, and Settings."
            )
        },
        {
            version: "Alpha v1.2 — Community & Polish",
            date: "Dec 14, 2026",
            tagline: "Open-source launch & player-requested QoL.",
            color: "#00aaff",
            notes: new Array(
                "🔓 Open-Source Release: Published full source code on GitHub with live browser mirror.",
                "📊 Stats & Settings Overhaul: Added Run Summary copy button, live production breakdown, and custom notation selector.",
                "💬 Bilibili Bullet Comments: Added flying community & meme quotes across the viewport."
            )
        },
        {
            version: "Alpha v1.0 - v1.1 — Core Dimensions & Flash",
            date: "Dec 2026",
            tagline: "Where the Transmuters awakened.",
            color: "#00ff88",
            notes: new Array(
                "🌌 9 Dimensional Transmuters: Tier 1 through [THE FORBIDDEN 9TH] with Tickspeed upgrades and 10-buy multipliers.",
                "⚡ Transmuter Flash & EP Matrix: First prestige layer with passive Core resonance and permanent upgrades.",
                "💾 Auto-Save & Offline Progress: LocalStorage persistence with import/export save support."
            )
        }
    );

    function ensureChangelogTabAndPanel() {
        const tabBar = document.querySelector(".tab-bar");
        const tabAchievements = document.getElementById("tabAchievements");
        let tabBtn = document.getElementById("tabChangelog");

        if (!tabBtn && tabBar) {
            tabBtn = document.createElement("button");
            tabBtn.id = "tabChangelog";
            tabBtn.className = "tab-btn";
            tabBtn.textContent = "📜 Devlog";
            if (tabAchievements && tabAchievements.parentElement) {
                tabAchievements.parentElement.insertBefore(tabBtn, tabAchievements.nextSibling);
            } else {
                tabBar.appendChild(tabBtn);
            }
        }

        let panel = document.getElementById("changelogPanel");
        if (!panel) {
            const mainLayout = document.getElementById("mainLayout");
            panel = document.createElement("div");
            panel.id = "changelogPanel";
            panel.className = "panel";
            panel.style.display = "none";
            panel.style.maxWidth = "860px";
            panel.style.margin = "20px auto";
            if (mainLayout && mainLayout.parentElement) {
                mainLayout.parentElement.insertBefore(panel, mainLayout.nextSibling);
            } else {
                document.body.appendChild(panel);
            }
        }
        return panel;
    }

    function renderChangelog() {
        const panel = ensureChangelogTabAndPanel();
        panel.textContent = "";

        const topBanner = document.createElement("div");
        topBanner.className = "control-block";
        topBanner.style.cssText = "border-color:#00aaff; margin-bottom:14px;";
        const h2 = document.createElement("h2");
        h2.style.cssText = "color:#00aaff; margin:0 0 4px 0;";
        h2.textContent = "📜 |Multidimensional Transmuters| Devlog";
        const sub = document.createElement("div");
        sub.style.cssText = "font-size:13px; color:#cccccc;";
        sub.textContent = "Patch history, upcoming Beta v0.1 roadmap (Overclocking & RAM Galaxies), and community milestones.";
        topBanner.appendChild(h2);
        topBanner.appendChild(sub);
        panel.appendChild(topBanner);

        ENTRIES.forEach(function(entry) {
            const card = document.createElement("div");
            card.className = "control-block";
            card.style.cssText = "border-color:" + entry.color + "; margin-bottom:12px;";

            const row = document.createElement("div");
            row.style.cssText = "display:flex; justify-content:space-between; align-items:center; flex-wrap:wrap; gap:6px; margin-bottom:4px;";
            const ver = document.createElement("strong");
            ver.style.cssText = "font-size:16px; color:" + entry.color + ";";
            ver.textContent = entry.version;
            const dt = document.createElement("span");
            dt.style.cssText = "font-size:12px; color:#aaaaaa;";
            dt.textContent = entry.date;
            row.appendChild(ver);
            row.appendChild(dt);
            card.appendChild(row);

            const tag = document.createElement("div");
            tag.style.cssText = "font-style:italic; font-size:13px; color:#ffd54f; margin-bottom:8px;";
            tag.textContent = '"' + entry.tagline + '"';
            card.appendChild(tag);

            const list = document.createElement("ul");
            list.style.cssText = "margin:0; padding-left:18px; font-size:13px; color:#dddddd; line-height:1.5;";
            entry.notes.forEach(function(note) {
                const li = document.createElement("li");
                li.style.marginBottom = "4px";
                li.textContent = note;
                list.appendChild(li);
            });
            card.appendChild(list);
            panel.appendChild(card);
        });
    }

    ensureChangelogTabAndPanel();
    window.renderChangelog = renderChangelog;
})();