/* Writing by hand on GNT Prep: slides, teamwork, tables, a sheet at the side and My notes. Loaded by inkdoor.js. Made by ink7/mk.py. */
window.GNTInk=(()=>{
'use strict';
const CSS=":host{--l1:#dce8e6;--l2:#fff;--l3:#0b2421;--l4:#48615d;--l5:#c2d4d1;--l6:#e3efed;--l7:#e3efed}:host([data-theme=dark]){--l1:#0a1413;--l2:#15231f;--l3:#e8f3f1;--l4:#a9c4bf;--l5:#2f4f49;--l6:#23403b;--l7:#23403b}\n\n:host{color-scheme:light;--bar:#0b3f3a;--on:#fff;--soft:#ffffff1f;--desk:var(--l1);--panel:var(--l2);--ink:var(--l3);--dim:var(--l4);--sun:#ffc629}\n:host([data-theme=dark]){color-scheme:dark}\n*{box-sizing:border-box;min-width:0}\n\n#wr{position:absolute;inset:0;overflow:hidden;display:grid;grid-template:auto minmax(0,1fr)/60px minmax(0,1fr) auto;background:var(--desk);color:var(--ink);font:500 15px/1.45 \"Plus Jakarta Sans\",system-ui,sans-serif;-webkit-user-select:none;user-select:none;-webkit-touch-callout:none;-webkit-tap-highlight-color:transparent}\nbutton,select,input{font:inherit;color:inherit}\nbutton,select{cursor:pointer;touch-action:manipulation}\n:focus-visible{outline:3px solid var(--sun);outline-offset:2px}\n@media (prefers-reduced-motion:reduce){*,*::before,*::after{animation:none!important;transition:none!important}}\n\n\nheader{grid-column:1/-1;display:flex;flex-wrap:wrap;gap:8px 14px;align-items:center;padding:8px 12px;background:var(--bar);color:var(--on)}\n.pens{display:flex;gap:4px;padding:4px;border-radius:18px;background:var(--soft)}\n.pens button{position:relative;display:grid;justify-items:center;gap:1px;width:68px;height:52px;padding:5px 0 3px;border:0;border-radius:14px;background:none;color:var(--on);font-weight:700;font-size:13px;line-height:1.2}\n.pens svg{width:46px;height:22px;fill:none;stroke:currentColor;stroke-width:2.4;stroke-linecap:round;stroke-linejoin:round}\n.pens [aria-pressed=true]{background:#fff;color:#0b3f3a}\n.pens [aria-pressed=true]::after{content:\"\";position:absolute;right:5px;bottom:5px;border:4px solid;border-color:transparent #7fbdb5 #7fbdb5 transparent}\n.grp{display:flex;gap:4px;align-items:center}\n.ib{display:grid;place-items:center;width:44px;height:44px;border:0;border-radius:14px;background:none;color:var(--on)}\n.ib svg{width:24px;height:24px;fill:none;stroke:currentColor;stroke-width:2;stroke-linecap:round;stroke-linejoin:round}\n.ib[aria-pressed=true]{background:var(--sun);color:#0b2421}\n.ib:disabled{opacity:.35;cursor:default}\nheader select{max-width:150px;height:44px;border:0;border-radius:14px;padding:0 34px 0 14px;-webkit-appearance:none;appearance:none;background:url(\"data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 12 8' fill='none' stroke='white' stroke-width='2' stroke-linecap='round'%3E%3Cpath d='m1 1 5 5 5-5'/%3E%3C/svg%3E\") right 13px center/11px no-repeat var(--soft);color:var(--on);font-weight:700;font-size:16px}\nheader option{color:#0b2421;background:#fff}\n.end{margin-inline-start:auto}\n\n\n#rail{display:flex;flex-direction:column;align-items:center;gap:2px;padding:8px 0;overflow-y:auto;background:var(--panel);scrollbar-width:none}\n#rail button{flex:none;display:grid;place-items:center;width:48px;height:42px;padding:0;border:0;border-radius:14px;background:none}\n#rail svg{width:28px;height:28px;fill:none;stroke:currentColor;stroke-width:2;stroke-linecap:round;stroke-linejoin:round}\n#rail [aria-pressed=true]:not(.dot){background:#0f766e;color:#fff}\n#rail hr{flex:none;width:32px;margin:6px 0;border:0;border-top:1px solid color-mix(in srgb,var(--dim) 35%,transparent)}\n.dot i{width:28px;height:28px;border-radius:50%;background:var(--c);box-shadow:inset 0 0 0 1px #0003}\n.dot[aria-pressed=true] i{box-shadow:0 0 0 3px var(--panel),0 0 0 6px #0f9b8e}\n.dot.plus i{display:grid;place-items:center;background:none;box-shadow:inset 0 0 0 2px var(--dim);font-style:normal;font-size:20px;line-height:1}\n.bar{width:26px;border-radius:99px;background:currentColor}\n.ball{border-radius:50%;background:currentColor}\n#pop{position:fixed;z-index:9;width:304px;max-width:calc(100vw - 16px);max-height:calc(100vh - 16px);overflow-y:auto;padding:16px;border-radius:20px;background:var(--panel);color:var(--ink);box-shadow:0 10px 34px #0005;touch-action:pan-y}\n#pop[hidden]{display:none}\n#pop h2{margin:0 0 2px;font-size:20px;font-weight:800}\n#pop h3{margin:14px 0 0;font-size:15px;font-weight:800}\n#pop p{margin:2px 0 0;color:var(--dim);font-size:14px}\n#pop canvas{display:block;width:100%;height:56px;margin-top:10px;border-radius:12px;background:#fff}\n#pop .sl{margin-top:10px}\n.sw{display:flex;gap:12px;justify-content:space-between;align-items:center;min-height:46px;margin-top:4px;font-weight:700}\n.sw input{flex:none;-webkit-appearance:none;appearance:none;width:50px;height:30px;margin:0;border-radius:99px;background:var(--l5);cursor:pointer;transition:background .15s}\n.sw input::before{content:\"\";display:block;width:24px;height:24px;margin:3px;border-radius:50%;background:#fff;transition:transform .15s}\n.sw input:checked{background:#0f9b8e}.sw input:checked::before{transform:translateX(20px)}\n.grid{display:grid;grid-template-columns:repeat(8,1fr);gap:5px;margin-top:10px}\n.grid button{aspect-ratio:1;padding:0;border:0;border-radius:50%;background:var(--c);box-shadow:inset 0 0 0 1px #0003}\n.grid [aria-pressed=true]{box-shadow:0 0 0 2px var(--panel),0 0 0 5px #0f9b8e}\n#sq{position:relative;height:150px;margin-top:14px;border-radius:14px;touch-action:none;cursor:crosshair}\n#sq i{position:absolute;width:24px;height:24px;margin:-12px;border:3px solid #fff;border-radius:50%;box-shadow:0 0 0 1px #0006;pointer-events:none}\n#hue{-webkit-appearance:none;appearance:none;width:100%;height:22px;margin:14px 0 0;border-radius:99px;background:linear-gradient(90deg,red,#ff0,#0f0,#0ff,#00f,#f0f,red);touch-action:none}\n#hue::-webkit-slider-thumb{-webkit-appearance:none;width:28px;height:28px;border:3px solid #fff;border-radius:50%;background:transparent;box-shadow:0 0 0 1px #0006}\n#sel{position:absolute;z-index:1;border:2px dashed #0f9b8e;border-radius:8px;pointer-events:none}\n#sel[hidden]{display:none}\n#sel .grab{position:absolute;right:-13px;bottom:-13px;width:24px;height:24px;border:3px solid #fff;border-radius:50%;background:#0f9b8e;box-shadow:0 1px 5px #0006}\n#acts{position:absolute;display:flex;gap:2px;padding:4px;border-radius:16px;background:#0b2421;color:#fff;pointer-events:auto;touch-action:manipulation}\n#acts button{display:grid;place-items:center;width:46px;height:42px;padding:0;border:0;border-radius:12px;background:none}\n#acts svg{width:24px;height:24px;fill:none;stroke:currentColor;stroke-width:2;stroke-linecap:round;stroke-linejoin:round}\n\n\n#stage{position:relative;overflow:hidden;touch-action:none;background:var(--desk)}\n#stage canvas{position:absolute;inset:0;width:100%;height:100%;touch-action:none;display:none}\n#stage canvas.on{display:block}\n#stage .mul{mix-blend-mode:multiply}\n#say{position:absolute;z-index:2;left:50%;bottom:22px;transform:translateX(-50%);width:max-content;max-width:88%;padding:11px 18px;border-radius:18px;background:#0b2421;color:#fff;font-weight:700;pointer-events:none}\n\n\naside{width:292px;overflow-y:auto;padding:18px;background:var(--panel)}\naside[hidden]{display:none}\naside h1{margin:0;font-size:25px;line-height:1.1;font-weight:800}\naside h2{margin:22px 0 6px;font-size:16px;font-weight:800}\naside p{margin:5px 0 0;color:var(--dim);font-size:14px}\n.sl{display:grid;grid-template-columns:1fr auto;margin-top:14px;font-weight:700}\n.sl output{color:var(--dim);font-variant-numeric:tabular-nums}\n.sl input{grid-column:1/-1;width:100%;height:34px;margin:0;accent-color:#0f9b8e;touch-action:pan-y}\n.seg{display:grid;grid-template-columns:repeat(3,1fr);gap:3px;margin-top:6px;padding:3px;border-radius:14px;background:var(--l6)}\n.seg.two{grid-template-columns:1fr 1fr}\n.seg button{min-height:44px;padding:4px;border:0;border-radius:11px;background:none;font-size:13px;font-weight:700;line-height:1.15}\n.seg [aria-pressed=true]{background:#0f766e;color:#fff}\n.seg button:disabled{opacity:.4}\n.ck{display:flex;gap:10px;align-items:center;min-height:44px;margin-top:8px;font-weight:700}\n.ck input{width:22px;height:22px;accent-color:#0f9b8e}\ndl{display:grid;grid-template-columns:1fr auto;gap:5px 10px;margin:6px 0 0;font-size:14px}\ndt{color:var(--dim)}dd{margin:0;font-weight:700;text-align:end;font-variant-numeric:tabular-nums}\n.big{width:100%;min-height:46px;margin-top:12px;border:0;border-radius:15px;background:#0f766e;color:#fff;font-weight:700}\n.big.two{background:var(--l7);color:inherit}\n#out{width:100%;height:120px;margin-top:8px;padding:8px;border:1px solid var(--dim);border-radius:10px;background:none;font-size:16px;-webkit-user-select:text;user-select:text}\n@container ink (max-width:820px){#wr{grid-template:auto minmax(0,1fr) auto/60px minmax(0,1fr)}aside{grid-column:1/-1;width:auto;max-height:36vh}.pens button{width:60px;font-size:12px}header{gap:8px;padding:8px}header select{max-width:118px}}\n@container ink (max-width:600px){.pens{order:3;width:100%}.pens button{flex:1;width:auto}}\n:host([hidden]){display:none!important}\n#cq{position:absolute;inset:0;container:ink/inline-size}\nheader{padding-top:calc(8px + env(safe-area-inset-top))}\n.tb{height:40px;padding:0 15px;border:0;border-radius:99px;background:var(--soft);color:#fff;font-weight:700;font-size:15px}.tb[aria-pressed=true],#keep{background:var(--sun);color:#0b2421}#keep:disabled{opacity:.5;cursor:default}\n.nav{display:flex;align-items:center}.nav[hidden],.ib[hidden],.tb[hidden]{display:none}#pos{min-width:58px;text-align:center;font-weight:700;font-variant-numeric:tabular-nums}\n#bin.sure{background:#c62828}\n#grip{display:none;position:absolute;z-index:3;touch-action:none;place-items:center}#grip i{border-radius:9px;background:#0b3f3a}\n:host([data-side=right]) #grip{display:grid;left:-13px;top:0;bottom:0;width:26px;cursor:ew-resize}:host([data-side=right]) #grip i{width:7px;height:64px;box-shadow:0 0 0 3px #fff}\n:host([data-side=bottom]) #grip{display:grid;left:0;right:0;top:-13px;height:26px;cursor:ns-resize}:host([data-side=bottom]) #grip i{width:64px;height:7px;box-shadow:0 0 0 3px #fff}\n:host([data-side]) #cq{box-shadow:0 0 30px #0006}\n@container ink (max-width:960px){.pens button{width:58px;font-size:12px}header{gap:6px 8px;padding-left:8px;padding-right:8px}}\n@container ink (max-width:760px){.pens{order:3;width:100%}.pens button{flex:1;width:auto}.end{margin-inline-start:auto}}\n@container ink (max-width:440px){.ib{width:38px}.tb{padding:0 11px}#pos{min-width:46px;font-size:14px}}\n",HTML="<div id=\"cq\"><div id=\"wr\">\n<header>\n  <div class=\"grp\">\n    <button class=\"ib\" id=\"close\" aria-label=\"Close\"><svg viewBox=\"0 0 24 24\"><path d=\"m6 6 12 12M18 6 6 18\"/></svg></button>\n    <button class=\"ib\" id=\"undo\" aria-label=\"Undo\" disabled><svg viewBox=\"0 0 24 24\"><path d=\"M8 5 4 9l4 4M4 9h10a5.500 5.500 0 0 1 0 11h-3\"/></svg></button>\n    <button class=\"ib\" id=\"redo\" aria-label=\"Redo\" disabled><svg viewBox=\"0 0 24 24\"><path d=\"m16 5 4 4-4 4M20 9H10a5.500 5.500 0 0 0 0 11h3\"/></svg></button>\n  </div>\n  <div class=\"pens\" id=\"pens\" role=\"group\" aria-label=\"Tools\"></div>\n  <div class=\"grp end\">\n    <button class=\"tb\" id=\"cover\" aria-pressed=\"false\">Cover</button>\n    <button class=\"tb\" id=\"keep\">Keep</button>\n    <button class=\"ib\" id=\"bin\" aria-label=\"Delete this page\"><svg viewBox=\"0 0 24 24\"><path d=\"M4 7h16M9 7V4h6v3M6 7l1 13h10l1-13M10 11v5M14 11v5\"/></svg></button>\n    <button class=\"ib\" id=\"look\" aria-label=\"Lined, squared or plain\"><svg viewBox=\"0 0 24 24\"><rect x=\"4\" y=\"4\" width=\"16\" height=\"16\" rx=\"2\"/><path d=\"M4 9.500h16M4 14.500h16\"/></svg></button>\n    <button class=\"ib\" id=\"add\" aria-label=\"New page\"><svg viewBox=\"0 0 24 24\"><path d=\"M12 5v14M5 12h14\"/></svg></button>\n    <span class=\"nav\" id=\"nav\"><button class=\"ib\" id=\"prev\" aria-label=\"Previous page\"><svg viewBox=\"0 0 24 24\"><path d=\"m14.500 5.500-6.500 6.500 6.500 6.500\"/></svg></button><output id=\"pos\"></output><button class=\"ib\" id=\"next\" aria-label=\"Next page\"><svg viewBox=\"0 0 24 24\"><path d=\"m9.500 5.500 6.500 6.500-6.500 6.500\"/></svg></button></span>\n    <button class=\"ib\" id=\"gear\" aria-label=\"Pen feel\" aria-pressed=\"false\"><svg viewBox=\"0 0 24 24\"><path d=\"M4 7h9M19 7h1M4 17h1M11 17h9\"/><circle cx=\"16\" cy=\"7\" r=\"2.600\"/><circle cx=\"8\" cy=\"17\" r=\"2.600\"/></svg></button>\n  </div>\n</header>\n<nav id=\"rail\" aria-label=\"Colours and thickness\"></nav>\n<main id=\"stage\" aria-label=\"Writing area\"><div id=\"sel\" hidden><span class=\"grab\"></span><div id=\"acts\" role=\"group\" aria-label=\"Selection\"></div></div><div id=\"say\" role=\"status\" hidden></div></main>\n<aside id=\"side\" aria-label=\"Pen feel\" hidden>\n  <h1 id=\"pname\">Smooth</h1>\n  <p id=\"pabout\"></p>\n  <label class=\"sl\" for=\"smooth\" id=\"l-smooth\">Smoothing<output id=\"o-smooth\"></output><input type=\"range\" id=\"smooth\" min=\"0\" max=\"100\" step=\"1\"></label>\n  <label class=\"sl\" for=\"press\" id=\"l-press\">Pressure<output id=\"o-press\"></output><input type=\"range\" id=\"press\" min=\"0\" max=\"100\" step=\"1\"></label>\n  <label class=\"sl\" for=\"guess\">Guess ahead<output id=\"o-guess\"></output><input type=\"range\" id=\"guess\" min=\"0\" max=\"40\" step=\"1\"></label>\n  <p>Higher hides more delay, but the tip can overshoot on sharp turns.</p>\n  <h2>How it reaches the screen</h2>\n  <div class=\"seg\" id=\"route\" role=\"group\" aria-label=\"How ink reaches the screen\">\n    <button data-r=\"normal\">Normal</button><button data-r=\"low\">Low delay</button><button data-r=\"trail\">Ink trail</button>\n  </div>\n  <p id=\"rnote\"></p>\n  <h2>Pen button</h2>\n  <p>Hold it to erase, let go to write.</p>\n  <label class=\"ck\" for=\"air\"><input type=\"checkbox\" id=\"air\">Erase without touching</label>\n  <p>Turn this on if holding the button and touching does nothing. Hold it and pass the tip just above the ink.</p>\n  <h2>Fingers</h2>\n  <label class=\"ck\" for=\"finger\"><input type=\"checkbox\" id=\"finger\">Draw with a finger too</label>\n  <p>Off: fingers only move and zoom the page.</p>\n  <label class=\"ck\" for=\"tap2\"><input type=\"checkbox\" id=\"tap2\">Tap to undo</label>\n  <p>Two fingers undo, three fingers bring it back.</p>\n  <button class=\"big two\" id=\"reset\">Reset this pen</button>\n  <h2>Pen check</h2>\n  <p id=\"hint\">Write something and the numbers appear.</p>\n  <dl id=\"stats\"></dl>\n  <button class=\"big\" id=\"copy\">Copy results for Claude</button>\n  <textarea id=\"out\" readonly hidden aria-label=\"Results\"></textarea>\n</aside>\n</div></div>\n<div id=\"grip\" role=\"separator\" aria-label=\"Drag to resize\"><i></i></div>\n<div id=\"pop\" role=\"dialog\" aria-label=\"Options\" hidden></div>\n",SITECSS=".ik-fab{position:fixed;z-index:60;right:calc(16px + env(safe-area-inset-right));bottom:calc(98px + env(safe-area-inset-bottom));display:flex;align-items:center;gap:8px;height:54px;padding:0 22px 0 17px;border:0;border-radius:99px;background:#FFC629;color:#0B2F2B;font:800 16px/1 \"Plus Jakarta Sans\",system-ui,sans-serif;box-shadow:0 8px 22px -6px rgba(0,0,0,.45);cursor:pointer;-webkit-tap-highlight-color:transparent}.ik-fab:active{filter:brightness(.95)}.ik-fab:focus-visible{outline:3px solid #0F766E;outline-offset:3px}\nhtml.iks body{padding-right:var(--ir,0px)!important;padding-bottom:var(--ib,0px)!important}html.iks :is(.foot2,.dock,.nxt .n-foot){right:var(--ir,0px)!important;bottom:var(--ib,0px)!important}html.iks .ik-fab{display:none}\nhtml.iks.iks-r .nxt .n-rail,html.iks.iks-r .nxt .m-tri .n-side{display:none!important}html.iks.iks-r .nxt .n-lay{display:block!important}html.iks.iks-r #app .col article.q{display:block!important}html.iks.iks-r #app article.q>.side{position:static!important;width:auto!important;max-width:none!important}html.iks.iks-r #app article.q>.ansr{margin-top:18px!important;width:auto!important;max-width:none!important}html.iks.iks-r #app .study .vw,html.iks.iks-r #app article.q .map,html.iks.iks-r .foot2 .keys{display:none!important}\n.ik-veil{position:fixed;z-index:8;left:0;top:0;right:var(--ir,0px);bottom:var(--ib,0px);display:grid;place-content:center;justify-items:center;gap:6px;padding:24px;border:0;background:#0B3F3A;color:#fff;font:800 22px/1.3 \"Plus Jakarta Sans\",system-ui,sans-serif;text-align:center;cursor:pointer}.ik-veil small{font-size:15px;font-weight:600;opacity:.9}.ik-veil.off{display:none}\nhtml.ikc .n-g{columns:1!important;display:block!important}html.ikc td.m-cv:has(>.ik-w:not([hidden]))::after{display:none!important}html.ikc .n-g>.n-tb{margin-bottom:20px;max-width:none!important}html.ikc .n-tb table:not(.m-many) th:first-child{width:22%}html.ikc .page,html.ikc #app{padding-bottom:150px}\nhtml.ikc td.m-cv:has(>.ik-w:not([hidden])){vertical-align:top}html.ikc td.m-cv.m-hid:has(>.ik-w:not([hidden]))>.in{display:none!important}html.ikc td.m-cv:has(>.ik-w:not([hidden])):not(.m-hid)>.in{margin-top:8px}\n.ik-w{position:relative;height:84px;border-radius:16px;background:#fff;box-shadow:inset 0 0 0 1.5px #b9cfcb;touch-action:pan-y;cursor:crosshair;overflow:hidden}.ik-w[hidden]{display:none}.ik-w canvas{position:absolute;left:0;top:0;width:100%;height:100%;pointer-events:none}\n.ik-e{position:absolute;right:2px;top:2px;display:grid;place-items:center;width:40px;height:40px;padding:0;border:0;border-radius:50%;background:none;color:#0F766E;cursor:pointer}td.m-cv:not(.m-hid) .ik-e{color:#fff;background:#0F766E;transform:scale(.8)}\n.ik-bar{position:fixed;z-index:60;left:50%;bottom:calc(20px + env(safe-area-inset-bottom));transform:translateX(-50%);display:flex;align-items:center;gap:4px;max-width:calc(100vw - 16px);padding:6px;border-radius:99px;background:#0B2F2B;color:#fff;box-shadow:0 10px 30px -8px rgba(0,0,0,.55);font:700 15px/1 \"Plus Jakarta Sans\",system-ui,sans-serif}.ik-bar button{display:grid;place-items:center;width:44px;height:44px;padding:0;border:0;border-radius:99px;background:none;color:inherit;font:inherit;white-space:nowrap;cursor:pointer}.ik-bar button:disabled{opacity:.35}.ik-bar .w{width:auto;padding:0 14px}.ik-bar .main{background:#FFC629;color:#0B2F2B;font-weight:800;padding:0 20px}.ik-bar hr{width:1px;height:26px;margin:0 4px;border:0;background:#ffffff40}.ik-bar i{width:24px;height:24px;border-radius:50%;background:var(--c);box-shadow:0 0 0 2px #fff}.ik-bar [data-c][aria-pressed=true] i{box-shadow:0 0 0 2px #fff,0 0 0 5px #FFC629}.ik-bar [data-k=rub][aria-pressed=true]{background:#FFC629;color:#0B2F2B}\n.ik-on{position:absolute;pointer-events:none}.ik-on.hl,.ik-t .p canvas.hl{mix-blend-mode:multiply}html[data-sd=dark] .nxt:not(.sd-raw) img.sd-flip~.ik-on{filter:invert(1) hue-rotate(180deg)}html[data-sd=dark] .nxt:not(.sd-raw) img.sd-flip~.ik-on.hl{mix-blend-mode:screen}\n.ikp{display:grid;gap:22px}.ikp .ik-h{display:flex;align-items:center;gap:12px;margin:0 0 12px}.ikp .ik-h h2{flex:1;min-width:0;margin:0;font-size:20px;line-height:1.25;font-weight:800;letter-spacing:-.02em}.ikp .ik-h a,.ikp .ik-h button.ln{flex:none;padding:10px 4px;border:0;background:none;color:var(--brand,#0F766E);font:700 15px/1 inherit;font-family:inherit;text-decoration:none;cursor:pointer}\n.ik-g{display:grid;grid-template-columns:repeat(auto-fill,minmax(190px,1fr));gap:16px}.ik-t{display:block;width:100%;padding:0;border:0;background:none;color:inherit;font:inherit;text-align:start;cursor:pointer}.ik-t .p{position:relative;display:block;aspect-ratio:4/3.3;overflow:hidden;border-radius:18px;background:#fff;box-shadow:0 0 0 1px rgba(11,47,43,.14),0 6px 16px -10px rgba(11,47,43,.5)}.ik-t .p img{position:absolute;left:0;top:0;width:100%;display:block}.ik-t .p canvas{position:absolute;left:0;top:0;width:100%}.ik-t b{display:block;margin:9px 4px 0;font-size:15px;font-weight:700;line-height:1.3;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}.ik-t small{display:block;margin:2px 4px 0;font-size:13.5px;opacity:.8}.ik-t.new .p{display:grid;place-items:center;background:color-mix(in srgb,var(--brand,#0F766E) 9%,var(--card,#fff));box-shadow:inset 0 0 0 2px color-mix(in srgb,var(--brand,#0F766E) 45%,transparent);color:var(--brand,#0F766E)}\n.ik-t:focus-visible{outline:3px solid var(--brand,#0F766E);outline-offset:4px;border-radius:18px}.ik-n{margin:0;font-size:15px;line-height:1.5}.ik-s{margin:0;font-size:14.5px;opacity:.85}\n@media (max-width:560px){.ik-g{grid-template-columns:1fr 1fr;gap:12px}}\n.ik-b{display:inline-block;margin-inline-start:8px;padding:3px 7px 4px;border-radius:99px;background:#FFC629;color:#0B2F2B;font:800 11px/1.1 \"Plus Jakarta Sans\",system-ui,sans-serif;letter-spacing:.01em;vertical-align:middle;white-space:nowrap}.pt .ik-b{font-size:13px;padding:4px 9px 5px}.ik-fab .ik-b{position:absolute;top:-8px;right:4px;margin:0;background:#0B2F2B;color:#FFC629;box-shadow:0 0 0 2px #FFC629}\nhtml.ikf .ik-w{touch-action:none}\n.ik-w1{display:grid;gap:12px;margin:0;padding:0;list-style:none;font-size:15.5px;line-height:1.5}.ik-w1 b{display:block;font-weight:800}\n.ik-news{position:fixed;z-index:58;right:calc(20px + env(safe-area-inset-right));bottom:calc(20px + env(safe-area-inset-bottom));display:flex;gap:14px;width:min(430px,calc(100vw - 24px));padding:18px 8px 16px 18px;border-radius:26px;background:#0B3F3A;color:#fff;box-shadow:0 18px 44px -12px rgba(0,0,0,.6);font-family:\"Plus Jakarta Sans\",system-ui,sans-serif;animation:ik-in .45s cubic-bezier(.2,.9,.3,1.15)}.ik-news .i{flex:none;display:grid;place-items:center;width:50px;height:50px;border-radius:50%;background:#FFC629;color:#0B2F2B}.ik-news div{flex:1;min-width:0}.ik-news h2{margin:2px 0 4px;color:#fff;font-size:18px;font-weight:800;line-height:1.3;letter-spacing:-.02em}.ik-news p{margin:0;color:#DDEFEA;font-size:15px;line-height:1.45}.ik-news a{display:inline-flex;align-items:center;height:42px;margin-top:12px;padding:0 20px;border-radius:99px;background:#FFC629;color:#0B2F2B;font-size:15px;font-weight:800;text-decoration:none}.ik-news button{flex:none;display:grid;place-items:center;align-self:flex-start;width:44px;height:44px;margin-top:-8px;padding:0;border:0;border-radius:50%;background:none;color:#fff;cursor:pointer}.ik-news :is(a,button):focus-visible{outline:3px solid #fff;outline-offset:2px}\n@keyframes ik-in{from{opacity:0;transform:translateY(40px)}}\n@media (max-width:700px){.ik-news{left:12px;right:12px;width:auto;bottom:calc(88px + env(safe-area-inset-bottom))}}\n@media (max-width:560px){.ik-fab{width:56px;height:56px;padding:0;justify-content:center}.ik-fab span{display:none}.ik-fab .ik-b{top:-7px;right:-4px}}\n@media (prefers-reduced-motion:reduce){.ik-news{animation:none}}\n";
const host=document.createElement('div');host.id='gntink';host.hidden=true;host.style.cssText='position:fixed;inset:0;z-index:70';const root=host.attachShadow({mode:'open'});root.innerHTML='<style>'+CSS+'</style>'+HTML;document.body.append(host);

const $=id=>root.getElementById(id), stage=$('stage');
const clamp=(v,a,b)=>v<a?a:v>b?b:v, mix=(a,b,t)=>a+(b-a)*t;

/* ---------- pens ---------- */
const PENS={
  smooth:{n:'Smooth',about:'Follows the pen like a small weight on a spring, the method Google published for handwriting. Evens out shaky lines.',svg:'<path d="M3 14c5-14 9-10 9-2s5 8 8-1 7-8 8 0 7 7 15-3"/>',d:{size:2.2,smooth:45,press:0,guess:10,route:'low'}},
  ink:{n:'Ink',about:'Like a fountain pen: thicker when you press, thinner when you write fast.',svg:'<path fill="currentColor" stroke="none" d="M3 15C7 3 13 2 14 9c1 6 5 7 9 1s9-8 11-2c1 4 5 4 10-1-4 8-11 10-13 3-2-4-4-2-7 2-5 8-12 6-13-1C10 6 7 7 3 15Z"/>',d:{size:3.2,smooth:32,press:65,guess:10,route:'low'}},
  hl:{n:'Highlight',about:'See-through, so the words under it stay sharp. It never gets darker where a stroke crosses itself.',svg:'<path d="M4 11h38" stroke-width="11" stroke-linecap="butt" opacity=".55"/><path d="M8 11h30"/>',d:{size:24,smooth:12,press:0,guess:0,route:'normal',flat:false}},
  shape:{n:'Shapes',about:'Pick a shape on the left and drag. The magic one tidies what you draw: lines, curves, arrows (curved too), circles, boxes and polygons.',svg:'<rect x="9" y="3" width="13" height="13" rx="1"/><circle cx="28" cy="13" r="7"/>',d:{size:2.6,smooth:45,press:0,guess:10,route:'low'}}
};
const SLOTS={pen:['#16161a','#1447c9','#c8102e','#0b7a4b','#7a2fb5'],hl:['#ffec5c','#b9f58c','#ffb8d6','#aee0ff','#ffd199']};
const MORE={pen:['#16161a','#4a4a55','#8b8b96','#c9c9d2','#ffffff','#5b3a29','#8a5a3b','#c69063','#0b3f3a','#0f766e','#c8102e','#e8453c','#f2792b','#f5a623','#ffc629','#e0b400','#0b4f3a','#0b7a4b','#2fa84f','#7cc243','#0a6b78','#1aa6b7','#5fd0d8','#9fe3c8','#0e2a6b','#1447c9','#2f7df0','#7db4ff','#4a1f8c','#7a2fb5','#b05fe0','#e86fb4'],
  hl:['#ffec5c','#fff59a','#ffd199','#ffb38a','#ffb3ad','#ffb8d6','#f3b5f5','#d9c2ff','#b9c8ff','#aee0ff','#a5f0f5','#a8f5d8','#b9f58c','#dcf57a','#e3e3e8','#e8d3b8']};
const HEX=/^#[0-9a-f]{6}$/i;
const KEY='gnt_ink_set';let saved={};try{saved=JSON.parse(localStorage.getItem(KEY))||{}}catch{}
const set={}; for(const k in PENS)set[k]={...PENS[k].d,...(saved.set?.[k]||{})};
set.hl.route='normal';if(set.hl.smooth===50)set.hl.smooth=12;
let pen=PENS[saved.pen]?saved.pen:'smooth', tool='pen';
// like the bar on the side of a note app: a few colours and three thicknesses for each tool, all changeable
const cols={},ci={};for(const k of['pen','hl']){const l=saved.cols?.[k]?.filter?.(c=>HEX.test(c));cols[k]=l?.length?l.slice(0,8):SLOTS[k].slice();ci[k]=clamp(saved.ci?.[k]|0,0,cols[k].length-1)}
let ink,mark;const kit=()=>pen==='hl'?'hl':'pen',dye=()=>{ink=cols.pen[ci.pen];mark=cols.hl[ci.hl]};
if(!saved.cols){const a=cols.pen.indexOf(saved.ink),b=cols.hl.indexOf(saved.mark);if(a>0)ci.pen=a;if(b>0)ci.hl=b}dye();
const sz={smooth:{v:[1.4,2.2,3.6],i:1},ink:{v:[2,3.2,5],i:1},hl:{v:[14,24,34],i:1},shape:{v:[1.6,2.6,4.5],i:1},erase:{v:[7,13,28],i:1}},SPAN={smooth:[.5,8,.1],ink:[.8,10,.1],hl:[6,50,1],shape:[.5,10,.1],erase:[3,60,1]};
for(const k in sz){const q=saved.sz?.[k];if(q?.v?.length===3&&q.v.every(Number.isFinite))sz[k]={v:q.v.slice(),i:clamp(q.i|0,0,2)};else if(saved.set?.[k]?.size)sz[k].v[1]=saved.set[k].size;if(set[k])set[k].size=sz[k].v[sz[k].i]}
const O={hold:saved.hold!==false,scrib:true,straight:true,back:false,tap2:true,em:'whole',ef:'all',lf:'all',kind:'auto',fill:false,...(saved.O||{})};
let penSeen=!!saved.pen1,fingerSet=typeof saved.fing==='boolean'?saved.fing:null,fingerDraw=fingerSet??!penSeen,paper='lined'; // with no pen around a finger writes; once a pen was seen, fingers only move the page, unless chosen otherwise
const fingers=()=>document.documentElement.classList.toggle('ikf',fingerDraw);fingers();
for(const t of['pointerdown','pointermove'])addEventListener(t,e=>{if(e.pointerType==='pen'&&!penSeen){penSeen=true;if(fingerSet===null){fingerDraw=false;fingers();const c=root.getElementById('finger');if(c)c.checked=false}save()}},true);

/* ---------- canvases: one normal, one low delay, and a hidden copy of everything that is finished ---------- */
const mk=low=>{const c=document.createElement('canvas');stage.append(c);const x=c.getContext('2d',{alpha:false,desynchronized:low});return{c,x,granted:!!x.getContextAttributes?.().desynchronized}};
const NORMAL=mk(false), LOW=mk(true), base=document.createElement('canvas'), bx=base.getContext('2d',{alpha:false});
// A see-through layer on top for the highlighter, snapped shapes and the eraser ring. Nothing is ever copied for it.
// Safari copies a whole canvas each time it is drawn onto another one, so there the pen tip uses this layer too.
const SPLIT=/apple/i.test(navigator.vendor||''), TIP=(()=>{const c=document.createElement('canvas');if(SPLIT)c.className='on';stage.append(c);return{c,x:c.getContext('2d')}})();
const layer=(on,mul)=>{TIP.c.classList.toggle('on',on||SPLIT);TIP.c.classList.toggle('mul',!!mul)};
// With the highlighter in hand the handwriting lies on a layer of its own above it, so the colour slides in behind the ink while you draw.
const OVER=(()=>{const c=document.createElement('canvas');stage.append(c);return{c,x:c.getContext('2d'),on:false}})();
const wipe=q=>{TIP.x.setTransform(1,0,0,1,0,0);TIP.x.clearRect(Math.floor(q[0]),Math.floor(q[1]),Math.ceil(q[2]-q[0])+2,Math.ceil(q[3]-q[1])+2)};
let scr=NORMAL, dpr=1, W=0, H=0, rect={left:0,top:0};
const view={z:1,x:0,y:0};
const PAGE={w:1000,h:1600};
const route=()=>set[pen].route==='trail'&&!trail?'normal':set[pen].route;
let trail=null; navigator.ink?.requestPresenter?.({presentationArea:NORMAL.c}).then(p=>{trail=p;ui()}).catch(()=>{});

/* ---------- strokes: g is a flat list x,y,width,... already smoothed ---------- */
let strokes=[], ops=[], back=[], lastId=0;
const T26=Date.UTC(2026,11,1),newId=()=>lastId=Math.max(lastId+1,Math.round((Date.now()-T26)/10)*8+(Math.random()*8|0)); // the order of the strokes; two devices hardly ever make the same one
const capsule=(x,g,i,both)=>{
  const ax=g[i-3],ay=g[i-2],ar=g[i-1]/2,bxx=g[i],by=g[i+1],br=g[i+2]/2,dx=bxx-ax,dy=by-ay,l=Math.hypot(dx,dy);
  if(both){x.moveTo(ax+ar,ay);x.arc(ax,ay,ar,0,6.2832)}
  if(l>1e-4){const nx=-dy/l,ny=dx/l;x.moveTo(ax-nx*ar,ay-ny*ar);x.lineTo(bxx-nx*br,by-ny*br);x.lineTo(bxx+nx*br,by+ny*br);x.lineTo(ax+nx*ar,ay+ny*ar);x.closePath()}
  x.moveTo(bxx+br,by);x.arc(bxx,by,br,0,6.2832);
};
const chain=(x,g,from,to)=>{for(let i=Math.max(3,from);i<to;i+=3)capsule(x,g,i,i===Math.max(3,from))};
// a flat marker tip: an upright nib pulled along the line, so the ends are square
const sweep=(x,g,from,to)=>{for(let i=Math.max(3,from);i<to;i+=3){let a=i-3,b=i;if(g[b]<g[a]){a=i;b=i-3}const H=g[i+2]/2,T=Math.min(3,H*.24),ax=g[a],ay=g[a+1],cx=g[b],cy=g[b+1];x.moveTo(ax-T,ay-H);
  if(cy<ay){x.lineTo(cx-T,cy-H);x.lineTo(cx+T,cy-H);x.lineTo(cx+T,cy+H);x.lineTo(ax+T,ay+H);x.lineTo(ax-T,ay+H)}else{x.lineTo(ax+T,ay-H);x.lineTo(cx+T,cy-H);x.lineTo(cx+T,cy+H);x.lineTo(cx-T,cy+H);x.lineTo(ax-T,ay+H)}x.closePath()}};
const dashes=(g,d,link)=>{const p=new Path2D();let W=0;for(let i=2;i<g.length;i+=3)W=Math.max(W,g[i]);const on=d===1?Math.max(5,W*2.4):.02,off=d===1?Math.max(6,W*2.5):Math.max(4,W*2);let cur=[g[0],g[1],g[2]],ink=true,left=on;
  const out=()=>{if(cur.length===3)cur=[...cur,...cur];link(p,cur,3,cur.length)};
  for(let i=3;i<g.length;i+=3){const ax=g[i-3],ay=g[i-2],aw=g[i-1],l=Math.hypot(g[i]-ax,g[i+1]-ay);let u=0;while(l-u>left){u+=left;const k=u/l,q=[mix(ax,g[i],k),mix(ay,g[i+1],k),mix(aw,g[i+2],k)];if(ink){cur.push(...q);out()}else cur=q;ink=!ink;left=ink?on:off}left-=l-u;if(ink)cur.push(g[i],g[i+1],g[i+2])}
  if(ink)out();return p};
const inside=(x,g,c)=>{const p=new Path2D();p.moveTo(g[0],g[1]);for(let i=3;i<g.length;i+=3)p.lineTo(g[i],g[i+1]);x.save();world(x);x.globalAlpha=.2;x.fillStyle=c;x.fill(p);x.restore()};
const paint=(x,path,c,h)=>{world(x);if(h)x.globalCompositeOperation='multiply';x.fillStyle=c;x.fill(path);x.globalCompositeOperation='source-over'};
const shape=s=>{ // the finished stroke as one clean shape, with joints only where it turns
  if(s.p)return s.p;const g=s.g,n=g.length;if(s.d)return s.p=dashes(g,s.d,s.k?sweep:chain);if(s.k){const q=new Path2D();sweep(q,n===3?[...g,...g]:g,3,Math.max(6,n));return s.p=q}const p=new Path2D();let la=null;
  p.moveTo(g[0]+g[2]/2,g[1]);p.arc(g[0],g[1],g[2]/2,0,6.2832);
  for(let i=3;i<n;i+=3){const ax=g[i-3],ay=g[i-2],ar=g[i-1]/2,x=g[i],y=g[i+1],r=g[i+2]/2,dx=x-ax,dy=y-ay,l=Math.hypot(dx,dy);if(l<1e-4)continue;
    const nx=-dy/l,ny=dx/l,a=Math.atan2(dy,dx);
    if(la===null||Math.abs(Math.atan2(Math.sin(a-la),Math.cos(a-la)))>Math.min(.05,.12/(r||1))){p.moveTo(ax+ar,ay);p.arc(ax,ay,ar,0,6.2832)}
    la=a;const ex=dx/l*.35,ey=dy/l*.35,X=ax-ex,Y=ay-ey,U=x+ex,V=y+ey; // pieces overlap a hair, so no seam shows
    p.moveTo(X-nx*ar,Y-ny*ar);p.lineTo(U-nx*r,V-ny*r);p.lineTo(U+nx*r,V+ny*r);p.lineTo(X+nx*ar,Y+ny*ar);p.closePath()}
  p.moveTo(g[n-3]+g[n-1]/2,g[n-2]);p.arc(g[n-3],g[n-2],g[n-1]/2,0,6.2832);return s.p=p};
const box=s=>{if(s.b)return s.b;let a=1e9,b=1e9,c=-1e9,d=-1e9,m=0;for(let i=0;i<s.g.length;i+=3){const x=s.g[i],y=s.g[i+1];if(x<a)a=x;if(x>c)c=x;if(y<b)b=y;if(y>d)d=y;if(s.g[i+2]>m)m=s.g[i+2]}return s.b=[a-m,b-m,c+m,d+m]};

/* ---------- paper ---------- */
let own=null,ph=0;
const rules=(x,y0,y1,step,grid)=>{x.strokeStyle='#c7d8e6';x.lineWidth=1;x.beginPath();for(let y=y0;y<=y1;y+=step){x.moveTo(grid?20:40,y);x.lineTo(PAGE.w-(grid?20:40),y)}if(grid)for(let u=20;u<=PAGE.w-20;u+=step){x.moveTo(u,y0);x.lineTo(u,y1)}x.stroke()};
const F=(w,s)=>`${w} ${s}px "Plus Jakarta Sans",system-ui,sans-serif`;
function drawPaper(x){
  x.fillStyle='#fff';x.fillRect(0,0,PAGE.w,PAGE.h);
  if(own)x.drawImage(own,0,0,1000,ph);else if(ph){x.fillStyle='#eef3f2';x.fillRect(0,0,1000,ph)}
  if(ph){if(PAGE.h-ph>60)rules(x,ph+64,PAGE.h-30,44)}
  else if(paper==='lined')rules(x,80,PAGE.h-40,44);else if(paper==='grid')rules(x,40,PAGE.h-40,32,true)}
const world=x=>x.setTransform(view.z*dpr,0,0,view.z*dpr,view.x*dpr,view.y*dpr);
function put2(l,t,r,b){for(const h of[1,0])for(const s of strokes){if(!!s.h!==!!h)continue;const q=box(s);if(q[2]<l||q[0]>r||q[3]<t||q[1]>b)continue;const x=h||!OVER.on?bx:OVER.x;if(s.f)inside(x,s.g,s.c);paint(x,shape(s),s.c,s.h)}}
function render(){const over=pen==='hl';if(over!==OVER.on){OVER.on=over;OVER.c.classList.toggle('on',over)} // everything finished, then to the screen
  bx.setTransform(1,0,0,1,0,0);bx.fillStyle=getComputedStyle(stage).backgroundColor;bx.fillRect(0,0,base.width,base.height);
  world(bx);drawPaper(bx);const l=-view.x/view.z,t=-view.y/view.z,r=l+W/view.z,b=t+H/view.z;
  if(OVER.on){OVER.x.setTransform(1,0,0,1,0,0);OVER.x.clearRect(0,0,base.width,base.height)}
  put2(l,t,r,b);
  show([0,0,base.width,base.height]);place();
}
function show(q){const x=clamp(Math.floor(q[0]),0,base.width),y=clamp(Math.floor(q[1]),0,base.height),w=clamp(Math.ceil(q[2]),0,base.width)-x,h=clamp(Math.ceil(q[3]),0,base.height)-y;
  if(w<=0||h<=0)return;scr.x.setTransform(1,0,0,1,0,0);scr.x.drawImage(base,x,y,w,h,x,y,w,h)}
function fitView(){const w=(W-(W>700?32:12))/PAGE.w;view.z=clamp(ph&&ph<1000?Math.min(w,(H-16)/ph):Math.min(w,1.3),.25,2.2);view.x=(W-PAGE.w*view.z)/2;view.y=8}
function lay(){let m=0;for(const s of strokes){const b=box(s)[3];if(b>m)m=b}PAGE.h=Math.max(ph?ph+(ph>1000?260:620):PAGE.w*1.414,Math.ceil((m+420)/200)*200)} // a page never runs out: it grows under your writing
function limit(){const w=PAGE.w*view.z,h=PAGE.h*view.z,m=80;view.x=w<W?(W-w)/2:clamp(view.x,W-w-m,m);view.y=h<H?clamp(view.y,0,H-h):clamp(view.y,H*.4-h,m)}
function size(){const r=stage.getBoundingClientRect();rect=r;if(!r.width||!r.height)return;const first=!W,ow=W;W=r.width;H=r.height;dpr=Math.min(3,devicePixelRatio||1);
  for(const c of[NORMAL.c,LOW.c,base,TIP.c,OVER.c]){c.width=Math.round(W*dpr);c.height=Math.round(H*dpr)}
  if(first||Math.abs(ow-W)>1){const top=first?0:-view.y/view.z;fitView();if(!first)view.y=-top*view.z}limit();pick();render()}
function pick(){const want=route()==='low'?LOW:NORMAL;if(want!==scr||!want.c.classList.contains('on')){scr=want;NORMAL.c.classList.toggle('on',want===NORMAL);LOW.c.classList.toggle('on',want===LOW);show([0,0,base.width,base.height])}}

/* ---------- Smoothing. Own code after the idea of Google's open source Ink Stroke Modeler (Apache 2.0):
   average out slow wobble, then let a small weight on a spring follow the pen. ---------- */
class Follow{
  constructor(p,s){const f=mix(.4,1.75,s/100);this.k=11/32400*f*f;this.c=72/f;this.to=.04*f;this.U=1/63; // 63 screen units to a centimetre
    this.q=[{x:p.x,y:p.y,t:p.t,d:0,l:0}];this.s={x:p.x,y:p.y,vx:0,vy:0};this.a={x:p.x,y:p.y,t:p.t,p:p.p};this.raw=p}
  step(s,x,y,dt){const k=1/this.k;s.vx+=dt*((x-s.x)*k-this.c*s.vx);s.vy+=dt*((y-s.y)*k-this.c*s.vy);s.x+=dt*s.vx;s.y+=dt*s.vy}
  calm(p){const q=this.q,z=q[q.length-1];q.push({x:p.x,y:p.y,t:p.t,d:p.t-z.t,l:Math.hypot(p.x-z.x,p.y-z.y)});while(q.length>1&&q[0].t<p.t-this.to)q.shift();
    let X=0,Y=0,D=0,L=0;for(const e of q){X+=e.x*e.d;Y+=e.y*e.d;D+=e.d;L+=e.l}if(!D)return p;const k=clamp((L/D*this.U-1.31)/.13,0,1);return{x:mix(X/D,p.x,k),y:mix(Y/D,p.y,k)}}
  move(p,out){const a=this.a,c=this.calm(p),dt=p.t-a.t,n=clamp(Math.ceil(dt*180),1,40);
    for(let i=1;i<=n;i++){const k=i/n;if(dt>0)this.step(this.s,mix(a.x,c.x,k),mix(a.y,c.y,k),Math.min(dt/n,1/120));out(this.s.x,this.s.y,mix(a.p,p.p,k),Math.hypot(this.s.vx,this.s.vy))}
    this.a={x:c.x,y:c.y,t:p.t,p:p.p};this.raw=p}
  finish(x,y,out){let s={...this.s},dt=1/180;for(let i=0;i<24;i++){const o={...s};this.step(s,x,y,dt);const dx=s.x-o.x,dy=s.y-o.y,l2=dx*dx+dy*dy;if(l2<.004)break;
      const k=((x-o.x)*dx+(y-o.y)*dy)/l2;if(k<1){dt/=2;s=o;continue}out(s.x,s.y,this.a.p,Math.hypot(s.vx,s.vy));if(Math.hypot(s.x-x,s.y-y)<.15)break}
    out(x,y,this.a.p,0)}
}

/* ---------- one live stroke ---------- */
let S=null;
function widthFor(o,p,v,w){ // v: page units a second
  if(pen!=='ink')return o.size;const P=o.press/100,t=o.size*(1-P+P*(.22+1.4*Math.pow(clamp(p,0,1),.8)))*(1-.38*P*clamp(v*view.z/1600,0,1));return w===undefined?t*.5:w+(t-w)*.28}
function begin(p){const o=set[pen];const h=pen==='hl',make=pen==='shape'&&O.kind!=='auto'?O.kind:null,dash=o.dash|0;S={id:newId(),pen,h,make,dash,flat:h&&o.flat,line:h&&O.straight,fill:!!make&&O.fill&&/rect|circle|triangle/.test(make),full:h||!!make||dash>0,shape:null,rest:{x:p.x,y:p.y,t:performance.now(),n:false},born:performance.now(),c:pen==='hl'?mark:ink,o:{...o},pts:[p],g:[],done:0,q:[],w:widthFor(o,p.p,0),n:1,t0:p.t,lag:0,ln:0,hist:[p],tailBox:null,f:o.smooth>0||pen!=='raw'?new Follow(p,o.smooth):null};
  S.g.push(p.x,p.y,S.w);S.q.push({x:p.x,y:p.y,w:S.w});S.drawn=0}
// new smoothed point -> round curve through the middles (Raw: straight lines)
function put(g,q,x,y,w,raw){const a=q[q.length-1];if(Math.hypot(x-a.x,y-a.y)<.05)return;q.push({x,y,w});
  if(raw){g.push(x,y,w);return}
  const n=q.length,b=q[n-1],m={x:(a.x+b.x)/2,y:(a.y+b.y)/2,w:(a.w+b.w)/2},gx=g[g.length-3],gy=g[g.length-2],gw=g[g.length-1];
  if(n===2){g.push(m.x,m.y,m.w)}else{const L=Math.hypot(a.x-gx,a.y-gy)+Math.hypot(m.x-a.x,m.y-a.y),k=clamp(Math.ceil(L*view.z/2.2),1,24);
    for(let i=1;i<=k;i++){const t=i/k,u=1-t;g.push(u*u*gx+2*u*t*a.x+t*t*m.x,u*u*gy+2*u*t*a.y+t*t*m.y,mix(gw,m.w,t))}}
  if(q.length>3)q.shift()}
function feed(p){const z=S.pts[S.pts.length-1];
  if(Math.hypot(p.x-S.rest.x,p.y-S.rest.y)*view.z>5)S.rest={x:p.x,y:p.y,t:performance.now(),n:false};
  if(S.make){const a=S.pts[0];if(S.shape||Math.hypot(p.x-a.x,p.y-a.y)*view.z>4)S.shape={kind:S.make,g:build(S.make,a,p,S.o.size)};S.pts.push(p);return}
  if(S.shape){S.shape.drag(p);S.pts.push(p);return}
if(p.t<z.t||(p.t===z.t&&p.x===z.x&&p.y===z.y))return;S.pts.push(p);S.n++;S.hist.push(p);while(S.hist.length>2&&S.hist[0].t<p.t-.03)S.hist.shift();
  if(S.f)S.f.move(p,(x,y,pr,v)=>{S.w=widthFor(S.o,pr,v,S.w);put(S.g,S.q,x,y,S.w)});else put(S.g,S.q,p.x,p.y,S.w,S.pen==='raw')}
function ahead(){ // where the pen will be in a few milliseconds: recent speed, less when slow or turning
  const h=S.hist,b=h[h.length-1],a=h[0],ms=S.o.guess/1000;if(!ms||S.still||h.length<3||b.t-a.t<.006)return b;
  const m=h[h.length>>1],v1x=(m.x-a.x)/((m.t-a.t)||1e-3),v1y=(m.y-a.y)/((m.t-a.t)||1e-3),v2x=(b.x-m.x)/((b.t-m.t)||1e-3),v2y=(b.y-m.y)/((b.t-m.t)||1e-3),s1=Math.hypot(v1x,v1y),s2=Math.hypot(v2x,v2y);
  if(!s1||!s2)return b;const turn=clamp((v1x*v2x+v1y*v2y)/(s1*s2),0,1),slow=clamp((s2*view.z-40)/260,0,1),brake=clamp(s2/s1,0,1),k=ms*turn*turn*slow*brake;return{x:b.x+v2x*k,y:b.y+v2y*k}}
const grow=(q,g,i0,i1)=>{const k=view.z*dpr;for(let i=Math.max(0,i0);i<i1;i+=3){const r=g[i+2]/2*k+3,x=(g[i]*view.z+view.x)*dpr,y=(g[i+1]*view.z+view.y)*dpr;if(x-r<q[0])q[0]=x-r;if(y-r<q[1])q[1]=y-r;if(x+r>q[2])q[2]=x+r;if(y+r>q[3])q[3]=y+r}return q};
const EMPTY=()=>[1e9,1e9,-1e9,-1e9], join=(a,b)=>[Math.min(a[0],b[0]),Math.min(a[1],b[1]),Math.max(a[2],b[2]),Math.max(a[3],b[3])];
function tipOf(a){const g=S.g,n=g.length,t=[g[n-3],g[n-2],g[n-1]],tq=S.q.slice();S.f.finish(a.x,a.y,(x,y)=>put(t,tq,x,y,S.w));const e=tq[tq.length-1];t.push(e.x,e.y,S.w);return t}
function flat(b=S.pts[S.pts.length-1]){ // straight even when it is short: a small line counts as level when it drifts less than half its own thickness
  const a=S.pts[0],w=S.o.size;let x=b.x,y=b.y;const dx=Math.abs(x-a.x),dy=Math.abs(y-a.y);if(dx>=dy&&dy<Math.max(dx*.14,S.h?w*.5:0))y=a.y;else if(dy>dx&&dx<Math.max(dy*.1,S.h?w*.3:0))x=a.x;return[a.x,a.y,w,x,y,w]}
function build(kind,a,b,w){const P=[],put=(x,y)=>P.push(x,y,w);let x=b.x,y=b.y;const level=()=>{const dx=Math.abs(x-a.x),dy=Math.abs(y-a.y);if(dy<dx*.06)y=a.y;else if(dx<dy*.06)x=a.x};
  if(kind==='line'){level();put(a.x,a.y);put(x,y)}
  else if(kind==='arrow'||kind==='both'){level();const t=Math.atan2(y-a.y,x-a.x),l=Math.hypot(x-a.x,y-a.y),h=Math.min(l*.4,8+w*3.2),head=(X,Y,t)=>{put(X-h*Math.cos(t+.5),Y-h*Math.sin(t+.5));put(X,Y);put(X-h*Math.cos(t-.5),Y-h*Math.sin(t-.5));put(X,Y)};if(kind==='both')head(a.x,a.y,t+Math.PI);put(a.x,a.y);put(x,y);head(x,y,t)}
  else{let W=x-a.x,H=y-a.y;const m=(Math.abs(W)+Math.abs(H))/2;if(Math.abs(Math.abs(W)-Math.abs(H))<m*.1){W=Math.sign(W||1)*m;H=Math.sign(H||1)*m}x=a.x+W;y=a.y+H;
    if(kind==='rect'){put(a.x,a.y);put(x,a.y);put(x,y);put(a.x,y);put(a.x,a.y)}else if(kind==='triangle'){put(a.x+W/2,a.y);put(x,y);put(a.x,y);put(a.x+W/2,a.y)}
    else for(let i=0;i<=96;i++){const t=i/96*6.283185;put(a.x+W/2+W/2*Math.cos(t),a.y+H/2+H/2*Math.sin(t))}}
  return P}
function flushAll(){
  layer(true,S.h);
  if(S.shape||S.line||S.dash){const g=S.shape?S.shape.g:S.line?flat():[...S.g,...tipOf(S.pts[S.pts.length-1]).slice(3)],path=shape({g,d:S.dash,k:S.flat}),full=grow(EMPTY(),g,0,g.length),last=S.last,x=TIP.x;
    if(last&&!S.shape&&!S.dash&&last[4]===g[4]&&g[4]===g[1]){const e=grow(grow(EMPTY(),last,3,6),g,3,6);x.save();x.setTransform(1,0,0,1,0,0);x.beginPath();x.rect(Math.floor(e[0]),Math.floor(e[1]),Math.ceil(e[2]-e[0])+2,Math.ceil(e[3]-e[1])+2);x.clip();wipe(e);paint(x,path,S.c,false);x.restore()} // a level line only grew: touch its end, not all of it
    else{if(S.tailBox)wipe(S.tailBox);if(S.fill)inside(x,g,S.c);paint(x,path,S.c,false)}S.last=S.line?g:null;S.tailBox=full}
  else{const g=S.g,n=g.length,b=S.pts[S.pts.length-1],t=tipOf(b),x=TIP.x,link=S.flat?sweep:chain;S.tailBox??=EMPTY();world(x);x.fillStyle=S.c;x.beginPath();
    if(n>3&&n>S.drawn){link(x,g,S.drawn||3,n);grow(S.tailBox,g,(S.drawn||3)-3,n);S.drawn=n}link(x,t,3,t.length);grow(S.tailBox,t,0,t.length);x.fill()}
  S.dirty=false}
function lift(){ // take the unfinished stroke off the paper again
  const q=S.tailBox?join(S.tailBox,grow(EMPTY(),S.g,0,S.g.length)):grow(EMPTY(),S.g,0,S.g.length);if((SPLIT||S.full)&&S.tailBox)wipe(S.tailBox);S.tailBox=null;redraw(q)}
function snap(){let k=shapeOf(S.pts,view.z,S.pen==='ink'?S.o.size*.85:S.o.size);S.rest.n=true;
  if(S.h&&(!k||k.kind==='line'||k.kind==='curve')){const p=S.pts,a=p[0],z=p[p.length-1],l=Math.hypot(z.x-a.x,z.y-a.y);let L=0;for(let i=1;i<p.length;i++)L+=Math.hypot(p[i].x-p[i-1].x,p[i].y-p[i-1].y);if(l*view.z>6&&L<l*(k&&k.kind==='curve'?1.08:1.6))k={kind:'line',g:flat(),drag(q){k.g=flat(q)}}}
  if(!k)return false;const was=S.full;S.shape=k;if(was)flushAll();else{const q=S.tailBox;S.tailBox=null;S.full=true;flushAll();const mine=S.tailBox;S.tailBox=null;if(SPLIT&&q){wipe(q);flushAll()}redraw(q?join(q,grow(EMPTY(),S.g,0,S.g.length)):grow(EMPTY(),S.g,0,S.g.length));S.tailBox=mine}return true}
function flush(ev){if(S.full)return flushAll(); // finished part to the hidden copy, then copy the changed corner to the screen and draw the tip on top
  const g=S.g,n=g.length,q=S.tailBox||[1e9,1e9,-1e9,-1e9];
  if(n>S.drawn||!S.drawn){for(const x of SPLIT?[bx,scr.x]:[bx]){world(x);x.fillStyle=S.c;x.beginPath();if(n===3){x.arc(g[0],g[1],g[2]/2,0,6.2832)}else chain(x,g,S.drawn||3,n);x.fill()}grow(q,g,(S.drawn||3)-3,n);S.drawn=n}
  const a=ahead(),t=[g[n-3],g[n-2],g[n-1]];
  if(S.f)t.push(...tipOf(a).slice(3));
  else{const b=S.pts[S.pts.length-1];if(S.pen!=='raw')t.push(b.x,b.y,S.w);if(a!==b)t.push(a.x,a.y,S.w)}
  const tb=grow([1e9,1e9,-1e9,-1e9],t,0,t.length);if(tb[0]<q[0])q[0]=tb[0];if(tb[1]<q[1])q[1]=tb[1];if(tb[2]>q[2])q[2]=tb[2];if(tb[3]>q[3])q[3]=tb[3];
  const top=SPLIT?TIP.x:scr.x;if(SPLIT){if(S.tailBox)wipe(S.tailBox)}else show(q);if(t.length>3){world(top);top.fillStyle=S.c;top.beginPath();chain(top,t,3,t.length);top.fill()}
  S.tailBox=tb;S.dirty=false;
  if(ev){S.lag+=performance.now()-ev.timeStamp;S.ln++;if(route()==='trail'&&trail&&ev.type==='pointermove')try{trail.updateInkTrailStartPoint(ev,{color:S.c,diameter:Math.max(1,S.w*view.z)})}catch{}}
}
function end(){const s=S,tb=s.tailBox;let g=s.g;s.still=true;if(s.make&&!s.shape){if(tb)wipe(tb);layer(false);S=null;return}
  if(O.scrib&&!s.shape&&(s.pen==='smooth'||s.pen==='ink')){const hit=scribbled(s.pts);if(hit){if(!s.full||tb)lift();layer(false);S=null;const gone=new Set(hit);strokes=strokes.filter(v=>!gone.has(v));ops.push({a:[],r:hit});back=[];redraw(px(hit.map(box).reduce(join)));later();return}}
  const made=s.shape||(s.pen==='shape'&&!s.make?shapeOf(s.pts,view.z,s.o.size):null);
  const rough=made||s.line?grow(EMPTY(),g,0,g.length):null;
  if(made)g=made.g;else if(s.line)g=flat();
  else if(s.f){const b=s.pts[s.pts.length-1],quick=Math.hypot(s.f.s.vx,s.f.s.vy)*view.z>260,all=[];s.f.finish(b.x,b.y,(x,y,p,v)=>all.push([x,y]));
    all.forEach(([x,y],i)=>put(g,s.q,x,y,s.pen==='ink'&&quick?s.w*mix(1,.3,(i+1)/all.length):s.w));const e=s.q[s.q.length-1];g.push(e.x,e.y,e.w)}
  else if(s.pen!=='raw'){const e=s.q[s.q.length-1];g.push(e.x,e.y,e.w)}
  const d=s.pts[s.pts.length-1].t-s.t0,st={id:s.id,c:s.c,...(s.h?{h:1}:{}),...(s.dash?{d:s.dash}:{}),...(s.flat?{k:1}:{}),...(s.fill?{f:1}:{}),g:g.map(v=>Math.round(v*100)/100)};S=null;
  strokes.push(st);ops.push({a:[st],r:[]});back=[];if(box(st)[3]>PAGE.h-180){lay();setTimeout(()=>!S&&render())}
  const q=box(st),k=view.z*dpr,r=[(q[0]*view.z+view.x)*dpr-4,(q[1]*view.z+view.y)*dpr-4,(q[2]*view.z+view.x)*dpr+4,(q[3]*view.z+view.y)*dpr+4];
  if(tb){r[0]=Math.min(r[0],tb[0]);r[1]=Math.min(r[1],tb[1]);r[2]=Math.max(r[2],tb[2]);r[3]=Math.max(r[3],tb[3])}
  if(rough){r[0]=Math.min(r[0],rough[0]);r[1]=Math.min(r[1],rough[1]);r[2]=Math.max(r[2],rough[2]);r[3]=Math.max(r[3],rough[3])}
  redraw(r);if((SPLIT||s.full)&&tb){wipe(tb);layer(false)}if(d>.12){stat.rate=Math.round(s.n/d);stat.lag=s.ln?s.lag/s.ln:0;stat.pen=s.pen;stat.via=route()}
  later()}
function redraw(r){bx.save();bx.setTransform(1,0,0,1,0,0);const x=Math.floor(r[0]),y=Math.floor(r[1]),w=Math.ceil(r[2])-x,h=Math.ceil(r[3])-y;bx.beginPath();bx.rect(x,y,w,h);bx.clip();
  bx.fillStyle=getComputedStyle(stage).backgroundColor;bx.fillRect(x,y,w,h);world(bx);drawPaper(bx);
  const a=(x/dpr-view.x)/view.z,b=(y/dpr-view.y)/view.z,c=a+w/dpr/view.z,d=b+h/dpr/view.z;
  if(OVER.on){const o=OVER.x;o.save();o.setTransform(1,0,0,1,0,0);o.beginPath();o.rect(x,y,w,h);o.clip();o.clearRect(x,y,w,h)}
  put2(a,b,c,d);if(OVER.on)OVER.x.restore();bx.restore();show([x,y,x+w,y+h])}

/* ---------- shapes: looks at the whole stroke and returns a clean one, or null ---------- */
const far=(p,a,b)=>{const dx=b.x-a.x,dy=b.y-a.y,l=dx*dx+dy*dy,t=l?clamp(((p.x-a.x)*dx+(p.y-a.y)*dy)/l,0,1):0;return Math.hypot(a.x+dx*t-p.x,a.y+dy*t-p.y)};
const thin=(p,e)=>{if(p.length<3)return p.slice();let m=0,k=0;for(let i=1;i<p.length-1;i++){const d=far(p[i],p[0],p[p.length-1]);if(d>m){m=d;k=i}}return m<e?[p[0],p[p.length-1]]:thin(p.slice(0,k+1),e).slice(0,-1).concat(thin(p.slice(k),e))};
const spread=(p,n)=>{const l=[0];for(let i=1;i<p.length;i++)l.push(l[i-1]+Math.hypot(p[i].x-p[i-1].x,p[i].y-p[i-1].y));const L=l[l.length-1],o=[];for(let i=0,j=1;i<n;i++){const t=L*i/n;while(j<p.length-1&&l[j]<t)j++;const k=(t-l[j-1])/((l[j]-l[j-1])||1);o.push({x:mix(p[j-1].x,p[j].x,k),y:mix(p[j-1].y,p[j].y,k)})}return o};
/* a curve: the fewest bends that still follow the hand (a cubic B-spline by least squares, both ends kept). Handwriting needs too many bends, so it is left alone */
const even=(p,n)=>[...spread(p,n),p[p.length-1]];
function bspline(p,k){const n=p.length,U=[0,0,0,0];for(let i=1;i<k-3;i++)U.push(i/(k-3));U.push(1,1,1,1);
  const basis=t=>{let s=3;while(s<k-1&&t>=U[s+1])s++;const N=[1],L=[],R=[];for(let j=1;j<4;j++){L[j]=t-U[s+1-j];R[j]=U[s+j]-t;let v=0;for(let r=0;r<j;r++){const q=N[r]/(R[r+1]+L[j-r]);N[r]=v+R[r+1]*q;v=L[j-r]*q}N[j]=v}return[s-3,N]};
  const at=(c,t)=>{const[s,N]=basis(t);let x=0,y=0;for(let j=0;j<4;j++){x+=N[j]*c[s+j].x;y+=N[j]*c[s+j].y}return{x,y}};
  let t=p.map((_,i)=>i/(n-1)),c,worst;const m=k-2;
  for(let turn=0;turn<5;turn++){const A=[...Array(m)].map(()=>new Float64Array(m+2));
    p.forEach((q,i)=>{const[s,N]=basis(t[i]);let x=q.x,y=q.y;for(let j=0;j<4;j++){if(s+j===0){x-=N[j]*p[0].x;y-=N[j]*p[0].y}if(s+j===k-1){x-=N[j]*p[n-1].x;y-=N[j]*p[n-1].y}}
      for(let a=0;a<4;a++){const I=s+a-1;if(I<0||I>=m)continue;for(let b=0;b<4;b++){const J=s+b-1;if(J>=0&&J<m)A[I][J]+=N[a]*N[b]}A[I][m]+=N[a]*x;A[I][m+1]+=N[a]*y}});
    for(let i=0;i<m;i++){A[i][i]+=1e-9;for(let r=i+1;r<m;r++){const f=A[r][i]/A[i][i];for(let j=i;j<m+2;j++)A[r][j]-=f*A[i][j]}}
    c=[p[0]];for(let i=m-1;i>=0;i--){let x=A[i][m],y=A[i][m+1];for(let j=i+1;j<m;j++){x-=A[i][j]*c[j+1].x;y-=A[i][j]*c[j+1].y}c[i+1]={x:x/A[i][i],y:y/A[i][i]}}c[k-1]=p[n-1];
    worst=0;const d=.5/n;t=t.map((v,i)=>{let b=v,e=1e9;for(let j=-3;j<=3;j++){const u=clamp(v+j*d,0,1),o=at(c,u),l=Math.hypot(o.x-p[i].x,o.y-p[i].y);if(l<e){e=l;b=u}}worst=Math.max(worst,e);return i===0?0:i===n-1?1:b})}
  return{worst,pts:even([...Array(161)].map((_,i)=>at(c,i/160)),72)}}
function curved(p,D,L,z,line){ // null, or the clean line (with its arrow head, if one was drawn at the end)
  if(D*z<40||L>6*D)return null;const n=clamp(Math.round(L*z/2.5),16,180),R=even(p,n),st=L/n,h=Math.max(2,Math.round(clamp(.025*L,6/z,14/z)/st));
  let Q=R;for(let k=0;k<2;k++)Q=Q.map((q,i)=>i&&i<n?{x:(Q[i-1].x+2*q.x+Q[i+1].x)/4,y:(Q[i-1].y+2*q.y+Q[i+1].y)/4}:q);
  const turn=Q.map((q,i)=>{if(i<h||i>n-h)return 0;const a=Q[i-h],b=Q[i+h],ux=q.x-a.x,uy=q.y-a.y,vx=b.x-q.x,vy=b.y-q.y;return Math.abs(Math.atan2(ux*vy-uy*vx,ux*vx+uy*vy))}),corner=[];
  for(let i=h;i<=n-h;i++)if(turn[i]>1.05){let top=true;for(let j=Math.max(0,i-h);j<=Math.min(n,i+h);j++)if(turn[j]>turn[i]||turn[j]===turn[i]&&j<i)top=false;if(top)corner.push(i)}
  const tol=Math.max(3/z,.032*D),fit=(q,most)=>{const A=q[0],Z=q[q.length-1],l=Math.hypot(Z.x-A.x,Z.y-A.y);if(q.length<8||Math.max(...q.map(v=>far(v,A,Z)))<Math.max(.05*l,1.5/z))return{k:2,pts:[A,Z]};for(let k=4;k<=most;k++){const r=bspline(q,k);if(r.worst<tol)return{k,pts:r.pts}}return null};
  for(const c of corner){const T=R[c],ls=c*st,rest=R.slice(c+1),m=Math.max(...rest.map(q=>Math.hypot(q.x-T.x,q.y-T.y)));if((n-c)*st>1.1*ls||m>.45*ls||m*z<5)continue;
    const b=R[Math.max(0,c-Math.max(2,Math.round(.7*m/st)))],l=Math.hypot(T.x-b.x,T.y-b.y)||1,ux=(T.x-b.x)/l,uy=(T.y-b.y)/l,side=rest.map(q=>(q.y-T.y)*ux-(q.x-T.x)*uy),fore=rest.map(q=>(q.x-T.x)*ux+(q.y-T.y)*uy);
    const lo=Math.min(...side),hi=Math.max(...side);if(lo>-.09*m||hi<.09*m||hi-lo<.5*m||Math.max(...fore)>.4*m||Math.min(...fore)>-.3*m)continue;
    const f=fit(R.slice(0,c+1),11);if(!f)continue;if(f.k===2)Object.assign(T,f.pts[1]=line(R[0],T));const H=clamp(m,Math.max(9/z,.09*ls),.34*ls),g=f.pts;let i=g.length-1;while(i>0&&Math.hypot(g[i].x-T.x,g[i].y-T.y)<H*.8)i--;const a=Math.atan2(T.y-g[i].y,T.x-g[i].x),wing=d=>({x:T.x-H*Math.cos(a+d),y:T.y-H*Math.sin(a+d)});
    return{kind:'curved arrow',pts:[...g,wing(.5),T,wing(-.5)]}}
  if(corner.length>3)return null;const cut=[0,...corner,n],out=[];let sum=0;
  for(let i=1;i<cut.length;i++){const f=fit(R.slice(cut[i-1],cut[i]+1),corner.length?6:9);if(!f)return null;sum+=f.k;out.push(...(i>1?f.pts.slice(1):f.pts))}
  return sum>12?null:{kind:corner.length?'corners':'curve',pts:out}}
function shapeOf(raw,z,w){
  const p=[raw[0]];for(const q of raw){const a=p[p.length-1];if(Math.hypot(q.x-a.x,q.y-a.y)*z>2.5)p.push(q)}
  if(p.length<4)return null;
  let x0=1e9,y0=1e9,x1=-1e9,y1=-1e9,L=0;p.forEach((q,i)=>{x0=Math.min(x0,q.x);x1=Math.max(x1,q.x);y0=Math.min(y0,q.y);y1=Math.max(y1,q.y);if(i)L+=Math.hypot(q.x-p[i-1].x,q.y-p[i-1].y)});
  const D=Math.hypot(x1-x0,y1-y0),A=p[0],Z=p[p.length-1],gap=Math.hypot(Z.x-A.x,Z.y-A.y);if(D*z<12)return null;
  const list=(c,loop)=>{const g=[];for(const q of loop?[...c,c[0]]:c)g.push(q.x,q.y,w);return g};
  const sized=(kind,c,loop,o)=>{let from=null;const k={kind,g:list(c,loop),drag(q){from??={x:q.x,y:q.y,go:false};if(!from.go&&Math.hypot(q.x-from.x,q.y-from.y)*z<7)return;if(!from.go){from={x:q.x,y:q.y,go:true};from.d=Math.max(8/z,Math.hypot(q.x-o.x,q.y-o.y))}
    const f=clamp(Math.hypot(q.x-o.x,q.y-o.y)/from.d,.15,8);k.g=list(c.map(v=>({x:o.x+(v.x-o.x)*f,y:o.y+(v.y-o.y)*f})),loop)}};return k};
  const line=(a,b)=>{const dx=b.x-a.x,dy=b.y-a.y,t=Math.tan(5*Math.PI/180);return Math.abs(dy)<Math.abs(dx)*t?{x:b.x,y:a.y}:Math.abs(dx)<Math.abs(dy)*t?{x:a.x,y:b.y}:b};
  const bent=o=>{if(!o)return null;const P=raw[raw.length-1],c=o.pts,d0=Math.hypot(P.x-A.x,P.y-A.y);if(d0<.25*D)return sized(o.kind,c,false,{x:(x0+x1)/2,y:(y0+y1)/2}); // pulling its end afterwards swings and stretches it round its start
    let from=null;const k={kind:o.kind,g:list(c),drag(q){from??={x:q.x,y:q.y,go:false};if(!from.go&&Math.hypot(q.x-from.x,q.y-from.y)*z<7)return;if(!from.go)from={x:q.x,y:q.y,go:true,a:Math.atan2(q.y-A.y,q.x-A.x),d:Math.max(8/z,Math.hypot(q.x-A.x,q.y-A.y))};
      const f=clamp(Math.hypot(q.x-A.x,q.y-A.y)/from.d,.15,8),t=Math.atan2(q.y-A.y,q.x-A.x)-from.a,C=f*Math.cos(t),N=f*Math.sin(t);k.g=list(c.map(v=>({x:A.x+(v.x-A.x)*C-(v.y-A.y)*N,y:A.y+(v.x-A.x)*N+(v.y-A.y)*C})))}};return k};
  /* open: a line, an arrow or a curve */
  if(gap>.3*D||L<1.85*D){
    const bend=Math.max(...p.map(q=>far(q,A,Z)));
    if(gap>.9*D&&L<1.3*gap&&bend<Math.max(.07*gap,2.5/z)){const k={kind:'line',g:list([A,line(A,Z)]),drag(q){if(k.go||Math.hypot(q.x-Z.x,q.y-Z.y)*z>7){k.go=true;k.g=list([A,line(A,q)])}}};return k}
    const v=thin(p,.055*D);if(v.length>=4&&v.length<=6){const T=v[1],s=Math.hypot(T.x-A.x,T.y-A.y),ux=(T.x-A.x)/s,uy=(T.y-A.y)/s,r=v.slice(2).map(q=>({x:q.x-T.x,y:q.y-T.y})),near=r.every(q=>Math.hypot(q.x,q.y)<.55*s),side=r.map(q=>q.y*ux-q.x*uy),back=r.map(q=>q.x*ux+q.y*uy);
      if(near&&Math.min(...side)<-.05*s&&Math.max(...side)>.05*s&&Math.min(...back)<-.03*s&&Math.max(...back)<.12*s){const t=line(A,T),a=Math.atan2(t.y-A.y,t.x-A.x),h=clamp(.5*(Math.max(...side)-Math.min(...side))*1.5,.12*s,.34*s),wing=d=>({x:t.x-h*Math.cos(a+d),y:t.y-h*Math.sin(a+d)});return sized('arrow',[A,t,wing(.5),t,wing(-.5)],false,A)}}
    return bent(curved(p,D,L,z,line))}
  {const o=curved(p,D,L,z,line);if(o&&o.kind==='curved arrow')return bent(o)}
  /* closed: cut the overlap at the end, then ellipse or corners, whichever fits better */
  let cutAt=p.length-1,best=1e9;for(let i=Math.floor(p.length*.7);i<p.length;i++){const d=Math.hypot(p[i].x-A.x,p[i].y-A.y);if(d<best){best=d;cutAt=i}}
  const q=spread([...p.slice(0,cutAt+1),A],96);let cx=0,cy=0;for(const v of q){cx+=v.x/96;cy+=v.y/96}
  let a=0,b=0,c=0;for(const v of q){const dx=v.x-cx,dy=v.y-cy;a+=dx*dx;b+=dy*dy;c+=dx*dy}
  let th=.5*Math.atan2(2*c,a-b);const axes=t=>{const C=Math.cos(t),N=Math.sin(t);let u0=1e9,u1=-1e9,v0=1e9,v1=-1e9;for(const v of q){const u=(v.x-cx)*C+(v.y-cy)*N,k=-(v.x-cx)*N+(v.y-cy)*C;u0=Math.min(u0,u);u1=Math.max(u1,u);v0=Math.min(v0,k);v1=Math.max(v1,k)}const mu=(u0+u1)/2,mv=(v0+v1)/2;return{t,a:(u1-u0)/2,b:(v1-v0)/2,x:cx+mu*C-mv*N,y:cy+mu*N+mv*C}};
  let e=axes(th);const quarter=Math.PI/2,nearest=Math.round(th/quarter)*quarter;if(Math.abs(th-nearest)<.24||e.a/e.b<1.25&&e.b/e.a<1.25)e=axes(nearest);
  const off=q.reduce((s,v)=>{const dx=v.x-e.x,dy=v.y-e.y,C=Math.cos(e.t),N=Math.sin(e.t);return s+Math.abs(Math.hypot((dx*C+dy*N)/e.a,(-dx*N+dy*C)/e.b)-1)},0)/96*Math.min(e.a,e.b)/D;
  let m=0,f=0;q.forEach((v,i)=>{const d=Math.hypot(v.x-cx,v.y-cy);if(d>m){m=d;f=i}});const turned=[...q.slice(f),...q.slice(0,f)];let o=thin(turned.concat(turned[0]),.065*D).slice(0,-1);
  for(let again=true;again&&o.length>3;){again=false;for(let i=0;i<o.length;i++){const P=o[(i+o.length-1)%o.length],Q=o[i],R=o[(i+1)%o.length],k=Math.abs(Math.atan2((Q.x-P.x)*(R.y-Q.y)-(Q.y-P.y)*(R.x-Q.x),(Q.x-P.x)*(R.x-Q.x)+(Q.y-P.y)*(R.y-Q.y)));
      if(k<.4){o.splice(i,1);again=true;break}if(Math.hypot(R.x-Q.x,R.y-Q.y)<.13*D){o.splice(i,1,{x:(Q.x+R.x)/2,y:(Q.y+R.y)/2});o.splice((i+1)%o.length>i?i+1:0,1);again=true;break}}}
  const n=o.length,miss=n<3?1:q.reduce((s,v)=>s+Math.min(...o.map((k,i)=>far(v,k,o[(i+1)%n]))),0)/96/D;
  const corner=n>=3&&n<=6&&miss<.045&&miss<off*(n>4?.75:1);
  if(!corner){if(off>.055)return bent(curved(gap<.1*D?[...p,A]:p,D,L,z,line));let{a:ra,b:rb}=e;if(ra/rb<1.16&&rb/ra<1.16)ra=rb=(ra+rb)/2;const r=[];for(let i=0;i<96;i++){const t=i/96*2*Math.PI,u=ra*Math.cos(t),v=rb*Math.sin(t);r.push({x:e.x+u*Math.cos(e.t)-v*Math.sin(e.t),y:e.y+u*Math.sin(e.t)+v*Math.cos(e.t)})}return sized(ra===rb?'circle':'ellipse',r,true,e)}
  const mid={x:o.reduce((s,v)=>s+v.x/n,0),y:o.reduce((s,v)=>s+v.y/n,0)},edge=o.map((v,i)=>{const k=o[(i+1)%n];return{l:Math.hypot(k.x-v.x,k.y-v.y),t:Math.atan2(k.y-v.y,k.x-v.x)}});
  if(n===4){const sq=edge.every((k,i)=>Math.abs(Math.abs(Math.sin(edge[(i+1)%4].t-k.t))-1)<.03);
    if(sq){let C=0,N=0;for(const k of edge){C+=k.l*Math.cos(4*k.t);N+=k.l*Math.sin(4*k.t)}let t=Math.atan2(N,C)/4;if(Math.abs(t)<.16)t=0;const cs=Math.cos(t),sn=Math.sin(t);let u=0,v=0;for(const k of o){u+=Math.abs((k.x-mid.x)*cs+(k.y-mid.y)*sn)/4;v+=Math.abs(-(k.x-mid.x)*sn+(k.y-mid.y)*cs)/4}
      const same=u/v<1.1&&v/u<1.1;if(same)u=v=(u+v)/2;return sized(same?'square':'rectangle',[[-u,-v],[u,-v],[u,v],[-u,v]].map(([i,j])=>({x:mid.x+i*cs-j*sn,y:mid.y+i*sn+j*cs})),true,mid)}
    return sized('quad',o,true,mid)}
  if(n===3){const r=o.map(v=>({...v}));edge.forEach((k,i)=>{if(Math.abs(Math.sin(k.t))<.13){const j=(i+1)%3,y=(r[i].y+r[j].y)/2;r[i].y=r[j].y=y}});return sized('triangle',r,true,mid)}
  const l=edge.map(k=>k.l);if(Math.max(...l)/Math.min(...l)<1.8){const R=o.reduce((s,v)=>s+Math.hypot(v.x-mid.x,v.y-mid.y)/n,0);let C=0,N=0;o.forEach(v=>{const t=Math.atan2(v.y-mid.y,v.x-mid.x)*n;C+=Math.cos(t);N+=Math.sin(t)});let t=Math.atan2(N,C)/n;const up=-Math.PI/2,st=2*Math.PI/n,d=((t-up)%st+st*1.5)%st-st/2;if(Math.abs(d)<.13)t-=d;return sized(n===6?'hexagon':'pentagon',o.map((_,i)=>({x:mid.x+R*Math.cos(t+i*st),y:mid.y+R*Math.sin(t+i*st)})),true,mid)}
  return sized('polygon',o,true,mid)}

/* ---------- cutting strokes: what is left of one when a part of it is taken out. null = not touched ---------- */
const MINE={all:()=>true,pen:s=>!s.h,hl:s=>!!s.h}, px=q=>[(q[0]*view.z+view.x)*dpr-4,(q[1]*view.z+view.y)*dpr-4,(q[2]*view.z+view.x)*dpr+4,(q[3]*view.z+view.y)*dpr+4];
function cut(s,q,hit){const g=s.g,n=g.length,b=box(s);if(b[2]<q[0]||b[0]>q[2]||b[3]<q[1]||b[1]>q[3])return null;let was=hit(g[0],g[1]),any=was,cur=was?[]:[g[0],g[1],g[2]];const out=[];
  for(let i=3;i<n;i+=3){const ax=g[i-3],ay=g[i-2],aw=g[i-1],x=g[i],y=g[i+1],w=g[i+2];
    if(was||!(Math.max(ax,x)<q[0]||Math.min(ax,x)>q[2]||Math.max(ay,y)<q[1]||Math.min(ay,y)>q[3])){const k=Math.max(1,Math.ceil(Math.hypot(x-ax,y-ay)*2));
      for(let j=1;j<=k;j++){const now=hit(mix(ax,x,j/k),mix(ay,y,j/k));if(now===was)continue;any=true;const t=(j-.5)/k,p=[mix(ax,x,t),mix(ay,y,t),mix(aw,w,t)];if(now){cur.push(...p);out.push(cur);cur=[]}else cur=p;was=now}}
    if(!was)cur.push(x,y,w)}
  if(!any)return null;if(cur.length)out.push(cur);
  return out.filter(p=>{let l=0;for(let i=3;i<p.length;i+=3)l+=Math.hypot(p[i]-p[i-3],p[i+1]-p[i-2]);return l>.8}).map(p=>({id:s.id,c:s.c,h:s.h,d:s.d,k:s.k,g:p.map(v=>Math.round(v*100)/100)}))}
const inLoop=l=>(x,y)=>{let c=false;for(let i=0,j=l.length-1;i<l.length;j=i++){const a=l[i],b=l[j];if(a.y>y!==b.y>y&&x<(b.x-a.x)*(y-a.y)/(b.y-a.y)+a.x)c=!c}return c};
const around=l=>l.reduce((q,p)=>[Math.min(q[0],p.x),Math.min(q[1],p.y),Math.max(q[2],p.x),Math.max(q[3],p.y)],EMPTY());
const share=(s,hit)=>{const g=s.g;if(g.length===3)return hit(g[0],g[1])?1:0;let a=0,b=0;for(let i=3;i<g.length;i+=3){const l=Math.hypot(g[i]-g[i-3],g[i+1]-g[i-2])+1e-6,k=Math.min(60,Math.ceil(l/4));for(let j=0;j<k;j++){b+=l/k;if(hit(mix(g[i-3],g[i],(j+.5)/k),mix(g[i-2],g[i+1],(j+.5)/k)))a+=l/k}}return a/b};

/* ---------- eraser: only the part it touches, whole strokes, or an area you circle ---------- */
let E=null,ringAt=null;
const rubber=()=>sz.erase.v[sz.erase.i];
function ring(p){if(ringAt){wipe(ringAt);ringAt=null}if(!p){if(!S&&!E&&!M)layer(false);return}
  layer(true);const X=(p.x*view.z+view.x)*dpr,Y=(p.y*view.z+view.y)*dpr,R=(O.em==='loop'?4:rubber())*dpr,x=TIP.x;ringAt=[X-R-4,Y-R-4,X+R+4,Y+R+4];x.setTransform(1,0,0,1,0,0);x.beginPath();x.arc(X,Y,R,0,6.2832);x.fillStyle='#ffffff66';x.fill();x.lineWidth=2*dpr;x.strokeStyle='#0f766e';x.stroke()}
function rope(l){ // the line you draw around things
  const q=px(around(l)),x=TIP.x;wipe(l.box?join(l.box,q):q);layer(true);world(x);x.beginPath();l.forEach((p,i)=>i?x.lineTo(p.x,p.y):x.moveTo(p.x,p.y));x.closePath();x.fillStyle='#0f9b8e1c';x.fill();x.beginPath();l.forEach((p,i)=>i?x.lineTo(p.x,p.y):x.moveTo(p.x,p.y));x.lineWidth=2/view.z;x.setLineDash([7/view.z,6/view.z]);x.lineCap='round';x.strokeStyle='#0f9b8e';x.stroke();x.setLineDash([]);l.box=q}
function take(s,left){if(E.a.has(s))E.a.delete(s);else E.r.push(s);for(const p of left)E.a.add(p);return left}
function rub(...ps){
  if(E.loop){E.loop.push(...ps);rope(E.loop);return}
  const r=rubber()/view.z,ok=MINE[O.ef];let hit=null;
  for(const p of ps){const a=E.p,dx=p.x-a.x,dy=p.y-a.y,l=dx*dx+dy*dy;E.p=p;let next=null;
    for(let i=0;i<strokes.length;i++){const s=strokes[i];let left=null,q;
      if(ok(s)){const b=box(s),w=s.m??=s.g.reduce((m,v,j)=>j%3===2&&v>m?v:m,0),R=r+w/2;q=[Math.min(a.x,p.x)-R,Math.min(a.y,p.y)-R,Math.max(a.x,p.x)+R,Math.max(a.y,p.y)+R];
        if(!(b[2]<q[0]||b[0]>q[2]||b[3]<q[1]||b[1]>q[3]))left=cut(s,q,(x,y)=>{const t=l?clamp(((x-a.x)*dx+(y-a.y)*dy)/l,0,1):0;return(a.x+dx*t-x)**2+(a.y+dy*t-y)**2<R*R});
        if(left){if(O.em==='whole'){left=[];q=b}else if(s.f||s.d)q=b;else q=[q[0]-w,q[1]-w,q[2]+w,q[3]+w];hit=hit?join(hit,q):q.slice();next??=strokes.slice(0,i);next.push(...take(s,left));continue}}
      next?.push(s)}
    if(next)strokes=next}
  if(hit)redraw(px(hit));ring(E.p)}
function rubEnd(){const e=E;
  if(e.loop){const l=e.loop,hit=inLoop(l),q=around(l),ok=MINE[O.ef];if(l.box)wipe(l.box);if(l.length>4){let b=null;strokes=strokes.flatMap(s=>{if(!ok(s))return[s];const left=cut(s,q,hit)??(s.g.length===3&&hit(s.g[0],s.g[1])?[]:null);if(!left)return[s];b=b?join(b,box(s)):box(s).slice();return take(s,share(s,hit)>.75?[]:left)});if(b)redraw(px(b))}}
  E=null;if(e.r.length){ops.push({a:[...e.a],r:e.r});back=[]}ring(null);layer(false);if(O.back&&tool==='erase'){tool='pen';lamp()}later()}

/* scribble over something to erase it: five or more sweeps back and forth that lie on top of older writing */
function scribbled(p){if(p.length<14)return null;const q=around(p),W=q[2]-q[0],H=q[3]-q[1],D=Math.hypot(W,H);if(D*view.z<14)return null;let L=0;for(let i=1;i<p.length;i++)L+=Math.hypot(p[i].x-p[i-1].x,p[i].y-p[i-1].y);if(L<D*2.6)return null;
  let best=0;for(let k=0;k<6;k++){const c=Math.cos(k*Math.PI/6),n=Math.sin(k*Math.PI/6),v=p.map(a=>a.x*c+a.y*n),lo=Math.min(...v),hi=Math.max(...v),need=(hi-lo)*.45;if(hi-lo<D*.2)continue;let turns=0,dir=0,a=v[0],b=v[0];for(const t of v){if(t>a)a=t;if(t<b)b=t;if(dir>=0&&a-t>need){if(dir)turns++;dir=-1;b=t}else if(dir<=0&&t-b>need){if(dir)turns++;dir=1;a=t}}
    if(hi-lo>D*.6||D/(turns+1)<(hi-lo)*.42)best=Math.max(best,turns)}
  if(best<4)return null;
  const s=p.slice().sort((a,b)=>a.x-b.x||a.y-b.y),x=(o,a,b)=>(a.x-o.x)*(b.y-o.y)-(a.y-o.y)*(b.x-o.x),half=l=>{const h=[];for(const a of l){while(h.length>1&&x(h[h.length-2],h[h.length-1],a)<=0)h.pop();h.push(a)}h.pop();return h},hull=[...half(s),...half(s.slice().reverse())],hit=inLoop(hull);
  const out=strokes.filter(s=>{if(s.h)return false;const b=box(s);return!(b[2]<q[0]||b[0]>q[2]||b[3]<q[1]||b[1]>q[3])&&share(s,hit)>.6});return out.length?out:null}

/* ---------- lasso: circle or tap, then move, resize, recolour, copy, delete ---------- */
let M=null,sel=null;
const fix=(s,o)=>{const{p,b,m,...r}=s;return{...r,...o}};
function place(){const e=$('sel');if(!sel||M?.go){if(!sel)e.hidden=true;return}const q=sel.map(box).reduce(join),l=q[0]*view.z+view.x-6,t=q[1]*view.z+view.y-6,w=(q[2]-q[0])*view.z+12,h=(q[3]-q[1])*view.z+12;e.hidden=false;e.style.cssText=`left:${l}px;top:${t}px;width:${w}px;height:${h}px`;
  const a=$('acts'),A=a.offsetWidth||240;a.style.left=clamp(w/2-A/2,8-l,W-A-8-l)+'px';a.style.top=(t>64?-60:t+h+66<H?h+16:clamp(8-t,0,h))+'px'}
function choose(l){sel=l&&l.length?l:null;place()}
function unpick(){if(sel)choose(null)}
function hitSel(p){if(!sel||tool!=='lasso')return null;const q=sel.map(box).reduce(join),k=1/view.z;if(Math.hypot(p.x-q[2]-6*k,p.y-q[3]-6*k)<24*k)return'scale';return p.x>q[0]-10*k&&p.x<q[2]+10*k&&p.y>q[1]-10*k&&p.y<q[3]+10*k?'move':null}
function lassoDown(p){const k=hitSel(p);if(k){M={k,a:p,q:sel.map(box).reduce(join),go:false};return}choose(null);M={k:'loop',l:[p]}}
function lassoMove(ps){const p=ps[ps.length-1];if(M.k==='loop'){M.l.push(...ps);rope(M.l);return}
  if(!M.go){if(Math.hypot(p.x-M.a.x,p.y-M.a.y)*view.z<4)return;M.go=true;const on=new Set(sel),all=strokes;strokes=strokes.filter(s=>!on.has(s));render();strokes=all;const top=TIP.x,only=sel.every(s=>s.h);layer(true,only);
    for(const h of[1,0])for(const s of sel){if(!!s.h!==!!h)continue;if(s.f)inside(top,s.g,s.c);if(h&&!only)top.globalAlpha=.65;paint(top,shape(s),s.c,false);top.globalAlpha=1}}
  const q=M.q;M.p=p;let css;if(M.k==='move')css=`translate(${(p.x-M.a.x)*view.z}px,${(p.y-M.a.y)*view.z}px)`;else{const d=Math.hypot(q[2]-q[0],q[3]-q[1])||1;M.f=clamp(Math.hypot(p.x-q[0],p.y-q[1])/Math.hypot(M.a.x-q[0],M.a.y-q[1]),Math.min(1,16/view.z/d),8);css=`scale(${M.f})`;}
  const o=`${q[0]*view.z+view.x}px ${q[1]*view.z+view.y}px`;TIP.c.style.transformOrigin=o;TIP.c.style.transform=css;const e=$('sel');e.style.transformOrigin='6px 6px';e.style.transform=css;$('acts').style.visibility='hidden'}
function lassoUp(e){const m=M;M=null;
  if(m.k==='loop'){if(m.l.box)wipe(m.l.box);layer(false);const ok=MINE[O.lf],q=around(m.l);
    if(Math.hypot(q[2]-q[0],q[3]-q[1])*view.z<10){const p=m.l[0],r=14/view.z;let hit=null;for(const h of[1,0])for(const s of strokes)if(!!s.h===!!h&&ok(s)){const R=r+s.g[2]/2;if(cut(s,[p.x-R,p.y-R,p.x+R,p.y+R],(x,y)=>(x-p.x)**2+(y-p.y)**2<R*R))hit=s}choose(hit?[hit]:null)}
    else{const hit=inLoop(m.l);choose(strokes.filter(s=>ok(s)&&share(s,hit)>.6))}return}
  if(!m.go)return;TIP.c.style.transform='';$('sel').style.transform='';$('acts').style.visibility='';wipe([0,0,base.width,base.height]);layer(false);
  if(e.type==='pointercancel'){render();return}
  const q=m.q,f=m.f||1,dx=m.k==='move'?m.p.x-m.a.x:0,dy=m.k==='move'?m.p.y-m.a.y:0,r=v=>Math.round(v*100)/100;swap(s=>fix(s,{g:s.g.map((v,i)=>i%3===0?r(q[0]+(v-q[0])*f+dx):i%3===1?r(q[1]+(v-q[1])*f+dy):r(v*f))}))}
function swap(f){const old=new Map(sel.map(s=>[s,f(s)]));strokes=strokes.map(s=>old.get(s)||s);ops.push({a:[...old.values()],r:[...old.keys()]});back=[];sel=[...old.values()];render();later()}

/* ---------- pen, fingers, palm ---------- */
const stat={rate:0,lag:0,pMin:1,pMax:0,tilt:0,cancel:0,hz:0,type:'',side:'',palm:0};
const touches=new Map();let owner=null,lastPen=-1e9,grip=null,raf=0;
const pt=e=>({x:(e.clientX-rect.left-view.x)/view.z,y:(e.clientY-rect.top-view.y)/view.z,t:e.timeStamp/1000,p:e.pointerType==='pen'?(e.pressure||.01):.5});
const all=e=>{const l=e.getCoalescedEvents?.();return l&&l.length?l:[e]};
const draws=e=>e.pointerType!=='touch'||fingerDraw;
function down(e){e.preventDefault();rect=stage.getBoundingClientRect();
  if(e.pointerType==='touch'&&(performance.now()-lastPen<500||S||E||M||(e.width>70&&e.height>70))){stat.palm++;return}
  hush();if(e.pointerType==='touch'){if(!touches.size)G={n:0,t:performance.now(),mv:false};if(performance.now()-G.t>160)G.mv=true;G.n=touches.size+1;G.o={x0:e.clientX,y0:e.clientY}}
  const held1=e.pointerType==='touch'&&!touches.size&&owner===null&&hitSel(pt(e));
  if(held1){owner=e.pointerId;try{stage.setPointerCapture(e.pointerId)}catch{}lassoDown(pt(e),e);if(!raf)raf=requestAnimationFrame(tick);return}
  if(!draws(e)||(fingerDraw&&e.pointerType==='touch'&&touches.size)){if(S&&owner!==null&&fingerDraw)drop();touches.set(e.pointerId,{x:e.clientX,y:e.clientY,x0:e.clientX,y0:e.clientY});grip=null;try{stage.setPointerCapture(e.pointerId)}catch{}return}
  if(e.pointerType==='pen'&&owner!==null&&stat.type==='touch'){if(E)rubEnd();drop()} // the hand came down before its pen
  if(owner!==null||(e.pointerType==='mouse'&&e.button!==0))return;
  if(e.pointerType==='pen'&&e.pressure===0&&e.button===0&&performance.now()-B.hover<400){lastPen=performance.now();press();return}
  if(e.pointerType==='pen'){lastPen=performance.now();touches.clear();grip=null}
  else if(e.pointerType==='touch')touches.set(e.pointerId,{x:e.clientX,y:e.clientY,x0:e.clientX,y0:e.clientY});
  owner=e.pointerId;stat.type=e.pointerType;try{stage.setPointerCapture(e.pointerId)}catch{}
  if(E?.air)rubEnd();const now=performance.now(),held=e.pointerType==='pen'&&(B.held||now-B.rel<250),side=held||e.button===5||e.button===2||(e.buttons&34)>0;if(side){stat.side='held while erasing';B.used=true;B.held=true;lamp()}
  start(pt(e),side,e);
  if(!raf)raf=requestAnimationFrame(tick)}
function drop(){ // a second finger came: it was a pinch, not a line
  if(S){if((SPLIT||S.full)&&S.tailBox)wipe(S.tailBox);layer(false);S=null;render()}if(M){M=null;wipe([0,0,base.width,base.height]);layer(false)}owner=null}
/* The S Pen's side button. Chrome on Samsung never says 'side button'. What it does send:
   pressed in the air = a press with pressure 0; pressed while writing = a move with button 0; sometimes only a contextmenu. */
const B={hover:-1e9,held:false,t:0,rel:-1e9,used:false};
let air=!!saved.air;
const lamp=()=>{const t=B.held?'erase':tool;for(const b of $('pens').children)b.setAttribute('aria-pressed',b.dataset.t?b.dataset.t===t:t==='pen'&&b.dataset.p===pen)};
const start=(p,side,e)=>{if(side||tool==='erase'){unpick();wake(p)}else if(tool==='lasso')lassoDown(p,e);else{unpick();begin(p);flush(null)}};
const wake=p=>{E={p,a:new Set(),r:[],b:ringAt,loop:O.em==='loop'?[p]:null};rub(p)};
function press(){B.held=true;B.t=performance.now();B.used=false;if(!stat.side)stat.side='held in the air';lamp()}
function release(){B.held=false;B.rel=B.used?-1e9:performance.now();if(E?.air){rubEnd()}if(tool!=='erase')ring(null);lamp()}
function button(e){ // true when this pen event was about the button
  const now=performance.now(),mv=e.type==='pointermove';
  if(owner===null){
    if(!e.pressure){B.hover=now;if(mv&&!E&&(tool==='erase'||B.held))ring(pt(e));if((e.buttons&35)&&!B.held)press();else if(!e.buttons&&B.held&&mv)release();
      if(air&&B.held&&mv){if(!E){B.used=true;stat.side='held, erasing in the air';wake(pt(e));E.air=true}else if(E.air)rub(pt(e))}return true}
    if(B.held){owner=e.pointerId;try{stage.setPointerCapture(e.pointerId)}catch{}
      if(now-B.t<50){B.held=false;lamp();start(pt(e),false,e)}else{B.used=true;stat.side='held while erasing';wake(pt(e))}
      if(!raf)raf=requestAnimationFrame(tick);return true}
    return false}
  if(e.pointerId!==owner)return false;
  if(S&&mv&&(e.button===0||e.button===2||e.button===5)&&now-S.born>40){stat.side='pressed while writing';end();B.used=true;wake(pt(e));return true}
  if(E&&B.held&&B.used&&!e.pressure){owner=null;rubEnd();return true}
  return false}
function menu(e){if(e.pointerType&&e.pointerType!=='pen')return;const now=performance.now();
  if(S&&stat.type==='pen'&&now-S.born<300){stat.side='held while erasing';const l=S.pts;if(!S.full||S.tailBox)lift();S=null;B.used=true;wake(l[0]);rub(...l);return}
}
let lastUp=-1e9;
const log=[];let lk='';function note(e){const pen=e.pointerType==='pen'||e.type==='contextmenu'||[...(e.changedTouches||[])].some(t=>t.touchType==='stylus');if(!pen)return;
  const k=[e.type,e.button??'-',e.buttons??'-',e.pressure===undefined?'-':e.pressure>0?'touch':'air'].join(' ');if(/move|raw/.test(e.type)&&k===lk)return;lk=k;log.push(Math.round(performance.now())+' '+k);if(log.length>70)log.shift()}
for(const t of['pointerdown','pointermove','pointerrawupdate','pointerup','pointercancel','contextmenu','touchstart','touchend','touchcancel','mousedown','auxclick','lostpointercapture'])stage.addEventListener(t,note,{capture:true,passive:true});
let sayT=0;function say(t,ms=6000){const b=$('say');b.textContent=t;b.hidden=false;clearTimeout(sayT);sayT=setTimeout(()=>b.hidden=true,ms)}

function move(e){
  if(e.pointerType==='pen'){lastPen=performance.now();if(button(e))return}
  if(e.pointerId===owner){
    if(E){if(e.type==='pointermove')rub(...all(e).map(pt));return}
    if(M){if(e.type==='pointermove')lassoMove(all(e).map(pt),e);return}
    if(!S)return;const low=route()==='low';if(e.type==='pointerrawupdate'&&!low)return;
    for(const c of all(e)){feed(pt(c));if(c.pointerType==='pen'){if(c.pressure<stat.pMin&&c.pressure>0)stat.pMin=c.pressure;if(c.pressure>stat.pMax)stat.pMax=c.pressure}}
    S.seen=performance.now();S.still=false;S.ev=e;S.dirty=true;if(low&&!S.full){flush(e);S.ev=null}
    return}
  if(e.type==='pointermove'&&touches.has(e.pointerId)){const o=touches.get(e.pointerId);if(G&&Math.hypot(e.clientX-o.x0,e.clientY-o.y0)>12)G.mv=true;if(!o.go&&touches.size===1&&Math.hypot(e.clientX-o.x,e.clientY-o.y)<9)return;if(!o.go)grip=null;touches.set(e.pointerId,{...o,x:e.clientX,y:e.clientY,go:true});ring(null);pan()}
}
function pan(){const l=[...touches.values()].slice(0,2),c={x:l.reduce((a,p)=>a+p.x,0)/l.length-rect.left,y:l.reduce((a,p)=>a+p.y,0)/l.length-rect.top,d:l[1]?Math.hypot(l[0].x-l[1].x,l[0].y-l[1].y):0,n:l.length};
  if(!grip||grip.n!==c.n){grip=c;return}
  const z=c.d&&grip.d?clamp(view.z*c.d/grip.d,.3,6):view.z,k=z/view.z;view.x=c.x-(grip.x-view.x)*k;view.y=c.y-(grip.y-view.y)*k;view.z=z;grip=c;limit();moved=true;if(!raf)raf=requestAnimationFrame(tick)}
let moved=false,G=null;
function up(e){
  if(e.pointerType==='pen'){lastPen=performance.now();if(owner===null&&B.held){release();return}if(e.pointerId===owner){lastUp=lastPen;if(B.held){B.held=false;B.rel=-1e9;lamp()}}}
  touches.delete(e.pointerId);grip=null;
  if(G&&e.pointerType==='touch'&&!touches.size){const g=G,now=performance.now();G=null;if(g.n===1&&!fingerDraw&&g.o&&e.type==='pointerup'&&PAGE.w*view.z<=W+40){const dx=e.clientX-g.o.x0,dy=e.clientY-g.o.y0;if(Math.abs(dx)>70&&Math.abs(dx)>2*Math.abs(dy)&&BOOK.length>1)turn(dx<0?1:-1)}if(O.tap2&&e.type==='pointerup'&&!g.mv&&now-g.t<320&&now-lastPen>1200&&!S&&!E&&!M)g.n===2?undo():g.n===3&&redo()}
  if(e.pointerId!==owner)return;if(e.type==='pointercancel')stat.cancel++;owner=null;
  if(M)lassoUp(e);else if(E)rubEnd();else if(S){if(e.type==='pointerup')feed({...pt(e),p:S.pts[S.pts.length-1].p});end()}}
function tick(){raf=0;if(moved){moved=false;render()}
  if(S&&O.hold&&!S.shape&&!S.line&&!S.make&&!S.rest.n&&performance.now()-S.rest.t>430&&S.pts.length>5)snap();
  if(S){if(S.dirty){const ev=S.ev;S.ev=null;flush(ev)}else if(!S.still&&S.o.guess&&performance.now()-S.seen>28){S.still=true;flush(null)}}
  if(S||E||M||touches.size)raf=requestAnimationFrame(tick)}
stage.addEventListener('pointerdown',down);stage.addEventListener('pointermove',move);if('onpointerrawupdate' in window)stage.addEventListener('pointerrawupdate',move);
stage.addEventListener('pointerup',up);stage.addEventListener('pointercancel',up);
stage.addEventListener('contextmenu',menu);stage.addEventListener('pointerleave',()=>!E&&ring(null));
for(const t of['touchstart','touchmove','touchend','contextmenu','selectstart','dragstart'])stage.addEventListener(t,e=>e.preventDefault(),{passive:false});
stage.addEventListener('wheel',e=>{e.preventDefault();rect=stage.getBoundingClientRect();if(e.ctrlKey){const z=clamp(view.z*Math.exp(-e.deltaY/200),.3,6),k=z/view.z,x=e.clientX-rect.left,y=e.clientY-rect.top;view.x=x-(x-view.x)*k;view.y=y-(y-view.y)*k;view.z=z}else{view.x-=e.deltaX;view.y-=e.deltaY}limit();moved=true;if(!raf)raf=requestAnimationFrame(tick)},{passive:false});

/* ---------- undo, saving ---------- */
const byId=(a,b)=>a.id-b.id;
function step(from,to,f){const o=from.pop();if(!o)return;to.push(o);const gone=new Set(f?o.a:o.r),add=f?o.r:o.a;unpick();strokes=strokes.filter(s=>!gone.has(s)).concat(add).sort(byId);render();later();ui()}
const undo=()=>!S&&!E&&!M&&step(ops,back,true), redo=()=>!S&&!E&&!M&&step(back,ops,false);
let timer=0,due=0;function later(){const n=performance.now();if(!due)due=n+1000+Math.min(2000,strokes.length/3);clearTimeout(timer);timer=setTimeout(()=>{if(S||E||M){timer=setTimeout(()=>{timer=0;if(due)later()},140);return}timer=due=0;ui();save()},clamp(due-n,0,350))} // after a pause, and every second or two in writing that never pauses

function save(){try{localStorage.setItem(KEY,JSON.stringify({set,pen,cols,ci,sz,O,air,fing:fingerSet??undefined,pen1:penSeen||undefined}))}catch{}if(PG){PG.strokes=strokes;if(PG.late){PG.late=0;lay();render();ui()}PG.changed&&PG.changed()}}


/* ---------- tools on top, colours and thickness on the left; tap a chosen one again for its menu ---------- */
const svg=(p,v='0 0 24 24')=>`<svg viewBox="${v}" aria-hidden="true">${p}</svg>`;
$('pens').innerHTML=Object.entries(PENS).map(([k,p])=>`<button data-p="${k}">${svg(p.svg,'0 0 46 22')}${p.n}</button>`).join('')+
  `<button data-t="erase" id="eraser">${svg('<path d="M14 19h20M14 13.500 24 4a2 2 0 0 1 2.800 0l4 4a2 2 0 0 1 0 2.800L22.500 19h-4L14 15a1.100 1.100 0 0 1 0-1.500ZM20 8l7 7"/>','0 0 46 22')}Eraser</button><button data-t="lasso" id="lasso">${svg('<path d="M23 3c8 0 14 3 14 7.500S31 18 23 18 9 15 9 10.500 15 3 23 3Z" stroke-dasharray="4 4"/>','0 0 46 22')}Lasso</button>`;
const KINDS={auto:['Tidy what I draw','<path d="M4 20 14 10M17 3v4M15 5h4M20 10v3M18.500 11.500h3M9 4v3M7.500 5.500h3"/>'],line:['Line','<path d="M4 20 20 4"/>'],arrow:['Arrow','<path d="M4 20 20 4M11 4h9v9"/>'],both:['Double arrow','<path d="M5 19 19 5M12 5h7v7M5 12v7h7"/>'],rect:['Rectangle','<rect x="4" y="5" width="16" height="14"/>'],circle:['Circle','<circle cx="12" cy="12" r="8.500"/>'],triangle:['Triangle','<path d="M12 4 21 20H3Z"/>']};
const MODES={whole:['Whole strokes','<path d="M3 14c4-9 7-9 8-3s5 5 10-3M6 20 18 4" />'],part:['Only what I touch','<path d="M3 15h5M16 15h5"/><circle cx="12" cy="15" r="3" stroke-dasharray="2 2.500"/>'],loop:['Circle an area','<path d="M12 4c5 0 9 3 9 7s-4 8-9 8-9-3-9-7 4-8 9-8Z" stroke-dasharray="3 3.500"/><path d="m9.500 9.500 5 5M14.500 9.500l-5 5"/>']};
const WHO={all:['Everything','<path d="M4 8c4-5 6-3 8 0s5 3 8-1"/><path d="M4 17h16" stroke-width="6" opacity=".55"/>'],pen:['Pen only','<path d="M4 13c4-7 6-4 8 0s5 4 8-2"/>'],hl:['Highlighter only','<path d="M5 12h14" stroke-width="8" opacity=".6"/>']};
const tk=()=>tool==='erase'?'erase':pen;
let sig='';
function rail(){const c=cols[kit()],z=sz[tk()],b=(at,on,name,inner,cls='')=>`<button ${at} class="${cls}" aria-pressed="${on}" aria-label="${name}">${inner}</button>`;let h='';
  const sizes=()=>'<hr>'+z.v.map((v,i)=>{const t=tk();return b(`data-z="${i}"`,i===z.i,'Thickness '+v,t==='erase'||t==='hl'?`<i class="ball" style="width:${clamp(v*(t==='hl'?.62:.9),7,30)}px;height:${clamp(v*(t==='hl'?.62:.9),7,30)}px"></i>`:`<i class="bar" style="height:${clamp(v*1.5,1.5,13)}px"></i>`)}).join('');
  const dots=()=>c.map((v,i)=>b(`data-i="${i}" data-c="${v}" style="--c:${v}"`,i===ci[kit()],'Colour '+(i+1),'<i></i>','dot')).join('')+(c.length<8?b('data-add','false','Add a colour','<i>+</i>','dot plus'):'');
  const list=(o,key)=>Object.entries(o).map(([k,[n,i]])=>b(`data-set="${key}:${k}" title="${n}"`,O[key]===k,n,svg(i))).join('');
  if(tool==='erase')h=list(MODES,'em')+sizes();else if(tool==='lasso')h=list(WHO,'lf');
  else if(pen==='shape')h=list(KINDS,'kind')+'<hr>'+b(`data-i="${ci.pen}" data-c="${ink}" data-open style="--c:${ink}"`,'false','Colour','<i></i>','dot')+b('data-flip="fill" title="Fill"',O.fill,'Fill the shape',svg('<rect x="4" y="5" width="16" height="14" fill="currentColor" fill-opacity=".45"/>'))+b(`data-z="${z.i}"`,'false','Thickness',`<i class="bar" style="height:${clamp(z.v[z.i]*1.5,1.5,13)}px"></i>`);
  else h=dots()+sizes()+(pen==='hl'?'<hr>'+b('data-flip="straight" title="Straight lines"',O.straight,'Straight lines',svg('<path d="M4 12h16" stroke-width="7" stroke-linecap="butt"/>')):'');
  if(h!==sig){sig=h;$('rail').innerHTML=h}}
$('rail').onclick=e=>{const b=e.target.closest('button');if(!b)return;const d=b.dataset,again=b.getAttribute('aria-pressed')==='true',was=popFor;hush();
  if(d.i!==undefined){if((again||'open'in d)){if(was!=='colour')menuOf('colour',b)}else{ci[kit()]=+d.i;dye()}}
  else if('add'in d){const k=kit();cols[k].push(MORE[k].find(c=>!cols[k].includes(c)));ci[k]=cols[k].length-1;dye();ui();menuOf('colour',$('rail').querySelector('[data-i="'+ci[k]+'"]'))}
  else if(d.z!==undefined){const z=sz[tk()];if(again||pen==='shape'&&tool==='pen'){if(was!=='size')menuOf('size',b)}else{z.i=+d.z;thick()}}
  else if(d.set){const[k,v]=d.set.split(':');O[k]=v;say((k==='em'?MODES:k==='lf'?WHO:KINDS)[v][0],1600)}
  else if(d.flip){O[d.flip]=!O[d.flip];say((d.flip==='fill'?'Fill ':'Straight lines ')+(O[d.flip]?'on':'off'),1600)}
  ui();save()};
const thick=()=>{const k=tk(),z=sz[k];if(set[k])set[k].size=z.v[z.i]};
$('pens').onclick=e=>{const b=e.target.closest('button');if(!b)return;const was=popFor,again=tool===(b.dataset.t||'pen')&&(b.dataset.t||pen===b.dataset.p);hush();if(again){if(was!=='tool')menuOf('tool',b);return}
  unpick();ring(null);if(b.dataset.t)tool=b.dataset.t;else{tool='pen';pen=b.dataset.p;render();pick()}ui();save()};

/* menus */
const pop=$('pop');let popFor=null,popAt=null;
function hush(){if(popFor){popFor=null;popSel=false;pop.hidden=true}}
const seg=(key,o)=>`<div class="seg" role="group">${Object.entries(o).map(([v,n])=>`<button data-seg="${key}:${v}">${Array.isArray(n)?n[0]:n}</button>`).join('')}</div>`, sw=(key,n)=>`<label class="sw">${n}<input type="checkbox" role="switch" data-on="${key}"></label>`;
function menuOf(kind,at){popFor=kind;popAt=at;const k=tk(),P=PENS[pen],[lo,hi,st]=SPAN[k],slide=`<canvas id="try" aria-hidden="true"></canvas><label class="sl">${k==='erase'?'Size':'Thickness'}<output></output><input type="range" data-size min="${lo}" max="${hi}" step="${st}"></label>`,style='<h3>Line</h3>'+seg('dash',{0:'Solid',1:'Dashed',2:'Dotted'});
  pop.innerHTML=kind==='colour'?`<h2>Colour</h2><div class="grid">${MORE[popKit()].map(c=>`<button data-pick="${c}" style="--c:${c}" aria-label="${c}"></button>`).join('')}</div><div id="sq"><i></i></div><input type="range" id="hue" min="0" max="360" aria-label="Hue">${popSel||cols[kit()].length<2?'':'<button class="big two" data-drop>Remove this colour</button>'}`
   :kind==='size'?slide+(k==='erase'?'':style)
   :tool==='erase'?`<h2>Eraser</h2><h3>Erase</h3>${seg('em',MODES)}<h3>What it can erase</h3>${seg('ef',WHO)}${slide}${sw('back','Back to the pen after erasing')}<button class="big two" data-clear>Clear the page</button>`
   :tool==='lasso'?`<h2>Lasso</h2><p>Circle something, or tap one stroke. Then drag it, pull the corner, or use the buttons.</p><h3>What it picks up</h3>${seg('lf',WHO)}`
   :`<h2>${P.n}</h2><p>${P.about}</p>${slide}${style}${pen==='hl'?'<h3>Tip</h3>'+seg('flat',{0:'Round',1:'Flat'}).replace('"seg"','"seg two"')+sw('straight','Straight lines'):''}${pen==='shape'?sw('fill','Fill the shape'):sw('hold','Hold still to make a shape')}${pen==='hl'||pen==='shape'?'':sw('scrib','Scribble over it to erase')}`;
  pop.hidden=false;pop.style.maxHeight=innerHeight-root.querySelector('header').getBoundingClientRect().bottom-16+'px';fill();const r=at.getBoundingClientRect(),q=pop.getBoundingClientRect(),side=!!at.closest('#rail');pop.style.left=clamp(side?r.right+10:r.left+r.width/2-q.width/2,at.closest('#pens')?68:8,Math.max(68,innerWidth-q.width-8))+'px';const hb=root.querySelector('header').getBoundingClientRect().bottom+8,sb=at.closest('#acts')?8:hb;pop.style.top=clamp(side?r.top+r.height/2-q.height/2:r.bottom+10,sb,Math.max(sb,innerHeight-q.height-8))+'px'}
let popSel=false,hsv=[0,0,0];
const toHex=([h,s,v])=>{const hl=popKit()==='hl';if(hl){s*=.7;v=.84+.16*v}const f=n=>{const k=(n+h/60)%6;return Math.round(255*(v-v*s*Math.max(0,Math.min(k,4-k,1)))).toString(16).padStart(2,'0')};return'#'+f(5)+f(3)+f(1)};
const toHsv=c=>{let[r,g,b]=[1,3,5].map(i=>parseInt(c.slice(i,i+2),16)/255);const v=Math.max(r,g,b),d=v-Math.min(r,g,b);let h=d?(v===r?(g-b)/d%6:v===g?(b-r)/d+2:(r-g)/d+4)*60:0,s=v?d/v:0,V=v;if(h<0)h+=360;if(popKit()==='hl'){s/=.7;V=(v-.84)/.16}return[h,clamp(s,0,1),clamp(V,0,1)]};
const popKit=()=>popSel?(sel?.every(s=>s.h)?'hl':'pen'):kit(), nowC=()=>popSel?(sel.find(s=>popKit()==='hl'||!s.h)||sel[0]).c:cols[kit()][ci[kit()]];
function setC(c,keep){if(popSel){if(sel&&!keep){const hl=popKit()==='hl';swap(s=>!!s.h===hl?fix(s,{c}):s)}}else{cols[kit()][ci[kit()]]=c;dye()}if(!keep){ui();save()}else rail()}
function fill(){ // put the present values into the open menu
  const k=tk(),z=sz[k],v=b=>{const[a,x]=b.dataset.seg.split(':');return a==='dash'?String(set[pen].dash|0)===x:a==='flat'?String(+!!set.hl.flat)===x:O[a]===x};
  for(const b of pop.querySelectorAll('[data-seg]'))b.setAttribute('aria-pressed',v(b));for(const b of pop.querySelectorAll('[data-on]'))b.checked=O[b.dataset.on];
  const r=pop.querySelector('[data-size]');if(r){r.value=z.v[z.i];pop.querySelector('output').textContent=+(+z.v[z.i]).toFixed(1);sample()}
  if(popFor==='colour'){const c=nowC();for(const b of pop.querySelectorAll('[data-pick]'))b.setAttribute('aria-pressed',b.dataset.pick===c);hsv=toHsv(c);square()}}
function square(){const q=$('sq'),hl=popKit()==='hl';q.style.background=`linear-gradient(to top,rgba(0,0,0,${hl?.16:1}),transparent),linear-gradient(to right,#fff,hsl(${hsv[0]} 100% ${hl?65:50}%))`;const i=q.firstElementChild;i.style.left=hsv[1]*100+'%';i.style.top=(1-hsv[2])*100+'%';i.style.background=toHex(hsv);$('hue').value=hsv[0]}
function sample(){const c=$('try');if(!c)return;const k=tk(),z=sz[k],v=z.v[z.i],w=c.clientWidth||270,d=Math.min(3,devicePixelRatio||1),x=c.getContext('2d');c.width=w*d;c.height=56*d;x.setTransform(d,0,0,d,0,0);
  if(k==='erase'){x.beginPath();x.arc(w/2,28,Math.min(v,200),0,6.2832);x.fillStyle='#e3efed';x.fill();x.lineWidth=2;x.strokeStyle='#0f766e';x.stroke();return}
  const t=v*view.z,g=[];for(let i=0;i<=60;i++)g.push(24+(w-48)*i/60,28+(k==='hl'||k==='shape'?0:11*Math.sin(i/60*9.4)),k==='ink'?t*(.55+.6*Math.sin(i/60*Math.PI)):t);if(k==='hl'){x.fillStyle='#0b2421';x.font=F(700,19);x.textAlign='center';x.fillText('bilirubin',w/2,34);x.globalCompositeOperation='multiply'}x.fillStyle=k==='hl'?mark:ink;x.fill(shape({g,d:set[pen].dash|0,k:k==='hl'&&set.hl.flat}))}
pop.addEventListener('input',e=>{const t=e.target;if('size'in t.dataset){const z=sz[tk()];z.v[z.i]=+t.value;thick();pop.querySelector('output').textContent=+(+t.value).toFixed(1);sample();rail();later()}else if(t.id==='hue'){hsv[0]=+t.value;square();setC(toHex(hsv),true)}});
pop.addEventListener('change',e=>{const t=e.target;if(t.dataset.on){O[t.dataset.on]=t.checked;ui();save()}else if(t.id==='hue'){const h=hsv.slice();setC(toHex(hsv));if(popFor){hsv=h;square()}}});
pop.addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;const d=b.dataset;
  if(d.pick){setC(d.pick);if(popFor)fill()}else if('drop'in d){const k=kit();cols[k].splice(ci[k],1);ci[k]=Math.max(0,ci[k]-1);dye();hush();ui();save()}else if('clear'in d){clearAll();hush()}
  else if(d.seg){const[k,v]=d.seg.split(':');if(k==='dash')set[pen].dash=+v;else if(k==='flat')set.hl.flat=v==='1';else O[k]=v;fill();ui();save()}});
{const at=e=>{const r=$('sq').getBoundingClientRect();hsv[1]=clamp((e.clientX-r.left)/r.width,0,1);hsv[2]=1-clamp((e.clientY-r.top)/r.height,0,1);square();setC(toHex(hsv),true)};let on=false;
 pop.addEventListener('pointerdown',e=>{if(e.target.id==='sq'){on=true;e.target.setPointerCapture(e.pointerId);at(e)}});pop.addEventListener('pointermove',e=>on&&at(e));for(const t of['pointerup','pointercancel'])pop.addEventListener(t,()=>{if(on){on=false;const h=hsv.slice();setC(toHex(hsv));hsv=h;square()}})}
