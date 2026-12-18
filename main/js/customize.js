(function () {
    const CUSTOM_CSS_KEY = 'mdt_live_custom_css_v1';

    let liveStyleTag = document.getElementById('mdt-live-custom-css');
    if (!liveStyleTag) {
        liveStyleTag = document.createElement('style');
        liveStyleTag.id = 'mdt-live-custom-css';
        document.head.appendChild(liveStyleTag);
    }

    const savedOnBoot = localStorage.getItem(CUSTOM_CSS_KEY);
    if (savedOnBoot) {
        liveStyleTag.textContent = savedOnBoot;
    }

    async function getBaseStylesheetText() {
        try {
            const res = await fetch('style.css');
            if (res.ok) return await res.text();
        } catch (e) {
            try {
                for (const sheet of document.styleSheets) {
                    if (sheet.href && sheet.href.includes('style.css')) {
                        return Array.from(sheet.cssRules).map(r => r.cssText).join('\n\n');
                    }
                }
            } catch (err) {}
        }
        return '/* Base style.css could not be read locally. Write or paste your CSS overrides below! */\n:root {\n  --bg-color: #0d1117;\n}\n';
    }

    function buildCustomizerModal() {
        if (document.getElementById('cssConsoleModal')) return;

        const modal = document.createElement('div');
        modal.id = 'cssConsoleModal';
        modal.style.cssText = 'display:none; position:fixed; inset:0; background:rgba(0,0,0,0.82); z-index:99999; justify-content:center; align-items:center; padding:16px; box-sizing:border-box;';

        modal.innerHTML =
            '<div style="background:#0d1117; border:1px solid #30363d; width:100%; max-width:860px; max-height:90vh; display:flex; flex-direction:column; color:#c9d1d9; font-family:inherit; box-shadow:0 12px 40px rgba(0,0,0,0.85);">' +
                '<div style="display:flex; justify-content:space-between; align-items:center; padding:10px 14px; background:#161b22; border-bottom:1px solid #30363d;">' +
                    '<span style="font-weight:bold; color:#d2a8ff;">🖌️ Root UI & Live CSS Customizer Console</span>' +
                    '<button id="closeCssConsoleBtn" style="background:#21262d; color:#c9d1d9; border:1px solid #30363d; padding:3px 9px; cursor:pointer; font-family:inherit;">✕</button>' +
                '</div>' +

                '<div style="padding:10px 14px; background:#161b22; border-bottom:1px solid #30363d; display:flex; flex-wrap:wrap; gap:8px; align-items:center;">' +
                    '<input type="text" id="bgMediaUrlInput" placeholder="Paste Background Image / GIF URL (https://...)..." style="flex:1; min-width:210px; background:#0d1117; color:#c9d1d9; border:1px solid #30363d; padding:5px 8px; font-family:inherit; font-size:12px;">' +
                    '<button id="applyBgUrlBtn" style="background:#21262d; color:#58a6ff; border:1px solid #30363d; padding:5px 10px; cursor:pointer; font-family:inherit; font-size:12px;">🖼️ Set URL BG</button>' +
                    '<button id="uploadBgFileBtn" style="background:#21262d; color:#3fb950; border:1px solid #30363d; padding:5px 10px; cursor:pointer; font-family:inherit; font-size:12px;">📁 Upload Image/GIF</button>' +
                    '<input type="file" id="bgFileInput" accept="image/*" style="display:none;">' +
                    '<button id="glassPanelBtn" style="background:#21262d; color:#d2a8ff; border:1px solid #30363d; padding:5px 10px; cursor:pointer; font-family:inherit; font-size:12px;">🪟 Translucent Panels</button>' +
                '</div>' +

                '<textarea id="rawCssEditor" spellcheck="false" style="flex:1; min-height:340px; width:100%; box-sizing:border-box; background:#090c10; color:#7ee787; border:none; padding:12px; font-family:monospace; font-size:12px; line-height:1.45; resize:vertical; outline:none;"></textarea>' +

                '<div style="display:flex; justify-content:space-between; align-items:center; flex-wrap:wrap; gap:8px; padding:10px 14px; background:#161b22; border-top:1px solid #30363d;">' +
                    '<span id="cssConsoleStatus" style="font-size:12px; color:#8b949e;">Live CSS sync active</span>' +
                    '<div style="display:flex; gap:8px;">' +
                        '<button id="resetCssConsoleBtn" style="background:#3a0d0d; color:#ff7b72; border:1px solid #5c1919; padding:5px 10px; cursor:pointer; font-family:inherit; font-size:12px;">🗑️ Reset Default</button>' +
                        '<button id="saveCssConsoleBtn" style="background:#238636; color:#ffffff; border:1px solid #2ea043; padding:5px 12px; cursor:pointer; font-family:inherit; font-size:12px; font-weight:bold;">💾 Save & Persist</button>' +
                    '</div>' +
                '</div>' +
            '</div>';

        document.body.appendChild(modal);

        const editor = document.getElementById('rawCssEditor');
        const status = document.getElementById('cssConsoleStatus');

        function injectSnippet(snippet, message) {
            editor.value = editor.value.trimEnd() + '\n\n' + snippet.trim() + '\n';
            editor.scrollTop = editor.scrollHeight;
            liveStyleTag.textContent = editor.value;
            localStorage.setItem(CUSTOM_CSS_KEY, editor.value);
            status.style.color = '#3fb950';
            status.textContent = message;
        }

        editor.addEventListener('input', () => {
            liveStyleTag.textContent = editor.value;
            status.style.color = '#d29922';
            status.textContent = 'Unsaved live preview (click Save & Persist to keep on reload)';
        });

        editor.addEventListener('keydown', (e) => {
            if (e.key === 'Tab') {
                e.preventDefault();
                const start = editor.selectionStart;
                const end = editor.selectionEnd;
                editor.value = editor.value.substring(0, start) + '  ' + editor.value.substring(end);
                editor.selectionStart = editor.selectionEnd = start + 2;
            }
        });

        document.getElementById('applyBgUrlBtn').addEventListener('click', () => {
            const url = document.getElementById('bgMediaUrlInput').value.trim();
            if (!url) return;
            const snippet = `/* Root Custom Background */\nhtml, body {\n  background: url("${url}") no-repeat center center fixed !important;\n  background-size: cover !important;\n}`;
            injectSnippet(snippet, '✅ Background URL applied & saved!');
        });

        const bgFileInput = document.getElementById('bgFileInput');
        document.getElementById('uploadBgFileBtn').addEventListener('click', () => bgFileInput.click());
        bgFileInput.addEventListener('change', (e) => {
            const file = e.target.files[0];
            if (!file) return;
            const reader = new FileReader();
            reader.onload = function (evt) {
                const dataUrl = evt.target.result;
                const snippet = `/* Uploaded Root Background (${file.name}) */\nhtml, body {\n  background: url("${dataUrl}") no-repeat center center fixed !important;\n  background-size: cover !important;\n}`;
                injectSnippet(snippet, `✅ Uploaded ${file.name} & applied!`);
            };
            reader.readAsDataURL(file);
        });

        document.getElementById('glassPanelBtn').addEventListener('click', () => {
            const snippet = `/* Translucent Panels for Custom Backgrounds */\n.control-block, .panel-header, .dim-row, .upgrade-card {\n  background-color: rgba(13, 17, 23, 0.78) !important;\n  backdrop-filter: blur(4px);\n}`;
            injectSnippet(snippet, '✅ Translucent panel glass effect applied!');
        });

        document.getElementById('saveCssConsoleBtn').addEventListener('click', () => {
            try {
                liveStyleTag.textContent = editor.value;
                localStorage.setItem(CUSTOM_CSS_KEY, editor.value);
                status.style.color = '#3fb950';
                status.textContent = '✅ Saved to browser storage!';
            } catch (err) {
                status.style.color = '#ff7b72';
                status.textContent = '⚠️ File too large for localStorage (try a smaller GIF or URL)';
            }
        });

        document.getElementById('resetCssConsoleBtn').addEventListener('click', async () => {
            localStorage.removeItem(CUSTOM_CSS_KEY);
            liveStyleTag.textContent = '';
            editor.value = await getBaseStylesheetText();
            status.style.color = '#8b949e';
            status.textContent = 'Reset to default style.css';
        });

        document.getElementById('closeCssConsoleBtn').addEventListener('click', () => {
            modal.style.display = 'none';
        });
        modal.addEventListener('click', (e) => {
            if (e.target === modal) modal.style.display = 'none';
        });
    }

    document.addEventListener('click', async (e) => {
        const btn = e.target.closest('#openCssConsoleBtn');
        if (!btn) return;

        buildCustomizerModal();
        const modal = document.getElementById('cssConsoleModal');
        const editor = document.getElementById('rawCssEditor');

        if (!editor.value) {
            const saved = localStorage.getItem(CUSTOM_CSS_KEY);
            editor.value = saved ? saved : await getBaseStylesheetText();
        }
        modal.style.display = 'flex';
    });
})();
