(function() {
    if (window.__lithoUiLoaded) return;
    window.__lithoUiLoaded = true;

    let panX = 0, panY = 0;

    function canBuyNode(node) {
        const g = window.lithoCore && window.lithoCore.ensureLithoState();
        if (!g || g.lithoNodes.includes(node.id)) return false;
        if (g.lithoPackets < node.cost) return false;
        if (node.id === "源") return true;

        const edges = window.lithoData.LITHO_EDGES;
        const solidParents = edges.filter(e => e.to === node.id && e.type === "solid").map(e => e.from);
        const dashedParents = edges.filter(e => e.to === node.id && e.type === "dashed").map(e => e.from);

        if (node.id === "壹" || node.id === "貳") {
            return solidParents.every(id => g.lithoNodes.includes(id)) &&
                   dashedParents.some(id => g.lithoNodes.includes(id));
        }
        const allParents = solidParents.concat(dashedParents);
        return allParents.length === 0 || allParents.some(id => g.lithoNodes.includes(id));
    }

    function buyLithoNode(id) {
        const g = window.lithoCore.ensureLithoState();
        const node = window.lithoData.LITHO_NODES.find(n => n.id === id);
        if (!g || !node || !canBuyNode(node)) return;
        g.lithoPackets -= node.cost;
        g.lithoNodes.push(node.id);
        if (typeof window.saveGame === "function") window.saveGame();
        window.renderLithoBoard();
    }

    function renderLithoBoard() {
        const panel = document.getElementById("lithoPanel");
        const g = window.lithoCore && window.lithoCore.ensureLithoState();
        if (!panel || !g || !window.lithoData) return;

        const stats = window.lithoCore.getLithoStats();
        const next = window.lithoCore.PROCESS_NODES[g.nmStep + 1];
        const canShrink = Boolean(next && g.flux instanceof Decimal && g.flux.gte(new Decimal(next.cost)));
        const fmt = n => typeof formatNum === "function" ? formatNum(n) : String(n);

        const nodes = window.lithoData.LITHO_NODES;
        const edges = window.lithoData.LITHO_EDGES;
        const nodeMap = {};
        nodes.forEach(n => nodeMap[n.id] = n);

        let svgLines = `
            <defs>
                <marker id="arrowGreen" markerWidth="6" markerHeight="6" refX="5" refY="3" orient="auto">
                    <path d="M0,0 L6,3 L0,6 Z" fill="#3fb950" />
                </marker>
                <marker id="arrowBlue" markerWidth="6" markerHeight="6" refX="5" refY="3" orient="auto">
                    <path d="M0,0 L6,3 L0,6 Z" fill="#58a6ff" />
                </marker>
                <marker id="arrowDim" markerWidth="5" markerHeight="5" refX="4" refY="2.5" orient="auto">
                    <path d="M0,0 L5,2.5 L0,5 Z" fill="#484f58" />
                </marker>
            </defs>`;

        edges.forEach((e) => {
            const a = nodeMap[e.from], b = nodeMap[e.to];
            if (!a || !b) return;
            const active = g.lithoNodes.includes(a.id) && g.lithoNodes.includes(b.id);
            const ready = g.lithoNodes.includes(a.id);
            const color = e.type === "dotted" ? "#d2a8ff" : (active ? "#3fb950" : (ready ? "#58a6ff" : "#484f58"));
            const dash = e.type === "dashed" ? "4,3" : (e.type === "dotted" ? "1.5,2.5" : "none");
            const marker = active ? "url(#arrowGreen)" : (ready ? "url(#arrowBlue)" : "url(#arrowDim)");

            const dx = b.x - a.x, dy = b.y - a.y;
            const diag = Math.min(Math.abs(dx), Math.abs(dy)) * 0.45;
            const midX = a.x + Math.sign(dx) * diag;
            const midY = a.y + Math.sign(dy) * diag;

            svgLines += `<polyline class="litho-edge" data-from="${a.id}" data-to="${b.id}"
                points="${a.x},${a.y} ${midX},${midY} ${b.x},${b.y}"
                fill="none" stroke="${color}" stroke-width="${active ? 0.42 : 0.28}"
                stroke-dasharray="${dash}" marker-end="${marker}" opacity="${active ? 0.85 : 0.45}" />`;
        });

        const hasDecoder = g.lithoNodes.includes("译");
        let cardsHtml = "";
        nodes.forEach(n => {
            const owned = g.lithoNodes.includes(n.id);
            const avail = canBuyNode(n);
            const isGate = Boolean(n.galaxy);
            const textColor = owned ? "#0b6e28" : (avail ? (isGate ? "#6f2dbd" : "#0550ae") : "#57606a");
            const tip = (n.id === "译" || hasDecoder)
                ? `${n.name} (${n.script}): ${n.desc} | 消耗: ${n.cost} PKT`
                : `[加密硅片架构 — 需解锁「译」(9 PKT) 以查看说明] | Cost: ${n.cost} PKT`;
            const subLabel = owned ? "OWNED" : (isGate ? `G${n.galaxy} • ${n.cost}` : `${n.cost} PKT`);

            cardsHtml += `
                <button data-litho-node="${n.id}" title="${tip}" ${(!owned && !avail) ? "disabled" : ""}
                     style="position:absolute; left:${n.x}%; top:${n.y}%; transform:translate(-50%,-50%);
                            padding:4px 8px; font-family:inherit; cursor:${avail ? "pointer" : "default"};
                            text-align:center; min-width:58px; z-index:2; user-select:none;
                            ${owned ? "border-color:#3fb950 !important;" : ""}">
                    <div style="font-weight:bold; font-size:13px; color:${textColor};">${n.id}</div>
                    <div style="font-size:9px; color:${textColor};">${subLabel}</div>
                </button>`;
        });

        panel.innerHTML = `
            <div class="panel-header" style="display:flex; justify-content:space-between; flex-wrap:wrap; gap:8px;">
                <span>🔬 Transmuter Lithography — <b>${stats.node.nm}</b></span>
                <span style="color:#d2a8ff;">Packets: <b id="lithoHeaderPkts">${fmt(Math.floor(g.lithoPackets))} PKT</b> | Scrap Si: <b id="lithoHeaderScrap">${fmt(g.scrapSilicon)}</b> (×${stats.scrapMult.toFixed(2)})</span>
            </div>
            <div style="display:flex; justify-content:space-between; align-items:center; flex-wrap:wrap; gap:10px; padding:10px; background:#161b22; border:1px solid #30363d; margin-bottom:10px;">
                <div style="font-size:12px; color:#c9d1d9; line-height:1.5;">
                    Effective Density: <b style="color:#3fb950;">×${fmt(stats.effDensity)}</b> &nbsp;|&nbsp;
                    Quantum Tunneling Leak: <b style="color:#f85149;">${stats.leakPct}%</b> &nbsp;|&nbsp;
                    Wafer Yield: <b style="color:#58a6ff;">${stats.yieldPct}%</b>
                </div>
                <div style="display:flex; gap:6px;">
                    <button id="btnResetPan" style="padding:5px 10px; font-family:inherit; font-size:13.3333px; cursor:pointer;">⌖ Center</button>
                    <button id="btnShrinkNode" ${canShrink ? "" : "disabled"} style="padding:5px 10px; font-family:inherit; font-size:13.3333px; font-weight:bold; cursor:${canShrink ? "pointer" : "not-allowed"};">
                        ${next ? `Shrink to ${next.nm} (${fmt(new Decimal(next.cost))} Flux)` : "PLANCK SCALE REACHED"}
                    </button>
                </div>
            </div>
            <div id="lithoViewport" style="position:relative; width:100%; height:540px; background:#090d13; border:1px solid #30363d; overflow:hidden; cursor:grab;">
                <div id="lithoCanvas" style="position:absolute; inset:-180px; will-change:transform; transform:translate(${panX}px, ${panY}px);">
                    <svg viewBox="0 0 100 100" preserveAspectRatio="none" style="position:absolute; inset:0; width:100%; height:100%; z-index:1;">
                        ${svgLines}
                    </svg>
                    ${cardsHtml}
                </div>
                <div style="position:absolute; left:10px; bottom:10px; z-index:5; pointer-events:none;
                            background:rgba(13,17,23,0.9); border:1px solid #30363d;
                            padding:6px 10px; font-size:11px; color:#8b949e; line-height:1.55;">
                    <div style="color:#c9d1d9; font-weight:bold; margin-bottom:2px;">🗺️ DIE BUS LEGEND</div>
                    <div><span style="color:#3fb950;">━━▶</span> Primary &nbsp;|&nbsp; <span style="color:#58a6ff;">╌╌▶</span> Cross-Feed &nbsp;|&nbsp; <span style="color:#d2a8ff;">┈┈▶</span> Synergy</div>
                    <div><span style="color:#3fb950;">■</span> Owned &nbsp;<span style="color:#58a6ff;">■</span> Ready &nbsp;<span style="color:#d2a8ff;">■</span> G2–G18 Gate &nbsp;|&nbsp; <span style="color:#e3b341;">译</span> Decoder</div>
                    <div style="font-size:10px; color:#6e7681; margin-top:2px;">Hover node to trace wires • Drag canvas to pan</div>
                </div>
            </div>`;

        const shrinkBtn = document.getElementById("btnShrinkNode");
        if (shrinkBtn) shrinkBtn.onclick = () => window.lithoCore.shrinkTransistors();

        const centerBtn = document.getElementById("btnResetPan");
        if (centerBtn) centerBtn.onclick = () => { panX = 0; panY = 0; window.renderLithoBoard(); };

        const viewport = document.getElementById("lithoViewport");
        const canvas = document.getElementById("lithoCanvas");
        if (viewport && canvas) {
            let dragging = false, startX = 0, startY = 0;
            viewport.onmousedown = function(e) {
                if (e.target.closest("[data-litho-node]")) return;
                dragging = true;
                startX = e.clientX - panX;
                startY = e.clientY - panY;
                viewport.style.cursor = "grabbing";
            };
            window.onmousemove = function(e) {
                if (!dragging) return;
                panX = Math.max(-260, Math.min(260, e.clientX - startX));
                panY = Math.max(-240, Math.min(240, e.clientY - startY));
                canvas.style.transform = `translate(${panX}px, ${panY}px)`;
            };
            window.onmouseup = function() {
                dragging = false;
                if (viewport) viewport.style.cursor = "grab";
            };
        }

        panel.querySelectorAll("[data-litho-node]").forEach(el => {
            const id = el.getAttribute("data-litho-node");
            el.onclick = () => buyLithoNode(id);
            el.onmouseenter = () => {
                panel.querySelectorAll(".litho-edge").forEach(line => {
                    const isIn = line.getAttribute("data-to") === id;
                    const isOut = line.getAttribute("data-from") === id;
                    line.setAttribute("opacity", (isIn || isOut) ? "1" : "0.12");
                    if (isIn || isOut) line.setAttribute("stroke-width", "0.75");
                });
            };
            el.onmouseleave = () => {
                panel.querySelectorAll(".litho-edge").forEach(line => {
                    line.setAttribute("opacity", "0.65");
                    line.setAttribute("stroke-width", "0.35");
                });
            };
        });
    }

    window.onModulesReady = function() {
        if (typeof window.renderLithoBoard === "function") window.renderLithoBoard();
    };
    window.renderLithoBoard = renderLithoBoard;
})();