root.addEventListener('pointerdown',e=>{if(popFor&&!e.target.closest('#pop,#rail,#pens,#acts,#stage'))hush()},true);

/* what you can do with a selection */
$('acts').innerHTML=[['colour','Change colour','<circle cx="12" cy="12" r="8.500"/><path d="M12 3.500v17A8.500 8.500 0 0 0 12 3.500Z" fill="currentColor"/>'],['thin','Thinner','<path d="M5 12h14" stroke-width="1.500"/>'],['thick','Thicker','<path d="M5 12h14" stroke-width="6"/>'],['copy','Make a copy','<rect x="8" y="8" width="12" height="12" rx="2"/><path d="M16 4H6a2 2 0 0 0-2 2v10"/>'],['del','Delete','<path d="M4 7h16M9 7V4h6v3M6 7l1 13h10l1-13M10 11v5M14 11v5"/>']].map(([k,n,i])=>`<button data-a="${k}" aria-label="${n}" title="${n}">${svg(i)}</button>`).join('');
for(const t of['pointerdown','pointerup','pointermove','touchstart','touchend','touchmove'])$('acts').addEventListener(t,e=>e.stopPropagation());
$('acts').onclick=e=>{const b=e.target.closest('button');if(!b||!sel)return;const a=b.dataset.a,was=popFor;hush();
  if(a==='colour'){if(was!=='colour'){popSel=true;menuOf('colour',b)}}
  else if(a==='thin'||a==='thick'){const f=a==='thin'?.8:1.25;swap(s=>fix(s,{g:s.g.map((v,i)=>i%3===2?Math.round(clamp(v*f,.4,80)*100)/100:v)}))}
  else if(a==='copy'){const d=22/view.z,l=sel.map(s=>fix(s,{id:nid++,g:s.g.map((v,i)=>i%3===2?v:Math.round((v+d)*100)/100)}));strokes=strokes.concat(l);ops.push({a:l,r:[]});back=[];sel=l;render();later();ui()}
  else{const on=new Set(sel);ops.push({a:[],r:sel});back=[];strokes=strokes.filter(s=>!on.has(s));choose(null);render();later();ui()}};

