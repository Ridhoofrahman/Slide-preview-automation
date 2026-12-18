// MenuSelect: every <select> in the page opens a Builder DS Menu instead of the system popup (Uda, 15 Dec 2026).
// The <select> stays the field: its look, label, value, validation and change events are untouched. Only its popup is
// replaced: a press or an opening key is intercepted and a menu is built from the select's options at that moment.
// Optgroups become headers with a divider between groups; options with value "" (placeholders) and hidden options are
// left out; disabled options show greyed. A long list (more than 15 options), or a select with data-search, gets a
// search field on top (placeholder = data-search or "Search"; empty text = data-empty or "No results").
// An option's data-label is shown in the menu instead of its text (e.g. the designer picker: "Name" in the menu,
// "Name_Team" in the field). An option's data-sub adds a caption line under it (two-line item with a check when chosen).
// An option's data-kicker / data-stat make a deck item (add-in deck question, 18 Dec 2026): a small line over the label and a
// status on the right (data-stat, data-stat2 under it, data-tone ok / wait).
// Opt out with data-native.
(function () {
  const CSS = `
  .ms-menu { position: fixed; z-index: 2147483000; box-sizing: border-box; min-width: 120px; max-width: 320px; display: flex; flex-direction: column; gap: 4px; padding: 4px; background: #FFFFFF; border: 1px solid #DDE4EE; border-radius: 8px; box-shadow: var(--sh-m, 0 4px 6px -2px rgba(163,173,194,.12), 0 10px 16px -3px rgba(163,173,194,.16)); font-family: inherit; font-size: 14px; line-height: 20px; color: #454C63; text-align: left; }
  .ms-qbox { position: relative; flex: none; }
  .ms-menu input.ms-q { box-sizing: border-box; width: 100%; height: 36px; margin: 0; padding: 8px 36px 8px 8px; border: 1px solid #DDE4EE; border-radius: 4px; background: #FFFFFF; font: inherit; font-size: 14px; line-height: 20px; color: #454C63; box-shadow: none; }   /* radii/s: the menu's 8 minus its 4px padding */
  .ms-menu input.ms-q::placeholder { color: #A3ADC2; opacity: 1; }
  .ms-menu input.ms-q:focus { outline: none; border-color: #3D66F5; box-shadow: 0 0 0 1px #3D66F5; }
  .ms-q::-webkit-search-cancel-button { display: none; }
  .ms-qx { position: absolute; top: 6px; right: 6px; width: 24px; height: 24px; padding: 0; border: 0; border-radius: 6px; background: none; color: #5C6480; cursor: pointer; display: grid; place-items: center; }
  .ms-qx[hidden] { display: none; }
  .ms-qx:hover { background: #F7F9FC; color: #1A1F2E; }
  .ms-qx svg { width: 16px; height: 16px; display: block; }
  .ms-list { flex: 1 1 auto; min-height: 0; overflow-y: auto; display: flex; flex-direction: column; gap: 4px; }
  .ms-grp { display: flex; flex-direction: column; }
  .ms-head { padding: 8px; font-weight: 500; color: #454C63; white-space: nowrap; }
  .ms-item { flex: none; box-sizing: border-box; min-height: 38px; display: flex; align-items: center; padding: 8px; border-radius: 8px; color: #454C63; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; cursor: pointer; }
  .ms-item.act { background: #F7F9FC; color: #2557D4; font-weight: 500; }
  .ms-item.on { color: #2557D4; font-weight: 500; }
  .ms-item.off { color: #A3ADC2; cursor: default; }
  .ms-div { flex: none; height: 1px; margin: 0 4px; background: #EEF2F8; }
  .ms-empty { margin: 0; padding: 8px; color: #6A7389; }
  .ms-item.two { gap: 8px; padding: 8px 10px; border-radius: 6px; white-space: normal; }
  .ms-item.two .ms-t { flex: 1; min-width: 0; display: flex; flex-direction: column; gap: 2px; }
  .ms-item.two .ms-t b { font-weight: 500; font-size: 14px; line-height: 18px; color: #1B212C; }
  .ms-item.two .ms-t span { font-size: 12px; line-height: 16px; color: #6A7389; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
  .ms-item.two.act, .ms-item.two.on { background: #EEF2F8; font-weight: 400; }
  .ms-item.two svg { flex: none; width: 16px; height: 16px; }
  .ms-item.deck { gap: 8px; padding: 8px 10px; border-radius: 6px; white-space: normal; }
  .ms-item.deck .ms-t { flex: 1; min-width: 0; display: flex; flex-direction: column; gap: 2px; }
  .ms-item.deck .ms-t span { font-size: 12px; line-height: 16px; color: #6A7389; }
  .ms-item.deck .ms-t b { font-weight: 400; font-size: 14px; line-height: 20px; color: #454C63; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
  .ms-item.deck .ms-s { flex: none; display: flex; flex-direction: column; align-items: flex-end; color: #454C63; }
  .ms-item.deck .ms-s b { font-weight: 500; font-size: 12px; line-height: normal; }
  .ms-item.deck .ms-s span { font-size: 10px; line-height: 12px; letter-spacing: .4px; }
  .ms-item.deck .ms-s.reg { color: #6A7389; }
  .ms-item.deck .ms-s.reg b { font-weight: 400; }   /* text/caption, like "Deck N" */   /* data-tone "reg": plain text (slide count in the add-in deck question) */
  .ms-item.deck .ms-s.ok { color: #0C7F49; }
  .ms-item.deck .ms-s.wait { color: #B87800; }
  .ms-item.deck.act, .ms-item.deck.on { background: #EEF2F8; font-weight: 400; }`;
  // Deck items (option data-kicker, Figma 1876:4202): "Deck 1" over the deck name, a status on the right (data-stat over
  // data-stat2, data-tone "ok" green / "wait" yellow)
  // Two-line items (option data-sub, e.g. the deck menu, Figma 1863:15742): title + a caption line, check on the chosen one
  const CHECK = '<svg viewBox="0 0 16 16" fill="none" aria-hidden="true"><path d="M3.5 8.5L6.5 11.5L12.5 4.5" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" stroke="#2557D4"/></svg>';
  // Builder DS Icon/regular/xmark
  const XMARK = '<svg viewBox="0 0 20 20" fill="none" aria-hidden="true"><g transform="translate(3 3)"><path d="M13.8088 0.966775L7.83745 6.98632L13.8088 13.0059C14.0637 13.2248 14.0637 13.5896 13.8088 13.8085C13.5904 14.0638 13.2263 14.0638 13.0078 13.8085L7 7.82541L0.992198 13.8085C0.773732 14.0638 0.409623 14.0638 0.191157 13.8085C-0.0637191 13.5896 -0.0637191 13.2248 0.191157 13.0059L6.16255 6.98632L0.191157 0.966775C-0.0637191 0.747883 -0.0637191 0.383062 0.191157 0.164169C0.409623 -0.0547231 0.773732 -0.0547231 0.992198 0.164169L7 6.14723L13.0078 0.164169C13.2263 -0.0547231 13.5904 -0.0547231 13.8088 0.164169C14.0637 0.383062 14.0637 0.747883 13.8088 0.966775Z" fill="currentColor"/></g></svg>';
  const fold = (t) => String(t || "").normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase();
  const M = { menu: null, sel: null, q: null, items: [], act: -1, n: 0 };
  const isMenuSelect = (t) => t instanceof HTMLSelectElement && !t.multiple && !(t.size > 1) && !t.disabled && !("native" in t.dataset);

  function close(refocus) {
    if (!M.menu) return;
    const sel = M.sel;
    M.menu.remove(); sel.classList.remove("ms-open"); sel.setAttribute("aria-expanded", "false"); sel.removeAttribute("aria-activedescendant");
    document.removeEventListener("pointerdown", outside, true); window.removeEventListener("resize", onWin); document.removeEventListener("scroll", onScroll, true);
    Object.assign(M, { menu: null, sel: null, q: null, items: [], act: -1 });
    if (refocus) sel.focus({ preventScroll: true });
  }
  const onWin = () => close();
  const onScroll = (e) => { if (M.menu && !M.menu.contains(e.target)) close(); };
  function outside(e) { if (M.menu && !e.composedPath().some((n) => n === M.menu || n === M.sel)) close(); }
  function activate(i) {
    M.items.forEach((x, k) => x.classList.toggle("act", k === i)); M.act = i;
    const owner = M.q || M.sel;
    if (i >= 0) { M.items[i].scrollIntoView({ block: "nearest" }); owner.setAttribute("aria-activedescendant", M.items[i].id); } else owner.removeAttribute("aria-activedescendant");
  }
  function pick(i) {
    const it = M.items[i]; if (!it) return;
    const sel = M.sel, changed = sel.value !== it.dataset.v;
    sel.value = it.dataset.v; close(true);
    if (changed) { sel.dispatchEvent(new Event("input", { bubbles: true })); sel.dispatchEvent(new Event("change", { bubbles: true })); }
  }
  function move(d) {
    const n = M.items.length; if (!n) return;
    let i = M.act;
    for (let k = 0; k < n; k++) { i = i < 0 ? (d > 0 ? 0 : n - 1) : Math.min(n - 1, Math.max(0, i + d)); if (!M.items[i].classList.contains("off")) break; if (i === 0 || i === n - 1) { i = M.act; break; } }
    activate(i);
  }
  function edge(last) { const ok = M.items.map((x, i) => (x.classList.contains("off") ? -1 : i)).filter((i) => i >= 0); if (ok.length) activate(last ? ok[ok.length - 1] : ok[0]); }

  // The select's options as groups: [{title, opts: [{v, text, off, on}]}]
  function groupsOf(sel) {
    const out = []; let loose = null;
    const add = (o, g) => { if (o.value === "" || o.hidden) return; g.opts.push({ v: o.value, text: o.dataset.label || o.textContent, sub: o.dataset.sub || "", kicker: o.dataset.kicker || "", stat: o.dataset.stat || "", stat2: o.dataset.stat2 || "", tone: o.dataset.tone || "", off: o.disabled || (o.parentNode && o.parentNode.disabled), on: o.selected && sel.value === o.value }); };
    [...sel.children].forEach((c) => {
      if (c.tagName === "OPTGROUP") { loose = null; const g = { title: c.label, opts: [] }; [...c.children].forEach((o) => add(o, g)); if (g.opts.length) out.push(g); }
      else if (c.tagName === "OPTION") { if (!loose) { loose = { title: "", opts: [] }; out.push(loose); } add(c, loose); }
    });
    return out.filter((g) => g.opts.length);
  }

  function open(sel, typed) {
    close();
    const groups = groupsOf(sel); const count = groups.reduce((n, g) => n + g.opts.length, 0);
    if (!count) return;
    const id = "msMenu" + ++M.n;
    const m = document.createElement("div"); m.className = "ms-menu"; m.id = id;
    const list = document.createElement("div"); list.className = "ms-list"; list.id = id + "L"; list.setAttribute("role", "listbox");
    const lab = sel.getAttribute("aria-label") || (sel.labels && sel.labels[0] ? sel.labels[0].textContent.trim() : "");
    if (lab) list.setAttribute("aria-label", lab);
    let q = null, qx = null;
    if (count > 15 || "search" in sel.dataset) {
      q = document.createElement("input"); q.className = "ms-q"; q.type = "search"; q.placeholder = sel.dataset.search || "Search"; q.autocomplete = "off"; q.spellcheck = false;
      q.setAttribute("role", "combobox"); q.setAttribute("aria-label", q.placeholder); q.setAttribute("aria-controls", list.id); q.setAttribute("aria-expanded", "true");
      qx = document.createElement("button"); qx.type = "button"; qx.className = "ms-qx"; qx.tabIndex = -1; qx.setAttribute("aria-label", "Clear search"); qx.innerHTML = XMARK; qx.hidden = true;
      qx.onpointerdown = (e) => e.preventDefault(); qx.onclick = () => { q.value = ""; paint(); q.focus(); };
      const qb = document.createElement("div"); qb.className = "ms-qbox"; qb.append(q, qx); m.append(qb);
    } else sel.setAttribute("aria-controls", list.id);
    m.append(list);
    // Clicks in the menu stay in the menu: a popover around the select (e.g. the panel's "Sent as") must not see them as outside clicks
    m.addEventListener("click", (e) => e.stopPropagation());
    const paint = () => {
      const f = q ? fold(q.value.trim()) : ""; list.innerHTML = ""; if (qx) qx.hidden = !q.value; const items = []; let shown = 0;
      groups.forEach((g, k) => {
        // a match on the group's name keeps the whole group
        const opts = !f || fold(g.title).includes(f) ? g.opts : g.opts.filter((o) => fold(o.text).includes(f));
        if (!opts.length) return;
        if (shown++) { const d = document.createElement("div"); d.className = "ms-div"; list.append(d); }
        const box = document.createElement("div"); box.className = "ms-grp"; box.setAttribute("role", "group");
        if (g.title) { const h = document.createElement("div"); h.className = "ms-head"; h.id = id + "H" + k; h.textContent = g.title; box.setAttribute("aria-labelledby", h.id); box.append(h); }
        opts.forEach((o) => {
          const it = document.createElement("div"); it.className = "ms-item" + (o.on ? " on" : "") + (o.off ? " off" : ""); it.textContent = o.text; it.title = o.text;
          if (o.kicker || o.stat) {
            it.classList.add("deck"); it.textContent = "";
            const t = document.createElement("span"); t.className = "ms-t"; const b = document.createElement("b"); b.textContent = o.text; if (o.kicker) { const k = document.createElement("span"); k.textContent = o.kicker; t.append(k); } t.append(b); it.append(t);
            if (o.stat) { const s2 = document.createElement("span"); s2.className = "ms-s" + (o.tone ? " " + o.tone : ""); const sb = document.createElement("b"); sb.textContent = o.stat; s2.append(sb); if (o.stat2) { const ss = document.createElement("span"); ss.textContent = o.stat2; s2.append(ss); } it.append(s2); }
            it.title = (o.kicker ? o.kicker + " \u00B7 " : "") + o.text;
          } else if (o.sub) { it.classList.add("two"); it.textContent = ""; const t = document.createElement("span"); t.className = "ms-t"; const b = document.createElement("b"); b.textContent = o.text; const sp = document.createElement("span"); sp.textContent = o.sub; t.append(b, sp); it.append(t); it.title = o.text + " \u00B7 " + o.sub; if (o.on) it.insertAdjacentHTML("beforeend", CHECK); }
          it.id = id + "O" + items.length; it.dataset.v = o.v; it.setAttribute("role", "option"); it.setAttribute("aria-selected", o.on ? "true" : "false"); if (o.off) it.setAttribute("aria-disabled", "true");
          box.append(it); items.push(it);
        });
        list.append(box);
      });
      if (!items.length) { const p = document.createElement("p"); p.className = "ms-empty"; p.textContent = sel.dataset.empty || "No results"; list.append(p); }
      items.forEach((it, i) => { it.onpointerdown = (e) => e.preventDefault(); if (it.classList.contains("off")) return; it.onpointerenter = () => activate(i); it.onclick = () => pick(i); });
      M.items = items;
      const cur = items.findIndex((it) => it.classList.contains("on"));
      if (f) { M.act = -1; move(1); } else if (cur >= 0) activate(cur); else { M.act = -1; move(1); }
    };
    // In the open dialog (top layer) when there is one; fixed under the field, above it when there's no room below
    (sel.closest("dialog[open]") || document.body).append(m);
    const r = sel.getBoundingClientRect(), below = innerHeight - r.bottom - 12, above = r.top - 12, up = below < 240 && above > below;
    m.style.left = Math.max(8, Math.min(r.left, innerWidth - 8 - Math.max(r.width, 120))) + "px";
    m.style.width = Math.min(Math.max(r.width, sel.dataset.menuWidth ? +sel.dataset.menuWidth : 0), innerWidth - 16) + "px";
    m.style.maxHeight = Math.max(120, Math.min(400, up ? above : below)) + "px";
    if (up) m.style.bottom = innerHeight - r.top + 4 + "px"; else m.style.top = r.bottom + 4 + "px";
    Object.assign(M, { menu: m, sel, q });
    sel.classList.add("ms-open"); sel.setAttribute("aria-expanded", "true");
    if (q) {
      q.oninput = paint;
      q.onkeydown = (e) => {
        const k = e.key;
        if (k === "ArrowDown") { e.preventDefault(); move(1); }
        else if (k === "ArrowUp") { e.preventDefault(); move(-1); }
        else if (k === "Enter") { e.preventDefault(); if (M.act >= 0) pick(M.act); }
        else if (k === "Escape") { e.preventDefault(); e.stopImmediatePropagation(); if (q.value) { q.value = ""; paint(); } else close(true); }
        else if (k === "Tab") close();
      };
      if (typed) q.value = typed;
      paint(); q.focus({ preventScroll: true });
    } else paint();
    document.addEventListener("pointerdown", outside, true); window.addEventListener("resize", onWin); document.addEventListener("scroll", onScroll, true);
  }

  // A press on a select opens the menu (and keeps the system popup closed); a second press closes it
  document.addEventListener("mousedown", (e) => {
    const t = e.target; if (!isMenuSelect(t) || e.button !== 0) return;
    e.preventDefault(); t.focus({ preventScroll: true });
    if (M.sel === t) close(); else open(t);
  }, true);
  // Keys on a closed select open the menu; on an open one without search they drive it (the focus stays on the select)
  document.addEventListener("keydown", (e) => {
    const t = e.target; if (!isMenuSelect(t)) return;
    const k = e.key, openNow = M.sel === t;
    if (!openNow) {
      if (k === "ArrowDown" || k === "ArrowUp" || k === "Enter" || k === " " || (k === "F4")) { e.preventDefault(); open(t); }
      else if (k.length === 1 && !e.metaKey && !e.ctrlKey && !e.altKey) { e.preventDefault(); open(t, k); if (!M.q) typeahead(k); }
      return;
    }
    if (k === "ArrowDown") { e.preventDefault(); move(1); }
    else if (k === "ArrowUp") { e.preventDefault(); move(-1); }
    else if (k === "Home" || k === "End") { e.preventDefault(); edge(k === "End"); }
    else if (k === "Enter" || k === " ") { e.preventDefault(); if (M.act >= 0) pick(M.act); }
    else if (k === "Escape") { e.preventDefault(); e.stopImmediatePropagation(); close(true); }
    else if (k === "Tab") close();
    else if (k.length === 1 && !e.metaKey && !e.ctrlKey && !e.altKey) { e.preventDefault(); typeahead(k); }
  }, true);
  // Without search: a letter jumps to the next item starting with it
  function typeahead(ch) {
    const c = fold(ch), n = M.items.length;
    for (let k = 1; k <= n; k++) { const i = (Math.max(M.act, -1) + k) % n; const it = M.items[i]; if (!it.classList.contains("off") && fold(it.textContent).startsWith(c)) { activate(i); return; } }
  }

  function addStyle() { if (document.getElementById("msStyle")) return; const s = document.createElement("style"); s.id = "msStyle"; s.textContent = CSS; (document.head || document.documentElement).append(s); }
  if (document.head) addStyle(); else document.addEventListener("DOMContentLoaded", addStyle);
  window.MenuSelect = { close, isOpen: () => !!M.menu, open };
})();