const NOTE={normal:'The ordinary way a web page draws.',low:'Skips part of the browser’s drawing queue.',trail:'The browser itself draws the last bit of ink at the tip.'};
function ui(){const o=set[pen],P=PENS[pen];lamp();rail();$('air').checked=air;$('tap2').checked=O.tap2;
  $('undo').disabled=!ops.length;$('redo').disabled=!back.length;frame();$('finger').checked=fingerDraw;
  $('pname').textContent=P.n;$('pabout').textContent=P.about;for(const k of['smooth','press','guess'])$(k).value=o[k];
  $('o-smooth').textContent=o.smooth;$('o-press').textContent=o.press;$('o-guess').textContent=o.guess+' ms';
  $('l-press').style.display=pen==='ink'?'':'none';
  for(const b of $('route').children){b.setAttribute('aria-pressed',b.dataset.r===route());b.disabled=(b.dataset.r==='trail'&&!trail)||(pen==='hl'&&b.dataset.r!=='normal')}
  $('rnote').textContent=pen==='hl'?'The highlighter always uses Normal.':NOTE[route()]+(route()==='low'&&!LOW.granted?' This browser did not grant it, so it may feel the same as Normal.':'')+(trail?'':' Ink trail isn’t available in this browser.');
  const r=rows();$('stats').innerHTML=r.map(([a,b])=>`<dt>${a}</dt><dd>${b}</dd>`).join('');$('hint').hidden=!!stat.type}
function rows(){const r=[['Low delay mode',LOW.granted?'granted':'not granted'],['Screen',stat.hz?stat.hz+' Hz':'…']];if(!stat.type)return r;
  r.unshift(['Writing with',{pen:'Pen',touch:'Finger',mouse:'Mouse'}[stat.type]||stat.type]);if(stat.rate)r.push(['Points a second',stat.rate],['Delay on our side',stat.lag.toFixed(1)+' ms']);
  if(stat.type==='pen'&&stat.pMax)r.push(['Pressure seen',stat.pMin.toFixed(2)+' to '+stat.pMax.toFixed(2)]);r.push(['Palm touches ignored',stat.palm],['Strokes cut by the tablet',stat.cancel]);if(stat.type==='pen'||stat.side)r.push(['Pen button',stat.side||'not seen yet']);return r}
$('air').onchange=e=>{air=e.target.checked;save()};$('tap2').onchange=e=>{O.tap2=e.target.checked;save()};$('undo').onclick=undo;$('redo').onclick=redo;
for(const k of['smooth','press','guess'])$(k).oninput=e=>{set[pen][k]=+e.target.value;ui();later()};
$('route').onclick=e=>{const b=e.target.closest('button');if(b&&!b.disabled){set[pen].route=b.dataset.r;pick();ui();save()}};
$('finger').onchange=e=>{fingerDraw=fingerSet=e.target.checked;fingers();save()};
$('reset').onclick=()=>{set[pen]={...PENS[pen].d,size:set[pen].size,dash:set[pen].dash,flat:set[pen].flat};pick();ui();save()};
const clearAll=()=>{if(!strokes.length)return;unpick();ops.push({a:[],r:strokes});back=[];strokes=[];render();ui();save()};
$('gear').onclick=()=>{const s=$('side');s.hidden=!s.hidden;$('gear').setAttribute('aria-pressed',!s.hidden)};
$('copy').onclick=async()=>{const o=set[pen],t=['Ink results','Pen: '+PENS[pen].n+', thickness '+o.size+', smoothing '+o.smooth+', pressure '+o.press+', guess ahead '+o.guess+' ms, '+route(),...rows().map(r=>r.join(': ')),'Full page: '+(self===top?'yes':'no, inside the viewer'),navigator.userAgent,'Button log: '+log.join(' | ')].join('\n');
  $('out').value=t;try{await navigator.clipboard.writeText(t);$('copy').textContent='Copied'}catch{$('out').hidden=false;$('out').select();$('copy').textContent='Copy the text below'}setTimeout(()=>$('copy').textContent='Copy results for Claude',2500)};
addEventListener('keydown',e=>{if(host.hidden)return;if(e.key==='Escape'){if(popFor)hush();else close();return}if((e.ctrlKey||e.metaKey)&&e.key.toLowerCase()==='z'){e.preventDefault();e.shiftKey?redo():undo()}});

/* ---------- a book of pages: a slide, a teamwork page or a blank sheet each ---------- */
let BOOK=[],AT=0,PG=null,CFG={},sure=0,HS=0,skip=0;
function onBack(){if(skip){skip=0;return true}if(HS){HS=0;close();return true}return false} // asked by inkdoor.js: the tablet's own Back closes the page you write on, nothing else
const shownN=()=>!host.hidden;
const settle=()=>{if(S){end()}if(E)rubEnd();if(M){M=null;TIP.c.style.transform='';layer(false)}unpick();ring(null);hush();clearTimeout(timer);timer=due=0;if(PG){PG.strokes=strokes;PG.ops=ops;PG.back=back;if(PG.changed)PG.changed()}};
function picture(p){if(!p.src||p.im||p.wait)return;p.wait=1;const im=new Image();im.decoding='async';im.onload=()=>{p.im=im;p.r=im.naturalHeight/im.naturalWidth;if(PG===p)seat(p);if(p.hd){const h=new Image();h.onload=()=>{p.im=h;if(PG===p){own=h;if(!S)render()}};h.src=p.hd}};im.onerror=()=>{p.wait=0;if(PG===p)say(navigator.onLine===false?'You’re offline, so the picture isn’t here. You can still write.':'The picture didn’t load. Close and open it again.')};im.src=p.src}
function seat(p){const was=ph;own=p.im||null;ph=p.src?1000*(p.r||.5625):0;paper=p.paper||'lined';PAGE.w=p.src?1000:p.w||1000;lay();if(!p.v||was!==ph)fitView();if(p.v&&p.r)Object.assign(view,p.v);limit();render()}
function show1(i){if(PG){settle();PG.v={...view}}AT=clamp(i,0,BOOK.length-1);const p=PG=BOOK[AT];strokes=p.strokes||(p.strokes=p.get?p.get():[]);ops=p.ops||[];back=p.back||[];if(W)seat(p);picture(p);[AT+1,AT-1].forEach(k=>BOOK[k]&&picture(BOOK[k]));BOOK.forEach((q,k)=>{if(Math.abs(k-AT)>2&&q.im){q.im=null;q.wait=0}});ui();CFG.onPage&&CFG.onPage(p,AT)}
function turn(d){if(BOOK[AT+d])show1(AT+d)}
function frame(){ // the buttons that belong to this page
  const side=!!CFG.side,b=PG&&PG.kind==='b';$('pos').textContent=(AT+1)+' / '+BOOK.length;$('nav').hidden=BOOK.length<2;$('prev').disabled=!AT;$('next').disabled=AT>=BOOK.length-1;$('keep').hidden=!side;$('keep').disabled=!strokes.length||!!(PG&&PG.kept);$('keep').textContent=PG&&PG.kept?'Kept':'Keep';$('cover').hidden=!side||!CFG.cover;$('look').hidden=!PG||!!PG.src;$('add').hidden=!CFG.add;$('bin').hidden=!b||!CFG.remove;if(!sure)$('bin').classList.remove('sure')}
$('prev').onclick=()=>turn(-1);$('next').onclick=()=>turn(1);$('close').onclick=()=>close();
$('look').onclick=()=>{const l=['lined','grid','plain'],n=l[(l.indexOf(paper)+1)%3];paper=PG.paper=n;render();PG.touched&&PG.touched();say({lined:'Lined',grid:'Squared',plain:'Plain'}[n],1400)};
$('add').onclick=()=>{const p=CFG.add();if(p){BOOK.splice(AT+1,0,p);show1(AT+1)}};
$('bin').onclick=()=>{if(!sure){sure=setTimeout(()=>{sure=0;frame()},3000);$('bin').classList.add('sure');say('Tap again to delete this page',2600);return}clearTimeout(sure);sure=0;const p=PG;settle();PG=null;CFG.remove(p);BOOK.splice(AT,1);if(BOOK.length)show1(Math.min(AT,BOOK.length-1));else close()};
$('keep').onclick=()=>{settle();if(CFG.keep(PG)){PG.kept=true;frame()}};
$('cover').onclick=()=>{const on=$('cover').getAttribute('aria-pressed')!=='true';$('cover').setAttribute('aria-pressed',on);CFG.cover(on)};
function open(pages,at,cfg){ // cfg: {side, add, remove, keep, cover, onPage, onClose}
  if(shownN())close(true,1);CFG=cfg||{};if(!CFG.side&&!HS){HS=1;history.pushState({ikst:1},'',location.href)}BOOK=pages;PG=null;AT=0;host.hidden=false;host.toggleAttribute('data-theme',false);if(document.documentElement.classList.contains('dark'))host.setAttribute('data-theme','dark');$('side').hidden=true;$('gear').setAttribute('aria-pressed',false);$('cover').setAttribute('aria-pressed',false);tool='pen';
  if(!CFG.side){document.documentElement.style.overflow='hidden';host.style.inset='0'}W=0;size();show1(at||0)}
function close(quiet,stay){if(!shownN())return;settle();if(HS&&!stay){HS=0;skip=1;setTimeout(()=>{skip=0},900);history.back()}const c=CFG;PG=null;BOOK=[];host.hidden=true;CFG={};if(!c.side)document.documentElement.style.overflow=c.hold?'hidden':'';c.onClose&&c.onClose(quiet);setTimeout(()=>{if(Store.waiting)Store.soon(900)},400)}
/* the app is left, the page closed or reloaded: everything written goes to this device now */
const leaveNow=()=>{if(!shownN()||!PG)return;if(S)end();if(E)rubEnd();if(PG){PG.strokes=strokes;PG.ops=ops;PG.back=back;PG.hurry?PG.hurry():Store.hurry(PG);BOOK.forEach(p=>{if(p!==PG&&p.changed)p.changed()})}};
addEventListener('pagehide',leaveNow);document.addEventListener('visibilitychange',()=>{if(document.hidden)leaveNow()});
const ro=new ResizeObserver(()=>shownN()&&size());ro.observe(stage);
new MutationObserver(()=>{if(document.documentElement.classList.contains('dark'))host.setAttribute('data-theme','dark');else host.removeAttribute('data-theme');if(shownN())render()}).observe(document.documentElement,{attributes:true,attributeFilter:['class']});
/* paints a page's ink anywhere: w is the width in real pixels of 1000 units */
const draw=(x,l,k,only)=>{for(const h of[1,0])for(const s of l){if(!!s.h!==!!h||only!==undefined&&only!==h)continue;x.setTransform(k,0,0,k,0,0);if(s.f){x.globalAlpha=.2;x.fillStyle=s.c;const g=s.g;x.beginPath();x.moveTo(g[0],g[1]);for(let i=3;i<g.length;i+=3)x.lineTo(g[i],g[i+1]);x.fill();x.globalAlpha=1}if(h)x.globalCompositeOperation='multiply';x.fillStyle=s.c;x.fill(shape(s));x.globalCompositeOperation='source-over'}};

/* ---------- a page's strokes as a short text: differences between points, one or two bytes each, then squeezed ---------- */
const Pack=(()=>{
  const Q=16,bytes=new WeakMap();
  const num=(o,v)=>{while(v>127){o.push(v%128+128);v=Math.floor(v/128)}o.push(v)},zig=(o,v)=>num(o,v<0?-2*v-1:2*v);
  const thinG=g=>{ // leaves out points that lie on the line between their neighbours
    const n=g.length/3;if(n<4)return g;const keep=new Uint8Array(n);keep[0]=keep[n-1]=1;const st=[[0,n-1]];
    while(st.length){const[a,b]=st.pop();if(b-a<2)continue;const ax=g[a*3],ay=g[a*3+1],aw=g[a*3+2],dx=g[b*3]-ax,dy=g[b*3+1]-ay,dw=g[b*3+2]-aw,l=dx*dx+dy*dy;let m=0,k=0;
      for(let i=a+1;i<b;i++){const px=g[i*3]-ax,py=g[i*3+1]-ay,t=l?clamp((px*dx+py*dy)/l,0,1):0,d=Math.max(Math.hypot(px-dx*t,py-dy*t),Math.abs(g[i*3+2]-aw-dw*t)*.5);if(d>m){m=d;k=i}}
      if(m>.055){keep[k]=1;st.push([a,k],[k,b])}}
    const o=[];for(let i=0;i<n;i++)if(keep[i])o.push(g[i*3],g[i*3+1],g[i*3+2]);return o};
  const one=s=>{let b=bytes.get(s);if(b)return b;const g=thinG(s.g),o=[],c=parseInt(s.c.slice(1),16);o.push((s.h?1:0)|(s.d|0)<<1|(s.k?8:0)|(s.f?16:0),c>>16,c>>8&255,c&255);num(o,g.length/3);let x=0,y=0,w=0;
    for(let i=0;i<g.length;i+=3){const X=Math.round(g[i]*Q),Y=Math.round(g[i+1]*Q),V=Math.round(g[i+2]*Q);zig(o,X-x);zig(o,Y-y);zig(o,V-w);x=X;y=Y;w=V}bytes.set(s,o);return o};
  const b64=u=>{let s='';for(let i=0;i<u.length;i+=8192)s+=String.fromCharCode.apply(null,u.subarray(i,i+8192));return btoa(s)},unb=t=>{const s=atob(t),u=new Uint8Array(s.length);for(let i=0;i<s.length;i++)u[i]=s.charCodeAt(i);return u};
  const pipe=async(u,T)=>{const c=new T('deflate-raw'),w=c.writable.getWriter(),out=new Response(c.readable).arrayBuffer();w.write(u).catch(()=>{});w.close().catch(()=>{});return new Uint8Array(await out)};
  /* opens squeezed pages on iPads from before 16.4, which have no DecompressionStream (RFC 1951) */
  const puff=u=>{let p=0,bb=0,bn=0,out=new Uint8Array(u.length*6+1024),n=0;const need=k=>{if(n+k>out.length){const o=new Uint8Array(Math.max(out.length*2,n+k));o.set(out.subarray(0,n));out=o}},bits=k=>{while(bn<k){bb|=(u[p++]||0)<<bn;bn+=8}const v=bb&(1<<k)-1;bb>>>=k;bn-=k;return v};
    const tree=L=>{const c=new Uint16Array(16),o=new Uint16Array(16),s=new Uint16Array(L.length);for(const l of L)c[l]++;c[0]=0;for(let i=1;i<16;i++)o[i]=o[i-1]+c[i-1];L.forEach((l,i)=>{if(l)s[o[l]++]=i});return{c,s}},read=t=>{let code=0,first=0,at=0;for(let l=1;l<16;l++){code|=bits(1);const c=t.c[l];if(code-c<first)return t.s[at+code-first];at+=c;first=first+c<<1;code<<=1}throw Error('ink: bad page')};
    const LB=[3,4,5,6,7,8,9,10,11,13,15,17,19,23,27,31,35,43,51,59,67,83,99,115,131,163,195,227,258],LX=[0,0,0,0,0,0,0,0,1,1,1,1,2,2,2,2,3,3,3,3,4,4,4,4,5,5,5,5,0],DB=[1,2,3,4,5,7,9,13,17,25,33,49,65,97,129,193,257,385,513,769,1025,1537,2049,3073,4097,6145,8193,12289,16385,24577],DX=DB.map((_,i)=>i<2?0:(i>>1)-1);let last;
    do{last=bits(1);const k=bits(2);if(k===0){bb=bn=0;const l=u[p]|u[p+1]<<8;p+=4;need(l);out.set(u.subarray(p,p+l),n);n+=l;p+=l;continue}if(k===3)throw Error('ink: bad page');let lt,dt;
      if(k===1){lt=tree(Array.from({length:288},(_,i)=>i<144?8:i<256?9:i<280?7:8));dt=tree(Array(30).fill(5))}else{const a=bits(5)+257,b=bits(5)+1,c=bits(4)+4,cl=Array(19).fill(0);for(let i=0;i<c;i++)cl[[16,17,18,0,8,7,9,6,10,5,11,4,12,3,13,2,14,1,15][i]]=bits(3);const ct=tree(cl),L=[];while(L.length<a+b){const s=read(ct);if(s<16)L.push(s);else{const v=s===16?L[L.length-1]:0;let r=s===16?3+bits(2):s===17?3+bits(3):11+bits(7);while(r--)L.push(v)}}lt=tree(L.slice(0,a));dt=tree(L.slice(a,a+b))}
      for(;;){const s=read(lt);if(s<256){need(1);out[n++]=s;continue}if(s===256)break;const l=LB[s-257]+bits(LX[s-257]),d=read(dt),o=DB[d]+bits(DX[d]);need(l);for(let i=0;i<l;i++,n++)out[n]=out[n-o]}}while(!last);return out.slice(0,n)};
  async function pack(l){const o=[1];num(o,l.length);let id=0;for(const s of l){zig(o,s.id-id);id=s.id;const b=one(s);for(let i=0;i<b.length;i++)o.push(b[i])}const u=Uint8Array.from(o);if(window.CompressionStream)try{return'z'+b64(await pipe(u,CompressionStream))}catch(e){}return'r'+b64(u)}
  async function unpack(t){if(!t)return[];let u=unb(t.slice(1));if(t[0]==='z')u=window.DecompressionStream?await pipe(u,DecompressionStream):puff(u);let p=1;const num=()=>{let v=0,k=1,b;do{b=u[p++];v+=(b&127)*k;k*=128}while(b>127);return v},zig=()=>{const v=num();return v%2?-(v+1)/2:v/2};const n=num(),l=[];let id=0;
    for(let i=0;i<n;i++){id+=zig();const p0=p,f=u[p++],c='#'+[u[p++],u[p++],u[p++]].map(v=>v.toString(16).padStart(2,'0')).join(''),m=num(),g=[];let x=0,y=0,w=0;for(let j=0;j<m;j++){x+=zig();y+=zig();w+=zig();g.push(x/Q,y/Q,w/Q)}const s={id,c,g};bytes.set(s,u.slice(p0,p));if(f&1)s.h=1;if(f>>1&3)s.d=f>>1&3;if(f&8)s.k=1;if(f&16)s.f=1;l.push(s)}return l}
  const keys=new WeakMap(),key=s=>{let k=keys.get(s);if(k===undefined){const b=one(s);k='';for(let i=0;i<b.length;i+=4096)k+=String.fromCharCode.apply(null,Array.prototype.slice.call(b,i,i+4096));keys.set(s,k)}return k};   // what a stroke looks like, as one word
  const quick=l=>{const o=[1];num(o,l.length);let id=0;for(const s of l){zig(o,s.id-id);id=s.id;const b=one(s);for(let i=0;i<b.length;i++)o.push(b[i])}return'r'+b64(Uint8Array.from(o))};   // at once, for a page that is being closed
  return{pack,unpack,key,quick}})();

/* ---------- where handwriting is kept: on this device at once, then in the account, apart from the site's own progress ----------
   A page record: {k,u,id, kind,lec,t,paper,w,..looks.., n,d (strokes), at (changes with every change), made, gone, dirty, base (the `at` the account last had)}.
   Only on this device: _ut (the account record's own stamp), _bd (the strokes as both last agreed on them, while this device has newer ones).
   With that, two devices, two tabs or a page that is open can change the same page: what one added, erased or moved is added, erased or moved for all. */
const Store=(()=>{
  const who=()=>window.GNTSync&&GNTSync.user()||'',enc=encodeURIComponent,S1=v=>({stringValue:v}),wait=ms=>new Promise(r=>setTimeout(r,ms)),SOS='gnt_ink_sos';
  let dbp=null,dbh=null,U='',P=new Map(),boot=null,booted=false,state='',MAN={m:{},ut:''};const ears=new Set(),tell=id=>ears.forEach(f=>{try{f(id)}catch(e){console.error(e)}});
  /* -- the device -- */
  let down=0;const lame=()=>{dbp=dbh=null;down=Date.now()+30000;return Error('this browser’s storage didn’t answer')};   // not asked again for half a minute
  const idb=()=>Date.now()<down?Promise.reject(Error('this browser’s storage didn’t answer')):dbp||(dbp=new Promise((ok,no)=>{let r,t=setTimeout(()=>no(lame()),4000);try{r=indexedDB.open('gnt-ink',1)}catch(e){clearTimeout(t);dbp=null;return no(e)}
    r.onupgradeneeded=()=>r.result.createObjectStore('p',{keyPath:'k'});r.onsuccess=()=>{clearTimeout(t);const d=dbh=r.result;d.onclose=()=>{dbp=dbh=null};d.onversionchange=()=>{d.close();dbp=dbh=null};ok(d)};r.onerror=()=>{clearTimeout(t);dbp=null;no(r.error)}}));
  const once=(m,f)=>idb().then(d=>new Promise((ok,no)=>{let t;const w=setTimeout(()=>no(lame()),8000);try{t=d.transaction('p',m)}catch(e){clearTimeout(w);dbp=dbh=null;return no(e)}const q=f(t.objectStore('p'));t.oncomplete=()=>{clearTimeout(w);ok(q&&q.result)};t.onerror=t.onabort=()=>{clearTimeout(w);no(t.error||Error('stopped'))}}));
  const tx=(m,f)=>once(m,f).catch(e=>{if(Date.now()<down||e&&e.name==='QuotaExceededError')throw e;dbp=dbh=null;return once(m,f)});   // Safari sometimes drops its connection while the page sleeps: ask for a new one
  const read=k=>tx('readonly',s=>s.get(k));
  /* writes r only if the device still has what this was made from; otherwise nothing is written and what is there comes back */
  const swap1=(r,was)=>tx('readwrite',s=>{const o={result:null},g=s.get(r.k);g.onsuccess=()=>{const c=g.result;if(c&&c.at!==was)o.result=c;else s.put(r)};return o});
  let noDisk=null;const swap=async(r,was)=>{try{const o=await swap1(r,was);noDisk=null;return o}catch(e){if(r.u!==U)throw e;if(!noDisk)console.warn('ink: not on this device',e);noDisk=e;return null}};   // a browser that can't keep anything: the page lives in memory and goes to the account at once
  const chain=new Map(),turn1=(k,f)=>{const p=(chain.get(k)||Promise.resolve()).catch(()=>{}).then(f);chain.set(k,p);const z=()=>{if(chain.get(k)===p)chain.delete(k)};p.then(z,z);return p};   // one change of a page at a time
  /* -- other tabs -- */
  let bc=null;try{bc=new BroadcastChannel('gnt-ink')}catch(e){}const shout=(u,id)=>{if(bc)try{bc.postMessage({u,id})}catch(e){}};
  const again=id=>{const u=U;return turn1(u+'|'+id,async()=>{const r=await read(u+'|'+id).catch(()=>null);if(!r||u!==U)return;const c=P.get(id);if(c&&c.at===r.at&&!c.dirty===!r.dirty&&c._ut===r._ut)return;P.set(id,r);await show(id);tell(id)})};
  if(bc)bc.onmessage=e=>{const m=e.data;if(m&&m.u===U&&m.id)again(m.id)};
  /* -- three ways together: O what both had, A theirs, B ours. Ours keep their own objects, so Undo still finds them -- */
  const group=l=>{const m=new Map();for(const s of l){const a=m.get(s.id);if(a)a.push(s);else m.set(s.id,[s])}return m},sig=a=>a?a.length===1?Pack.key(a[0]):a.map(Pack.key).sort().join('\u0100'):'';
  function merge3(O,A,B){const a=group(A),b=group(B),o=O&&group(O),out=[];for(const id of new Set([...a.keys(),...b.keys()])){const x=a.get(id),y=b.get(id),sx=sig(x),sy=sig(y);if(sx===sy){out.push(...y);continue}const so=o?sig(o.get(id)):'';
      if(!so){const has=new Set((y||[]).map(Pack.key));out.push(...(x||[]).filter(s=>!has.has(Pack.key(s))),...(y||[]))}   // new on one or both sides, or nobody knows what was there before: all of it stays
      else if(sx===so)out.push(...(y||[]));else if(sy===so)out.push(...(x||[]));else out.push(...(y||x))}
    return out.sort((p,q)=>p.id-q.id)}
  const same=(x,y)=>{if(x.length!==y.length)return false;const s=new Set(x.map(z=>z.id+':'+Pack.key(z)));return y.every(z=>s.has(z.id+':'+Pack.key(z)))};
  function start(){const u=who();if(boot&&U===u)return boot;U=u;P=new Map();MAN={m:{},ut:''};bad.clear();miss.clear();unread.clear();state='';booted=false;if(!u){booted=true;return boot=Promise.resolve()}
    return boot=tx('readonly',s=>s.getAll(IDBKeyRange.bound(u+'|',u+'|\uffff'))).then(l=>{if(u!==U)return;l.forEach(r=>{if(!P.has(r.id))P.set(r.id,r)});navigator.storage&&navigator.storage.persist&&navigator.storage.persist().catch(()=>{})}).catch(e=>console.warn('ink',e)).then(()=>{if(u!==U)return;booted=true;return rescue(u).catch(e=>console.warn('ink',e))}).then(()=>{if(u===U){tell();sync(50)}})}
  const live=r=>!!r&&!r.gone&&r.n>0,get=id=>P.get(id),has=id=>who()===U&&live(P.get(id));
  const list=f=>who()!==U?[]:[...P.values()].filter(r=>live(r)&&(!f||f(r)));
  const open1=async r=>!r||r.gone||!r.d?[]:Pack.unpack(r.d),strokesOf=async id=>{try{return await open1(P.get(id))}catch(e){console.error('ink page',id,e);throw e}};
  /* -- a page of the book that keeps itself: {id, kind: s slide | t teamwork | b blank, lec, t: title, src, hd} -- */
  const LOOKS=['paper','w'],kills=new Map();let toldAt=0;
  function page(o){const r=P.get(o.id),p={paper:'lined',w:0};if(r)for(const k of LOOKS)if(r[k]!==undefined)p[k]=r[k];Object.assign(p,o,{strokes:[],ops:[],back:[]});let ref=p.strokes,len=0,due=false;
    p.u=U;p.had=booted?[]:null;p.at0=booted?r?r.at:0:-1;p.life=kills.get(o.id)||0;   // had, at0: the strokes and the record this page was last equal to
    const go=()=>{if(due)return;due=true;turn1(p.u+'|'+p.id,()=>{due=false;return save(p)}).catch(e=>{console.error('ink',e);setTimeout(go,4000)})};
    p.load=async()=>{const r=P.get(p.id);if(r)for(const k of LOOKS)if(r[k]!==undefined)p[k]=r[k];p.strokes=await open1(r);p.had=p.strokes.slice();p.at0=r?r.at:0;p.mark();return p};
    p.mark=()=>{ref=p.strokes;len=ref.length};p.changed=()=>{if(p.strokes===ref&&p.strokes.length===len)return;p.mark();go()};p.touched=()=>{p.look=1;go()};return p}
  const cur=p=>PG===p?strokes:p.strokes;
  /* puts what came from elsewhere into a page that is open, under whatever was written since */
  async function take(p,list,base){for(let i=0;PG===p&&(E||M)&&i<200;i++)await wait(60);const now=cur(p),n=merge3(base,list,now);if(!same(n,now)){if(PG===p){if(sel&&sel.some(s=>!n.includes(s)))unpick();strokes=PG.strokes=n;lay();if(S)p.late=1;else render();ui()}else p.strokes=n}p.had=list.slice();if(same(n,list))p.mark();else p.changed()}
  async function save(p){const u=p.u,mine=()=>u===U,k=u+'|'+p.id;if((kills.get(p.id)||0)!==p.life)return;
    for(let i=0;i<9;i++){const l=cur(p).slice(),old=mine()?P.get(p.id):await read(k);let all=l;
      if((old?old.at:0)!==p.at0&&old&&!old.gone)all=merge3(p.had,await open1(old),l);   // another tab or device changed it since
      else if(old&&!p.look&&!old.gone&&same(all,p.had||[])&&p.at0===old.at)return;
      const d=all.length?await Pack.pack(all):'',r={};for(const q in old||{})if(q!=='gone')r[q]=old[q];for(const q of LOOKS)if(p[q]!==undefined)r[q]=p[q];   // fields of a newer version stay
      Object.assign(r,{k,u,id:p.id,kind:p.kind,lec:p.lec||'',t:p.t||'',n:all.length,d,at:Math.max(Date.now(),(old&&old.at||0)+1,mine()?Math.abs(MAN.m[p.id]||0)+1:0),made:old&&old.made||Date.now(),base:old&&old.base||0,dirty:1});
      if(!r.n){if(!old)return;r.gone=1;r.d=''}if(old&&!old.dirty)r._bd=old.gone?'':old.d;
      const other=await swap(r,old?old.at:0);if(other){if(mine())P.set(p.id,other);else if(!old||other.at!==old.at)continue;continue}
      p.look=0;p.at0=r.at;if(all===l)p.had=l;else await take(p,all,l);if(mine()){P.set(p.id,r);tell(p.id);if(noDisk){sync(600);if(Date.now()-toldAt>60000){toldAt=Date.now();say(/Quota/.test(noDisk.name)?'This device has no room left. Your writing goes to your account only, so stay online.':'This browser can’t keep your writing. It goes to your account only, so stay online.',6000)}}else soon()}shout(u,p.id);calm(k,r.at);return}
    throw Error('ink: this page keeps changing')}
  /* after something came from the account or another tab: the same page, if it is open */
  async function show(id){const r=P.get(id);for(const p of BOOK.slice())if(p.id===id&&p.u===U&&p.at0!==undefined&&p.at0!==r.at){if(r.gone){p.at0=r.at;continue}for(const q of LOOKS)if(r[q]!==undefined)p[q]=r[q];const l=await open1(r);p.at0=r.at;const had=p.had;await take(p,l,had);if(PG===p){paper=p.paper||'lined';if(!S)render()}}}
  function remove(id){kills.set(id,(kills.get(id)||0)+1);const u=U;return turn1(u+'|'+id,async()=>{for(let i=0;i<9;i++){const r=P.get(id);if(!r)return;const g={...r,gone:1,n:0,d:'',dirty:1,at:Math.max(Date.now(),r.at+1)};const o=await swap(g,r.at);if(o){P.set(id,o);continue}P.set(id,g);tell(id);shout(u,id);sync(1500);return}}).catch(e=>console.warn('ink',e))}
  /* -- the page is being closed or the app left: what isn't on the device yet goes there without waiting for anything -- */
  function hurry(p){if(!p||!p.u||p.at0===undefined||(kills.get(p.id)||0)!==p.life)return;const l=cur(p);if(p.had&&same(l,p.had)&&!p.look)return;try{const d=Pack.quick(l),r={};for(const q of LOOKS)r[q]=p[q];const j=JSON.stringify({...r,k:p.u+'|'+p.id,u:p.u,id:p.id,kind:p.kind,lec:p.lec||'',t:p.t||'',n:l.length,d,at:Date.now(),at0:p.at0,hd:p.had?Pack.quick(p.had):''});if(j.length<2e6)localStorage.setItem(SOS,j)}catch(e){console.warn('ink',e)}p.changed()}
  const calm=(k,at)=>{try{const j=localStorage.getItem(SOS);if(j){const o=JSON.parse(j);if(o.k===k&&at>=o.at)localStorage.removeItem(SOS)}}catch(e){}};
  async function rescue(u){let o=null;try{o=JSON.parse(localStorage.getItem(SOS)||'null')}catch(e){}if(!o||o.u!==u||!o.k)return;const r=P.get(o.id),p=page(o);p.strokes=await Pack.unpack(o.d);p.had=o.hd?await Pack.unpack(o.hd):[];p.at0=o.at0;if(r&&r.at>=o.at&&same(await open1(r),p.strokes)){localStorage.removeItem(SOS);return}p.look=1;await turn1(u+'|'+o.id,()=>save(p));localStorage.removeItem(SOS)}
  /* -- the account: one small list of pages with their times, and one record for each page. Only what changed travels -- */
  let t=0,tAt=0,busy=false,more=false,last=0,fails=0;const bad=new Map(),miss=new Set(),unread=new Map(),net=e=>/ (401|403|429|5\d\d)$|fetch|network|load failed|abort/i.test(String(e&&e.message)),api=(p,o)=>GNTSync.api('ink/'+enc(U)+p,o);
  function sync(ms){const at=Date.now()+(ms||0);if(t&&tAt<=at)return;clearTimeout(t);tAt=at;t=setTimeout(()=>{t=0;run()},ms||0)}
  const soon=()=>sync(shownN()?20000:3000);   // while you write, at most three times a minute
  const why=async q=>{try{const j=await q.json();return j&&(j.error||j[0]&&j[0].error||{}).status||''}catch(e){return''}},Stop=(w,q)=>Error(w+' '+q.status);
  const pool=async(l,n,f)=>{const a=l.slice();await Promise.all(Array.from({length:Math.min(n,a.length)},async()=>{while(a.length)await f(a.shift())}))};
  async function manifest(){const r=await api('');if(r.status===404){MAN={m:{},ut:''};return}if(!r.ok)throw Stop('ink list',r);const j=await r.json();let m={};try{m=JSON.parse(j.fields&&j.fields.m&&j.fields.m.stringValue||'{}')}catch(e){}MAN={m,ut:j.updateTime}}
  async function remote(id){const q=await api('/p/'+enc(id));if(q.status===404)return null;if(!q.ok)throw Stop('ink page',q);const j=await q.json();return{n:JSON.parse(j.fields.j.stringValue),ut:j.updateTime}}
  const mine1=r=>{const o={};for(const k in r)if(k[0]==='_')o[k]=r[k];return o};
  /* what the account has of a page, put together with what this device has */
  const absorb=(u,id,R,at)=>turn1(u+'|'+id,async()=>{for(let i=0;i<9;i++){if(u!==U)return;const c=P.get(id);if(R.n.d)await Pack.unpack(R.n.d);   // one that can't be read never takes the place of one that can
      const n={...R.n,k:u+'|'+id,u,id,base:at,_ut:R.ut};delete n.dirty;delete n.gone;
      if(c&&c.dirty&&!c.gone){const A=await open1(n),B=await open1(c),O=c._sa&&c._sa===R.n.at?await open1({d:c._sd}):c._bd!==undefined?await open1({d:c._bd}):c.base?null:[],all=merge3(O,A,B);n._bd=n.d;if(!same(all,A)||LOOKS.some(k=>c[k]!==n[k])){for(const k of LOOKS)if(c[k]!==undefined)n[k]=c[k];n.d=all.length?await Pack.pack(all):'';n.n=all.length;n.at=Math.max(n.at,c.at,at)+1;n.dirty=1;if(!n.n)n.gone=1}else delete n._bd}
      if(c&&n.at<=c.at&&!(n.at===c.at&&n.d===c.d))n.at=c.at+1;const o=await swap(n,c?c.at:0);if(o){P.set(id,o);continue}P.set(id,n);await show(id);tell(id);shout(u,id);return}});
  const meta=(u,id,f)=>turn1(u+'|'+id,async()=>{for(let i=0;i<9;i++){if(u!==U)return;const c=P.get(id);if(!c)return;const w=f({...c});if(!w)return;const o=await swap(w,c.at);if(o){P.set(id,o);continue}P.set(id,w);shout(u,id);return}});
  async function pull(u){await manifest();const L=Object.entries(MAN.m).filter(([id,a])=>{const r=P.get(id);return!(r&&(r.base||0)>=Math.abs(a))&&!miss.has(id+a)}).sort((x,y)=>(PG&&PG.id===y[0])-(PG&&PG.id===x[0])||Math.abs(y[1])-Math.abs(x[1]));let odd=null;
    await pool(L,6,async([id,a])=>{if(u!==U)return;const at=Math.abs(a);try{
        if(a<0)return await turn1(u+'|'+id,async()=>{if(u!==U)return;const r=P.get(id),g=r&&r.dirty&&!r.gone?{...r,base:at,_ut:''}:{k:u+'|'+id,u,id,kind:id[0],lec:'',n:0,d:'',at:Math.max(at,r?r.at:0),base:at,gone:1};const o=await swap(g,r?r.at:0);if(o)return void P.set(id,o);P.set(id,g);if(g.gone)await show(id);tell(id)});
        const R=await remote(id);if(u!==U)return;if(!R)return void miss.add(id+a);await absorb(u,id,R,at)}catch(e){if(net(e))odd=odd||e;else{miss.add(id+a);unread.set(id,at);console.warn('ink page',id,e)}}});
    if(odd)throw odd}
  async function put1(u,r){for(let i=0;i<5;i++){if(u!==U)return null;
      let ut=r._ut;if(ut===undefined&&r.base){const R=await remote(r.id);if(R&&R.n.at>r.base){await absorb(u,r.id,R,Math.max(R.n.at,r.base));r=P.get(r.id);if(!r||!r.dirty)return r?{r,ut:r._ut}:null;continue}ut=R?R.ut:''}
      const pre=ut?'?currentDocument.updateTime='+enc(ut):'?currentDocument.exists=false';let q;
      if(r.gone){if(ut==='')return{r,ut:''};q=await api('/p/'+enc(r.id)+(ut?pre:''),{method:'DELETE'});if(q.ok||q.status===404)return{r,ut:''}}
      else{const o={};for(const k in r)if(!/^(_.*|k|u|id|dirty|base)$/.test(k))o[k]=r[k];const j=JSON.stringify(o);if(j.length>895000)throw Object.assign(Error('big'),{one:1});q=await api('/p/'+enc(r.id)+pre,{method:'PATCH',body:JSON.stringify({fields:{j:S1(j),at:{integerValue:String(r.at)}}})});if(q.ok)return{r,ut:(await q.json()).updateTime}}
      const s=q.status,w=s===400||s===404||s===409||s===412?await why(q):'';
      if(s===404||s===409||s===412||s===400&&w==='FAILED_PRECONDITION'){const R=await remote(r.id);if(R)await absorb(u,r.id,R,Math.max(R.n.at,r.base||0));else await meta(u,r.id,c=>({...c,_ut:''}));r=P.get(r.id);if(!r)return null;if(!r.dirty)return{r,ut:r._ut};continue}   // someone was quicker: theirs and ours together, then again
      if(s===400||s===403||s===413)throw Object.assign(Stop('ink put',q),{one:1});throw Stop('ink put',q)}
    throw Object.assign(Error('ink put: busy'),{one:1})}
  async function push(u){const now=Date.now(),d=[...P.values()].filter(r=>r.dirty&&!(bad.has(r.id)&&bad.get(r.id).at===r.at&&bad.get(r.id).next>now)).sort((a,b)=>b.at-a.at);if(!d.length)return;const done=[];let odd=null;
    await pool(d,3,async r=>{if(odd)return;try{if(unread.has(r.id)&&unread.get(r.id)===Math.abs(MAN.m[r.id]||0))throw Error('the account’s copy can’t be read');const o=await put1(u,r);if(!o)return;bad.delete(r.id);done.push(o.r);await meta(u,r.id,c=>({...c,_ut:o.ut}))}catch(e){if(net(e)&&!e.one)await meta(u,r.id,c=>c._sa===r.at?null:{...c,_sa:r.at,_sd:r.d});   // it may have arrived all the same: remembered, so the two aren't taken for two people's writing
      if(e&&e.one||!net(e)){const b=bad.get(r.id),c=P.get(r.id)||r;bad.set(r.id,{at:c.at,n:(b?b.n:0)+1,big:e.message==='big',next:now+Math.min(36e5,6e4*2**(b?b.n:0))});console.warn('ink page not taken',r.id,String(e))}else odd=e}});   // one page the account doesn't take never holds up the others
    if(u!==U)return;if(done.length)for(let i=0;;i++){const m={...MAN.m};done.forEach(r=>{if(Math.abs(m[r.id]||0)<r.at)m[r.id]=r.gone?-r.at:r.at});const q=await api('?'+(MAN.ut?'currentDocument.updateTime='+enc(MAN.ut):'currentDocument.exists=false'),{method:'PATCH',body:JSON.stringify({fields:{m:S1(JSON.stringify(m)),at:{integerValue:String(Date.now())}}})});if(q.ok){const j=await q.json();MAN={m,ut:j.updateTime};break}if(i>6||q.status===403||q.status===401||q.status===429||q.status>=500)throw Stop('ink list',q);if(i>1)await wait(150*i*Math.random()+50);await manifest()}
    for(const r of done)await meta(u,r.id,c=>{const w={...c,base:Math.max(c.base||0,r.at)};delete w._sa;delete w._sd;if(c.at===r.at){delete w.dirty;delete w._bd}else if(c.dirty&&!r.gone)w._bd=r.d;return w});if(odd)throw odd}
  async function run(){if(!U||who()!==U)return;if(busy){more=true;return}busy=true;const u=U;try{await boot;await pull(u);if(u===U)await push(u);state=[...P.values()].some(r=>r.dirty&&bad.has(r.id))?'part':'ok';last=Date.now();fails=0}catch(e){state=navigator.onLine===false?'off':'no';console.warn('ink sync',String(e));if(u===U&&[...P.values()].some(r=>r.dirty))sync(Math.min(9e5,6e4*2**fails++))}busy=false;tell('');if(more){more=false;sync(800)}}
  document.addEventListener('visibilitychange',()=>{if(!U)return;if(document.hidden){if([...P.values()].some(r=>r.dirty))sync(0);setTimeout(()=>document.hidden&&[...P.values()].some(r=>r.dirty)&&sync(0),900)}else{if(Date.now()-last>45000)sync(300);if(!bc&&PG&&PG.id)again(PG.id)}});addEventListener('online',()=>{fails=0;if(U)sync(500)});
  return{start,get,has,list,page,remove,strokesOf,sync:run,soon:sync,hurry,merge3,on:f=>(ears.add(f),()=>ears.delete(f)),get state(){return state},get waiting(){return[...P.values()].filter(r=>r.dirty).length},get tooBig(){return[...bad.values()].some(b=>b.big)},who}})();
/* ---------- writing in the covered boxes of a table. Nothing is saved: it is for testing yourself ---------- */
const Cells=(()=>{
  let on=false,zone=null,hist=[],col='',rub=false,C=null,bar=null;const pads=new Map(),SZ=2.2;
  const ico=(p,w=22)=>'<svg width="'+w+'" height="'+w+'" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">'+p+'</svg>';
  const which=()=>{const b=zone.querySelector('[data-tb][aria-pressed=true]');return b?b.dataset.tb:''};
  function fitPad(p,h){const w=p.el.clientWidth;if(!w)return;if(h)p.h=h;p.el.style.height=p.h+'px';const d=Math.min(3,devicePixelRatio||1);p.w=w;p.d=d;for(const c of[p.a,p.b]){c.width=Math.round(w*d);c.height=Math.round(p.h*d)}paintPad(p)}
  const ink1=(x,p,path,c)=>{x.setTransform(p.d,0,0,p.d,0,0);x.fillStyle=c;x.fill(path)};
  function paintPad(p){const x=p.a.getContext('2d');x.setTransform(1,0,0,1,0,0);x.clearRect(0,0,p.a.width,p.a.height);for(const s of p.l)ink1(x,p,shape(s),s.c)}
  function dress(){ // a writing box on every box that is covered now
    const m=which(),z=zone.querySelectorAll('.m-cv');z.forEach(td=>{const want=on&&(m==='a'?!td.classList.contains('m-nm'):m==='n'?td.classList.contains('m-nm'):false);let p=pads.get(td);
      if(want&&!p){const el=document.createElement('div');el.className='ik-w';const a=document.createElement('canvas'),b=document.createElement('canvas'),e=document.createElement('button');e.type='button';e.className='ik-e';e.innerHTML=ico('<path d="M2.500 12S6 5.500 12 5.500 21.500 12 21.500 12 18 18.500 12 18.500 2.500 12 2.500 12Z"/><circle cx="12" cy="12" r="2.800"/>',20);e.setAttribute('aria-label','Check the answer');el.append(a,b,e);td.prepend(el);p={td,el,a,b,l:[],h:84,w:0,d:1};pads.set(td,p);fitPad(p)}
      if(p)p.el.hidden=!want;if(p&&want&&p.w!==p.el.clientWidth)fitPad(p)})}
  const at=(p,e)=>{const r=p.a.getBoundingClientRect(),k=p.w/r.width;return{x:(e.clientX-r.left)*k,y:(e.clientY-r.top)*k,t:e.timeStamp/1000,p:e.pressure||.5}};
  const held={on:false,t:0};
  function begin1(p,e){const q=at(p,e);C={p,id:e.pointerId,rub:rub||held.on||e.button===5||e.button===2||(e.buttons&34)>0,q,g:[q.x,q.y,SZ],sq:[{x:q.x,y:q.y,w:SZ}],f:new Follow(q,45),c:col,last:q,cut:[]};if(C.rub)wipeAt(q,q);else draw1()}
  function wipeAt(a,b){const p=C.p,dx=b.x-a.x,dy=b.y-a.y,l=dx*dx+dy*dy,R=11,bb=[Math.min(a.x,b.x)-R,Math.min(a.y,b.y)-R,Math.max(a.x,b.x)+R,Math.max(a.y,b.y)+R];const keep=p.l.filter(s=>{const h=cut(s,bb,(x,y)=>{const t=l?clamp(((x-a.x)*dx+(y-a.y)*dy)/l,0,1):0;return(a.x+dx*t-x)**2+(a.y+dy*t-y)**2<R*R});if(h){C.cut.push(s);return false}return true});if(keep.length!==p.l.length){p.l=keep;paintPad(p)}}
  function draw1(){const p=C.p,x=p.b.getContext('2d'),t=C.g.slice(-3),tq=C.sq.slice();C.f.finish(C.last.x,C.last.y,(u,v)=>put(t,tq,u,v,SZ));const e=tq[tq.length-1];t.push(e.x,e.y,SZ);const path=new Path2D();if(C.g.length>3)chain(path,C.g,3,C.g.length);chain(path,t,3,t.length);x.setTransform(1,0,0,1,0,0);x.clearRect(0,0,p.b.width,p.b.height);ink1(x,p,path,C.c)}
  let raf1=0;const frame1=()=>{raf1=0;if(C&&!C.rub)draw1()};
  function move1(e){for(const c of all(e)){const q=at(C.p,c);if(C.rub){wipeAt(C.q,q);C.q=q;continue}if(q.t<C.last.t||(q.x===C.last.x&&q.y===C.last.y))continue;C.last=q;C.f.move(q,(x,y)=>put(C.g,C.sq,x,y,SZ))}if(!C.rub&&!raf1)raf1=requestAnimationFrame(frame1)}
  function end1(){const c=C;if(!c)return;const p=c.p;if(!c.rub){c.f.finish(c.last.x,c.last.y,(x,y)=>put(c.g,c.sq,x,y,SZ));const e=c.sq[c.sq.length-1];c.g.push(e.x,e.y,SZ);const s={id:newId(),c:c.c,g:c.g.map(v=>Math.round(v*100)/100)};p.l.push(s);hist.push({p,a:[s],r:[]})}else if(c.cut.length)hist.push({p,a:[],r:c.cut});C=null;
    const x=p.b.getContext('2d');x.setTransform(1,0,0,1,0,0);x.clearRect(0,0,p.b.width,p.b.height);let m=0;for(const s of p.l)m=Math.max(m,box(s)[3]);if(m>p.h-16&&p.h<620)fitPad(p,Math.ceil(m+56));else paintPad(p);say1()}
  const say1=()=>{if(!bar)return;bar.querySelector('[data-k=undo]').disabled=!hist.length;bar.querySelectorAll('[data-c]').forEach(b=>b.setAttribute('aria-pressed',!rub&&b.dataset.c===col));bar.querySelector('[data-k=rub]').setAttribute('aria-pressed',rub)};
  let pen=false;const mine=e=>e.pointerType==='pen'||e.pointerType==='mouse'||fingerDraw;
  const ev={pointerdown(e){pen=false;const w=e.target.closest&&e.target.closest('.ik-w');if(e.pointerType==='pen'&&!e.pressure&&e.button===0){held.on=true;held.t=performance.now();return}if(!w||e.target.closest('.ik-e')||!mine(e)||C||(e.pointerType==='mouse'&&e.button))return;const p=pads.get(w.parentNode);if(!p)return;pen=true;e.preventDefault();try{w.setPointerCapture(e.pointerId)}catch(x){}begin1(p,e)},
    pointermove(e){if(e.pointerType==='pen'&&!C){if(!e.pressure){held.on=(e.buttons&35)>0;return}}if(C&&e.pointerId===C.id)move1(e)},
    pointerup(e){if(C&&e.pointerId===C.id)end1();if(e.pointerType==='pen')held.on=false},pointercancel(e){if(C&&e.pointerId===C.id)end1()},
    touchstart(e){if(pen&&C)e.preventDefault()},touchmove(e){if(C)e.preventDefault()},contextmenu(e){if(e.target.closest('.ik-w'))e.preventDefault()},
    click(e){if(e.target.closest('.ik-e')){return}if(e.target.closest('.ik-w')&&pen){e.stopPropagation();e.preventDefault()}}};
  const later1=e=>{if(e.target.closest('[data-tb]'))setTimeout(dress)},fit1=()=>pads.forEach(p=>!p.el.hidden&&fitPad(p));
  function start1(b){if(on)stop1();zone=b;on=true;col=cols.pen[ci.pen]||'#1447c9';if(col==='#ffffff')col='#16161a';rub=false;hist=[];document.documentElement.classList.add('ikc');for(const k in ev)zone.addEventListener(k,ev[k],{capture:true,passive:false});zone.addEventListener('click',later1);addEventListener('resize',fit1);
    if(!which()){const a=zone.querySelector('[data-tb=a]');if(a)a.click()}dress();
    bar=document.createElement('div');bar.className='ik-bar';bar.setAttribute('role','toolbar');bar.setAttribute('aria-label','Writing in the table');const cs=[...new Set([col,'#16161a','#1447c9','#c8102e'])].slice(0,3);
    bar.innerHTML=cs.map(c=>'<button type="button" data-c="'+c+'" aria-label="Ink" style="--c:'+c+'"><i></i></button>').join('')+'<hr><button type="button" data-k="rub" aria-label="Eraser">'+ico('<path d="M9 20h11M5 14.500 14.500 5a2 2 0 0 1 2.800 0l2.700 2.700a2 2 0 0 1 0 2.800L10.500 20H8l-3-3a1.800 1.800 0 0 1 0-2.500ZM10 9.500l5.500 5.500"/>')+'</button><button type="button" data-k="undo" aria-label="Undo">'+ico('<path d="M8 5 4 9l4 4M4 9h10a5.500 5.500 0 0 1 0 11h-3"/>')+'</button><button type="button" data-k="clear" class="w">Clear all</button><button type="button" data-k="done" class="w main">Done</button>';
    bar.onclick=e=>{const b=e.target.closest('button');if(!b)return;const k=b.dataset.k;if(b.dataset.c){col=b.dataset.c;rub=false}else if(k==='rub')rub=!rub;else if(k==='undo'){const h=hist.pop();if(h){const s=new Set(h.a);h.p.l=h.p.l.filter(v=>!s.has(v)).concat(h.r).sort(byId);paintPad(h.p)}}else if(k==='clear'){const all=[...pads.values()].filter(p=>p.l.length);all.forEach(p=>{p.l=[];fitPad(p,84)});hist=[];zone.querySelectorAll('.n-tb').forEach(s=>{const a=s.querySelector('[data-all]');if(a&&!a.hidden){if([...s.querySelectorAll('.m-cv')].some(c=>!c.classList.contains('m-hid')&&pads.get(c)&&!pads.get(c).el.hidden)){if(a.textContent==='Show all')a.click();a.click()}}})}else if(k==='done')return stop1();say1()};
    document.body.append(bar);say1();const dk=document.getElementById('dock');if(dk&&dk.offsetHeight)bar.style.bottom=dk.offsetHeight+10+'px';Site&&Site.fab()}
  function stop1(){if(!on)return;on=false;C=null;document.documentElement.classList.remove('ikc');if(zone){for(const k in ev)zone.removeEventListener(k,ev[k],{capture:true});zone.removeEventListener('click',later1)}removeEventListener('resize',fit1);pads.forEach(p=>p.el.remove());pads.clear();hist=[];if(bar)bar.remove();bar=null;zone=null;Site&&Site.fab()}
  return{start:start1,stop:stop1,get on(){return on},get zone(){return zone},pads}})();

/* ---------- the places on the site where writing starts and where it is seen again ---------- */
const Site=(()=>{
  const st=document.createElement('style');st.textContent=SITECSS;document.head.append(st);
  const q=(s,r=document)=>r.querySelector(s),qa=(s,r=document)=>[...r.querySelectorAll(s)],H=()=>location.hash.replace(/^#\/?/,'').split('/').filter(Boolean),app=()=>document.getElementById('app'),esc=s=>String(s==null?'':s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c])),SL='https://samahpics20-prog.github.io/gnt-slides/';
  let L=[],TW=null,twBase='';const lecs=async()=>L.length?L:(L=await lectures()),lec=s=>L.find(l=>l.slug===s),name=s=>{const l=lec(s);return l?l.lecture:''},teamwork=()=>TW||(TW=fetch('teamwork.json').then(r=>r.json()).catch(e=>{TW=null;throw e}));
  const base=async()=>twBase||(twBase=await GNTSync.pages().catch(()=>null)||'');
  const lecOf=part=>{if(lec(part))return part;const c=L.filter(l=>part.startsWith(l.slug+'-')||l.slug.startsWith(part+'-'));return c.length?c.sort((a,b)=>b.slug.length-a.slug.length)[0].slug:''};
  const hereLec=()=>{const p=H();const s=p[0]==='x'?p[2]:p[0];return lec(s)?s:''};
  const pad2=n=>String(n).padStart(2,'0');
  /* pages of a book */
  const slideP=(id,l)=>{const m=/^s\.(.+)-s(\d+)$/.exec(id);return Store.page({id,kind:'s',lec:l||lecOf(m[1]),t:'Slide '+(+m[2]),src:SL+id.slice(2)+'.webp'})};
  const teamP=(id,l,b)=>{const m=/^t\.(.+)\.(\d+)$/.exec(id);return Store.page({id,kind:'t',lec:l||'',t:'Page '+(+m[2]),src:b?b+m[1]+'/'+m[2]+'.webp':'',hd:b?b+m[1]+'-hd/'+m[2]+'.webp':''})};
  const blankP=(l,t)=>Store.page({id:'b.'+(l||'x')+'.'+Date.now().toString(36),kind:'b',lec:l||'',t:t||''});
  const fromRec=(r,b)=>r.kind==='s'?slideP(r.id,r.lec):r.kind==='t'?teamP(r.id,r.lec,b):Store.page({id:r.id,kind:'b',lec:r.lec,t:r.t});
  const ready=P=>Promise.all(P.map(p=>p.load()));
  async function go(P,at,cfg){try{await Store.start();await ready(P)}catch(e){toast1('Your writing on one of these pages didn’t open, so nothing was changed. Try again.');return}open(P,at,cfg)}
  const toast1=t=>{if(typeof toast==='function')toast(t);else console.warn(t)};

  /* slides and teamwork: write on the page that is open */
  async function onSlides(){const sv=q('.gx-sv'),box=q('.m-vs',sv),im=qa('img',box).filter(i=>/gnt-slides\//.test(i.src));if(!im.length)return;await lecs();const at=Math.max(0,Math.min(im.length-1,Math.round(box.scrollLeft/box.clientWidth))),l=hereLec(),P=im.map(i=>slideP('s.'+/gnt-slides\/([a-z0-9-]+)\.webp/.exec(i.src)[1],l));let k=at;
    go(P,at,{hold:true,onPage:(p,i)=>{k=i},onClose:()=>{const d=box.isConnected&&box.children[k];if(d)box.scrollTo({left:k*box.clientWidth,behavior:'instant'})}})}
  async function onTeam(){const slug=H()[1],[T,b]=await Promise.all([teamwork(),base(),lecs()]);const F=(T.by[slug]||T.extra.filter(e=>e[3]===slug).map(e=>e.slice(1)));if(!F.length||!b)return toast1('The teamwork pages didn’t load. Try again.');const P=F.flatMap(f=>Array.from({length:f[3]},(_,i)=>teamP('t.'+f[2]+'.'+pad2(i+1),lec(slug)?slug:'',b)));
    const r=q('.r45'),rg=q('input[type=range]',r),at=Math.max(0,Math.min(P.length-1,(+rg.value||1)-1));let k=at;go(P,at,{hold:true,onPage:(p,i)=>{k=i},onClose:()=>{if(rg.isConnected&&+rg.value!==k+1){rg.value=k+1;rg.dispatchEvent(new Event('input',{bubbles:true}));rg.dispatchEvent(new Event('change',{bubbles:true}))}}})}

  /* the sheet at the side */
  let side=null;const SK='gnt_ink_side',land=()=>innerWidth>innerHeight*1.05;
  function place1(){if(!side)return;const r=land();let k=.5;try{k=+localStorage.getItem(SK)||.5}catch(e){}k=Math.max(.3,Math.min(.72,k));const h=document.documentElement;host.dataset.side=r?'right':'bottom';const px=Math.round((r?innerWidth:innerHeight)*k);h.style.setProperty('--ir',r?px+'px':'0px');h.style.setProperty('--ib',r?'0px':px+'px');h.classList.add('iks');h.classList.toggle('iks-r',r);host.style.inset=r?'0 0 0 auto':'auto 0 0 0';host.style.width=r?px+'px':'auto';host.style.height=r?'auto':px+'px';window.dispatchEvent(new Event('ik-resize'))}
  const topic=()=>{const s=q('#app h1.stem');if(s)return s.textContent.trim();const n=q('.n-read .n-art h1,.n-read h1,.n-read .n-hd h2');return n?n.textContent.trim():q('#app h1')?q('#app h1').textContent.trim():'Practice'};
  /* a sheet that wasn't kept isn't thrown away: it stays on this device for a week, one page back, next to the same lecture */
  const Drafts=(()=>{let db=null,n0=0;const D=()=>db||(db=new Promise((ok,no)=>{const r=indexedDB.open('gnt-ink-side',1);r.onupgradeneeded=()=>r.result.createObjectStore('d',{keyPath:'k'});r.onsuccess=()=>{r.result.onclose=()=>{db=null};ok(r.result)};r.onerror=()=>{db=null;no(r.error)}})),tx=(m,f)=>D().then(d=>new Promise((ok,no)=>{let t;try{t=d.transaction('d',m)}catch(e){db=null;return no(e)}const x=f(t.objectStore('d'));t.oncomplete=()=>ok(x&&x.result);t.onerror=t.onabort=()=>no(t.error)})),WEEK=7*864e5,T=new Map(),SOS='gnt_ink_side_sos';
    async function write(p){const u=p.who+'|',l=(PG===p?strokes:p.strokes).slice();if(p.kept||!l.length){await tx('readwrite',s=>s.delete(u+p.did));return}const d=await Pack.pack(l);if(p.kept)return;await tx('readwrite',s=>s.put({paper:p.paper,w:p.w,k:u+p.did,id:p.did,lec:p.lec||'',q:p.q,t:p.t,d,n:l.length,made:p.made,at:Date.now()}));try{const o=JSON.parse(localStorage.getItem(SOS)||'null');if(o&&o.id===p.did&&o.n<=l.length)localStorage.removeItem(SOS)}catch(e){}}
    const put=(p,now)=>{clearTimeout(T.get(p));T.delete(p);const go=()=>{T.delete(p);write(p).catch(e=>console.warn('ink sheet',e))};if(now)go();else T.set(p,setTimeout(go,300))};
    async function list(l){const u=Store.who()+'|';try{const o=JSON.parse(localStorage.getItem(SOS)||'null');if(o&&o.k.startsWith(u)){await tx('readwrite',s=>s.put(o));localStorage.removeItem(SOS)}}catch(e){}const a=await tx('readonly',s=>s.getAll(IDBKeyRange.bound(u,u+'\uffff'))),old=a.filter(r=>Date.now()-r.at>WEEK),now=a.filter(r=>Date.now()-r.at<=WEEK&&r.lec===l).sort((x,y)=>x.made-y.made);if(old.length)tx('readwrite',s=>{old.forEach(r=>s.delete(r.k))}).catch(()=>{});return now.slice(-20)}
    const hurry=p=>{const l=PG===p?strokes:p.strokes;if(!p.kept&&l.length)try{const j=JSON.stringify({paper:p.paper,w:p.w,k:p.who+'|'+p.did,id:p.did,lec:p.lec||'',q:p.q,t:p.t,d:Pack.quick(l),n:l.length,made:p.made,at:Date.now()});if(j.length<15e5)localStorage.setItem(SOS,j)}catch(e){}put(p,true)};
    return{put,list,hurry,make:p=>{p.did=p.did||Date.now().toString(36)+(n0++);p.who=Store.who();p.made=p.made||Date.now();let a=p.strokes,n=a.length;p.changed=()=>{const l=p.strokes;if(l===a&&l.length===n)return;a=l;n=l.length;p.used=true;put(p)};p.touched=()=>{if(p.strokes.length)put(p)};p.hurry=()=>hurry(p);return p}}})();
  const sheet=t=>({id:'',kind:'p',paper:'lined',w:Math.max(460,Math.min(1000,Math.round(((land()?parseFloat(host.style.width)||innerWidth/2:innerWidth)-72)/1.02))),strokes:[],ops:[],back:[],t});
  function onSide(){if(side)return close();const l=hereLec();let veil=null;side={q:topic(),l};const mk=()=>{const t=topic();return Drafts.make({...sheet(t),lec:hereLec()||l,q:q('#app article.q .ansr')?'q:'+t:'l:'+(hereLec()||l)})};side.mk=mk;
    const cover=on=>{if(!on){if(veil)veil.remove();veil=null;return}veil=document.createElement('button');veil.type='button';veil.className='ik-veil';const say1=()=>{veil.innerHTML='Covered<small>Write what you remember, then tap here to check</small>'};say1();veil.onclick=()=>{veil.classList.add('off');setTimeout(()=>{$('cover').setAttribute('aria-pressed','false')});veil.remove();veil=null};document.body.append(veil)};
    const book=[mk()];place1();open(book,0,{side:true,add:mk,cover:q('.n-read')?cover:null,
      keep:p=>{const t=String(p.t||'').slice(0,90),b=blankP(l,t);b.paper=p.paper;b.w=p.w;b.strokes=p.strokes.slice();b.changed();p.kept=true;Drafts.put(p,true);say(l?'Kept in My notes of this lecture':'Kept in My notes',2200);return true},
      onClose:()=>{if(veil)veil.remove();const n=book.filter(p=>!p.kept&&p.used&&p.strokes.length);n.forEach(p=>Drafts.put(p,true));if(n.length)toast1(n.length===1?'Your sheet isn’t in My notes. It waits here for a week: tap Write to see it again.':'Your sheets aren’t in My notes. They wait here for a week: tap Write to see them again.');side=null;const h=document.documentElement;h.classList.remove('iks','iks-r');h.style.removeProperty('--ir');h.style.removeProperty('--ib');delete host.dataset.side;host.style.cssText='position:fixed;inset:0;z-index:70';fab()}});place1();size();fab();const me=side;Drafts.list(l).then(async L=>{const old=[];for(const r of L){if(book.some(p=>p.did===r.id))continue;const s=await Pack.unpack(r.d).catch(()=>null);if(s)old.push(Drafts.make({...sheet(r.t),did:r.id,lec:r.lec,q:r.q,made:r.made,paper:r.paper||'lined',w:r.w,strokes:s}))}for(let i=0;(S||E||M)&&i<100;i++)await new Promise(r=>setTimeout(r,60));if(side!==me||BOOK!==book||!old.length)return;book.unshift(...old);AT+=old.length;frame()}).catch(e=>console.warn('ink sheet',e))}
  addEventListener('resize',()=>{place1()});
  {const g=root.getElementById('grip');let on=false;g.addEventListener('pointerdown',e=>{on=true;g.setPointerCapture(e.pointerId);e.preventDefault()});g.addEventListener('pointermove',e=>{if(!on)return;const k=land()?1-e.clientX/innerWidth:1-e.clientY/innerHeight;try{localStorage.setItem(SK,String(Math.max(.3,Math.min(.72,k))))}catch(x){}place1()});for(const t of['pointerup','pointercancel'])g.addEventListener(t,()=>{on=false})}
  function nextQuestion(){ // another question came: a clean sheet, the written one stays one page back
    if(!side)return;const t=topic();if(t===side.q)return;side.q=t;if(!PG)return;if(!strokes.length){PG.t=t;return}BOOK.push(side.mk());show1(BOOK.length-1)}

  /* the yellow button */
  let btn=null;const BETA='<i class="ik-b">beta</i>',PEN='<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.3" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m4 20 1-4.500L16.500 4a2.100 2.100 0 0 1 3 0l.5.5a2.100 2.100 0 0 1 0 3L8.500 19 4 20ZM14.500 6l3.500 3.500"/></svg>';
  const where=()=>document.documentElement.classList.contains('ospe')?'':q('.gx-sv')?'slides':q('.r45')?'team':q('.gx-sheet,.n-sheet.in,dialog[open]')?'':q('#app .n-main .n-tb')?'table':q('#app .n-read')?'notes':q('#app article.q .ansr')&&!q('#app article.q .opts,#app article.q [data-o]')?'saq':'';
  const DO={slides:onSlides,team:onTeam,table:()=>Cells.start(q('#app .n-main')),notes:onSide,saq:onSide},SAYS={slides:'Write on this slide',team:'Write on this page',table:'Write in the boxes',notes:'Write beside the notes',saq:'Write your answer'};
  function fab(){const w=!shownN()&&!Cells.on&&ok()?where():'';if(!w){if(btn)btn.remove();btn=null;return}if(!btn){btn=document.createElement('button');btn.type='button';btn.className='ik-fab';btn.innerHTML=PEN+'<span>Write</span>'+BETA;btn.onclick=()=>{const f=DO[where()];if(f)f()}}btn.setAttribute('aria-label',SAYS[w]);const top=q('.gx-sv')||document.body;if(btn.parentNode!==document.body)document.body.append(btn)}
  /* said once, on the home page */
  const NK='gnt_ink_news';let nw=null,said=false;try{said=!!localStorage.getItem(NK)}catch(e){}
  function news(){const on=!said&&ok()&&!H().length&&!document.documentElement.classList.contains('ospe')&&!q('dialog[open],.gx-sheet,.n-sheet.in')&&!shownN();if(!on){if(nw)nw.remove();nw=null;return}if(nw)return;
    nw=document.createElement('section');nw.className='ik-news';nw.setAttribute('role','status');nw.innerHTML='<span class="i">'+PEN.replace(/22/g,'26')+'</span><div><h2>Handwritten Notes added!'+BETA+'</h2><p>Tap Write on any slide, teamwork page, note, table or SAQ. Use your pen or your finger.</p><a href="#/ink">See my notes</a></div><button type="button" aria-label="Close"><svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" aria-hidden="true"><path d="M5 5l14 14M19 5 5 19"/></svg></button>';
    const end1=()=>{said=true;try{localStorage.setItem(NK,'1')}catch(e){}if(nw)nw.remove();nw=null};q('button',nw).onclick=end1;q('a',nw).addEventListener('click',end1);document.body.append(nw)}
  const ok=()=>Store.who()&&GNTInkWho(Store.who());

  /* your ink on the pictures of slides and teamwork, wherever they show */
  const idOf=s=>{let m=/gnt-slides\/([a-z0-9-]+-s\d+)\.webp/.exec(s);if(m)return's.'+m[1];m=/(?:\/t\/[^/]+|\/tw)\/([a-z0-9-]+?)(?:-hd)?\/(\d\d)\.webp/.exec(s);return m&&!/-th$/.test(m[1])?'t.'+m[1]+'.'+m[2]:''};
  const ro1=new ResizeObserver(l=>l.forEach(e=>{const c=e.target._ik;if(c)paintOn(e.target,c)}));
  const gone1=im=>{const c=im._ik;if(c){c.hl.remove();c.remove()}im._ik=null;ro1.unobserve(im)};
  function paintOn(im,c){const w=im.offsetWidth,h=im.offsetHeight;if(!w||!h||!c.l)return;const inFlow=!im.closest('.fl-p'),css=inFlow?'left:'+im.offsetLeft+'px;top:'+im.offsetTop+'px;width:'+w+'px;height:'+h+'px;border-radius:'+getComputedStyle(im).borderRadius:'left:0;top:0;width:100%;height:100%',W=Math.min(1800,Math.round(w*Math.min(3,devicePixelRatio||1)*(inFlow?1:1.6)));[[c.hl,1],[c,0]].forEach(([e,k])=>{e.style.cssText=css;e.width=W;e.height=Math.round(W*h/w);draw(e.getContext('2d'),c.l,W/1000,k)})}
  async function inkOn(im){const id=idOf(im.currentSrc||im.src||''),c=im._ik;if(!id||!Store.has(id)){if(c)gone1(im);return}const at=Store.get(id).at;if(c&&c.isConnected&&c.hl.isConnected&&c.at===at&&c.dataset.id===id)return;if(im._w===at+id)return;im._w=at+id;let l;try{l=await Store.strokesOf(id)}catch(e){im._w='';return}im._w='';if(!im.isConnected)return;let n=im._ik;if(n&&!(n.isConnected&&n.hl.isConnected)){gone1(im);n=null}if(!n){const mk=x=>{const e=document.createElement('canvas');e.className='ik-on'+x;e.setAttribute('aria-hidden','true');return e};n=mk('');n.hl=mk(' hl');const p=im.parentNode;if(getComputedStyle(p).position==='static')p.style.position='relative';let a=im;while(a.nextElementSibling&&a.nextElementSibling.tagName==='IMG')a=a.nextElementSibling;a.after(n.hl,n);im._ik=n;ro1.observe(im)}n.dataset.id=id;n.at=at;n.l=l;paintOn(im,n)}
  const marks=()=>{if(!ok())return;qa('.gx-sv img,.r45 .fl-p img,.nxt img').forEach(i=>inkOn(i))};

  /* My notes */
  const plural=(n,w)=>n+' '+w+(n===1?'':'s'),day=t=>new Date(t).toLocaleDateString('en-GB',{day:'numeric',month:'short'}),subjKey=l=>l.subject.toLowerCase().replace(/[^a-z]+/g,'-'),order=(a,b)=>(a.kind==='b'?0:a.kind==='s'?1:2)-(b.kind==='b'?0:b.kind==='s'?1:2)||(a.kind==='b'?a.made-b.made:a.id<b.id?-1:1);
  const label=r=>r.kind==='s'?'Slide '+(+/-s(\d+)$/.exec(r.id)[1])+(/-[a-z]$|-p\d$/.test(r.id.replace(/-s\d+$/,''))?' ('+r.id.slice(2).replace(/-s\d+$/,'').split('-').pop().toUpperCase()+')':''):r.kind==='t'?'Teamwork, page '+(+r.id.split('.').pop()):r.t||'Page of '+day(r.made);
  async function thumb(r,b){const el=document.createElement('button');el.type='button';el.className='ik-t';const src=r.kind==='s'?SL+r.id.slice(2)+'.webp':r.kind==='t'&&b?b+r.id.slice(2).replace(/\.(\d+)$/,'/$1')+'.webp':'';el.innerHTML='<span class="p">'+(src?'<img loading="lazy" decoding="async" alt="" src="'+esc(src)+'">':'')+'<canvas class="hl" aria-hidden="true"></canvas><canvas aria-hidden="true"></canvas></span><b>'+esc(label(r))+'</b><small>'+(r.kind==='b'&&r.t?day(r.made)+', edited ':'Edited ')+day(r.at)+'</small>';const C=qa('canvas',el);C.forEach(c=>{c.width=600;c.height=495});Store.strokesOf(r.id).then(l=>C.forEach((c,i)=>draw(c.getContext('2d'),l,600/(r.kind==='b'&&r.w||1000),i?0:1))).catch(()=>{});return el}
  const openRecs=async(R,r)=>{const b=R.some(x=>x.kind==='t')?await base():'';const l=r.lec;go(R.map(x=>fromRec(x,b)),R.indexOf(r),{add:()=>blankP(l),remove:p=>Store.remove(p.id),onClose:()=>window.route()})};
  const fresh1=l=>go([(p=>{return p})(blankP(l))],0,{add:()=>blankP(l),remove:p=>Store.remove(p.id),onClose:()=>window.route()});
  const newTile=l=>{const e=document.createElement('button');e.type='button';e.className='ik-t new';e.innerHTML='<span class="p">'+PEN.replace(/22/g,'34')+'</span><b>New page</b><small>A blank sheet</small>';e.onclick=()=>fresh1(l);return e};
  const keepWord=()=>{const s=Store.state,w=Store.waiting;return w?s==='part'?(Store.tooBig?'One page is too full for your account. It is saved on this device only: start a new page.':'Saved on this device. Your account didn’t take one page yet; it tries again by itself.'):s==='no'?'Saved on this device. Your account didn’t take it yet; it tries again by itself.':s==='off'?'Saved on this device. It goes to your account when you’re online.':'Saving to your account…':'Saved on this device and in your account.'};
  let P0=0;
  async function page1(h){const me=++P0,p=h.replace(/^#\/ink\/?/,'').split('/').filter(Boolean);await Store.start();await lecs();if(me!==P0)return;const A=app(),hue=x=>typeof hueS==='function'?hueS(x):'#0F766E',ic=x=>typeof iconS==='function'?iconS(x):'notes';
    const sub=p[0]==='s'?p[1]:'',one=!sub&&p[0]?lec(p[0]):null,S=sub?L.filter(l=>subjKey(l)===sub):[];if(p.length&&p[0]!=='other'&&!one&&!S.length){location.replace('#/');return}
    const sj=one?one.subject:S[0]?S[0].subject:'';window.page('teamwork',sj?{hue:hue(sj),icon:ic(sj)}:{});if(typeof drawMenu==='function')drawMenu(['all']);const b=await base();if(me!==P0)return;
    const back=(u,t)=>'<a class="backl" href="'+u+'">'+(typeof gi==='function'?gi('back',18):'')+esc(t)+'</a>';
    if(one){const R=Store.list(r=>r.lec===one.slug).sort(order);A.innerHTML=back('#/'+one.slug,'The lecture')+'<h1 class="pt">My notes'+BETA+'</h1><p class="sb2">'+esc(one.lecture)+'</p><div class="ikp"><section class="card" style="padding:20px"><div class="ik-g"></div></section><p class="ik-s" role="status"></p></div>';const g=q('.ik-g',A);g.append(newTile(one.slug));for(const r of R){const t=await thumb(r,b);if(me!==P0)return;t.onclick=()=>openRecs(R,r);g.append(t)}if(!R.length)q('.ik-s',A).insertAdjacentHTML('beforebegin','<p class="ik-n">Slides and teamwork pages you write on appear here too.</p>')}
    else if(sub){const by=S.map(l=>({l,R:Store.list(r=>r.lec===l.slug).sort(order)})),n=by.reduce((a,x)=>a+x.R.length,0);A.innerHTML=back('#/subject/'+sub,sj)+'<h1 class="pt">'+esc(sj)+': my notes'+BETA+'</h1><p class="sb2">'+(n?plural(n,'page')+' in '+plural(by.filter(x=>x.R.length).length,'lecture'):'Nothing written yet')+'</p><div class="ikp"></div>';const W=q('.ikp',A);for(const x of by){const s=document.createElement('section');s.className='card';s.style.padding='20px';s.innerHTML='<div class="ik-h"'+(x.R.length?'':' style="margin:0"')+'><h2>'+esc(x.l.lecture)+'</h2>'+(x.R.length?'<a href="#/ink/'+x.l.slug+'">Open</a>':'<button type="button" class="ln">New page</button>')+'</div>'+(x.R.length?'<div class="ik-g"></div>':'');W.append(s);if(!x.R.length)q('button',s).onclick=()=>fresh1(x.l.slug);for(const r of x.R){const t=await thumb(r,b);if(me!==P0)return;t.onclick=()=>openRecs(x.R,r);q('.ik-g',s).append(t)}}W.insertAdjacentHTML('beforeend','<p class="ik-s" role="status"></p>')}
    else{const R=Store.list(),by=new Map();R.forEach(r=>{const k=lec(r.lec)?lec(r.lec).subject:'';by.set(k,(by.get(k)||[]).concat(r))});const other=(by.get('')||[]).sort(order);A.innerHTML=back('#/all','Lectures')+'<h1 class="pt">My notes'+BETA+'</h1><p class="sb2">'+(R.length?plural(R.length,'page'):'Nothing written yet')+'</p><div class="ikp">'+(R.length?'':'<section class="card" style="padding:20px"><div class="ik-h"><h2>Where you can write</h2></div><ul class="ik-w1"><li><b>Slides and teamwork</b> Open one, tap Write, and write on the page itself.</li><li><b>Notes and SAQs</b> A sheet opens beside them. Tap Keep to save it.</li><li><b>Tables</b> Write in the covered boxes, then check. These aren’t saved.</li></ul></section>')+'<div class="rows"></div></div>';const rows=q('.rows',A);[...new Set(L.map(l=>l.subject))].forEach(s=>{const n=(by.get(s)||[]).length;rows.insertAdjacentHTML('beforeend','<a href="#/ink/s/'+subjKey({subject:s})+'"><span class="tile">'+(typeof gi==='function'?gi(ic(s),22):'')+'</span><span class="tx"><b>'+esc(s)+'</b><small>'+(n?plural(n,'page'):'No pages yet')+'</small></span>'+(typeof gi==='function'?gi('next',18):'')+'</a>')});const s=document.createElement('section');s.className='card';s.style.padding='20px';s.innerHTML='<div class="ik-h"><h2>Not in a lecture</h2></div><div class="ik-g"></div>';q('.ikp',A).append(s);const g=q('.ik-g',s);g.append(newTile(''));for(const r of other){const t=await thumb(r,b);if(me!==P0)return;t.onclick=()=>openRecs(other,r);g.append(t)}q('.ikp',A).insertAdjacentHTML('beforeend','<p class="ik-s" role="status"></p>')}
    line()}
  const line=()=>{const e=q('#app .ikp .ik-s');if(e)e.textContent=keepWord()};
  /* the rows that lead there, on a lecture's and a subject's page */
  function rows1(){if(!ok())return;const p=H(),sj=p[0]==='subject'&&p[1]?p[1]:'',l=!sj&&(p.length===1||p.length===2&&p[1]==='saq')&&lec(p[0]);const R=sj?q('#pside .rows'):l?q('#app .side .rows'):null;if(!R)return;const href=sj?'#/ink/s/'+sj:'#/ink/'+p[0],n=Store.list(r=>sj?lec(r.lec)&&subjKey(lec(r.lec))===sj:r.lec===p[0]).length;if(sj&&!L.some(x=>subjKey(x)===sj))return;const t=n?plural(n,'page')+(sj?' of your own writing':''):sj?'What you write in each lecture':'Write on blank pages and slides';let a=q('.ik-row',R);if(!a){a=document.createElement('a');a.className='ik-row';const nm=sj?L.find(x=>subjKey(x)===sj).subject+' my notes':'My notes';a.innerHTML='<span class="tile" style="background:#FFC629;color:#0B2F2B">'+PEN+'</span><span class="tx"><b>'+esc(nm)+BETA+'</b><small></small></span>'+(typeof gi==='function'?gi('next',17):'');const c=q('[data-w=claude],[href*="claude.ai"]',R);if(c&&c.parentNode===R)R.insertBefore(a,c);else R.append(a)}if(a.getAttribute('href')!==href)a.setAttribute('href',href);const s=q('small',a);if(s.textContent!==t)s.textContent=t}
  let tk=0;const look=()=>{if(tk)return;tk=setTimeout(()=>{tk=0;if(Cells.on&&(!Cells.zone||!Cells.zone.isConnected))Cells.stop();if(side&&!where()&&!q('#app .n-read,#app article.q'))close();fab();news();rows1();marks();nextQuestion()},60)};
  new MutationObserver(l=>{if(l.every(m=>m.target===btn||m.target.closest&&m.target.closest('.ik-bar,.ik-w,.ikp,.ik-news,#gntink')))return;look()}).observe(document.body,{childList:true,subtree:true,attributes:true,attributeFilter:['src','class','open']});
  Store.on(()=>{look();line()});addEventListener('hashchange',()=>{if(shownN()&&!side){HS=0;close(true)}look()});
  async function begin0(){await lecs().catch(()=>{});await Store.start();look()}begin0();
  return{fab,page:page1,look,start:begin0}})();
return{back:onBack,page:Site.page,store:Store,cells:Cells,Pack,open,close,draw,get shown(){return shownN()},get live(){return S},get strokes(){return strokes},get book(){return BOOK},get at(){return AT},view,O,sz,cols,set,get scr(){return scr===LOW?'low':'normal'},NORMAL,LOW,root,host};

})();
