/* Customer comments on compile (v2.91; spike: lab/comments, 4 Dec 2026). Lazy-loaded by panel.html.
   Compile replaces slide N by inserting the designer's slide and deleting the old one; PowerPoint keeps comments that are inside
   the inserted file, so the old slide's comments are read from the open file and put into the designer's one-slide file first.
   Modern comments (Microsoft 365): ppt/comments/modernComment_<sldId hex>_<creationId hex>.xml, linked from the slide's
   rels (REL.modern) and from <p188:commentRel r:id> in the slide's extLst; authors in ppt/authors.xml (linked from the
   presentation). Each comment names its slide (<pc:sldMk cId sldId>) and maybe a shape (<ac:spMk>) or text (<ac:txMk>).
   Legacy comments: ppt/comments/commentN.xml (slide rels, REL.legacy) + ppt/commentAuthors.xml (author ids are numbers).
   Everything is copied from the source file as it is; only ids, slide monikers and anchors are rewritten. */
(function (root) {
  const REL = {
    modern: "http://schemas.microsoft.com/office/2018/10/relationships/comments",
    authors: "http://schemas.microsoft.com/office/2018/10/relationships/authors",
    legacy: "http://schemas.openxmlformats.org/officeDocument/2006/relationships/comments",
    legacyAuthors: "http://schemas.openxmlformats.org/officeDocument/2006/relationships/commentAuthors",
    slide: "http://schemas.openxmlformats.org/officeDocument/2006/relationships/slide",
  };
  const CT = {
    modern: "application/vnd.ms-powerpoint.comments+xml",
    authors: "application/vnd.ms-powerpoint.authors+xml",
    legacy: "application/vnd.openxmlformats-officedocument.presentationml.comments+xml",
    legacyAuthors: "application/vnd.openxmlformats-officedocument.presentationml.commentAuthors+xml",
  };
  const COMMENT_EXT = "{6950BFC3-D8DA-4A85-94F7-54DA5524770B}";   // <p:ext> that holds <p188:commentRel>
  const P188 = "http://schemas.microsoft.com/office/powerpoint/2018/8/main";
  const PC = "http://schemas.microsoft.com/office/powerpoint/2013/main/command";

  const attr = (tag, a) => ((tag || "").match(new RegExp("\\s" + a + '="([^"]*)"')) || [])[1];
  const esc = (s) => String(s).replace(/&/g, "&amp;").replace(/"/g, "&quot;").replace(/</g, "&lt;");
  const dir = (p) => p.slice(0, p.lastIndexOf("/") + 1);
  const relsOf = (p) => dir(p) + "_rels/" + p.slice(p.lastIndexOf("/") + 1) + ".rels";
  function resolve(base, target) {
    if (target.startsWith("/")) return target.slice(1);
    const out = dir(base).split("/").filter(Boolean);
    for (const s of target.split("/")) { if (s === "..") out.pop(); else if (s && s !== ".") out.push(s); }
    return out.join("/");
  }
  function relTarget(from, to) {   // relative path from part `from` to part `to`
    const a = dir(from).split("/").filter(Boolean), b = to.split("/");
    let i = 0; while (i < a.length && i < b.length - 1 && a[i] === b[i]) i++;
    return "../".repeat(a.length - i) + b.slice(i).join("/");
  }
  // PowerPoint never writes folder entries in the zip; JSZip would add them
  const put = (zip, p, data) => zip.file(p, data, { createFolders: false });
  const text = async (zip, p) => { const f = zip.file(p); return f ? f.async("string") : null; };
  function parseRels(xml) {
    return [...String(xml || "").matchAll(/<Relationship\b[^>]*\/?>/g)].map((m) => ({ raw: m[0], id: attr(m[0], "Id"), type: attr(m[0], "Type"), target: attr(m[0], "Target"), mode: attr(m[0], "TargetMode") }));
  }
  const emptyRels = '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>\n<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships"></Relationships>';
  function addRel(xml, type, target) {
    xml = xml || emptyRels;
    const ids = new Set(parseRels(xml).map((r) => r.id)); let n = 1; while (ids.has("rId" + n)) n++;
    const id = "rId" + n;
    return { xml: xml.replace("</Relationships>", '<Relationship Id="' + id + '" Type="' + type + '" Target="' + esc(target) + '"/></Relationships>'), id };
  }
  const dropRels = (xml, ids) => xml.replace(/<Relationship\b[^>]*\/?>/g, (m) => (ids.includes(attr(m, "Id")) ? "" : m));
  function ctOverride(ct, part, type) {
    const pn = "/" + part;
    if (ct.includes('PartName="' + pn + '"')) return ct;
    return ct.replace("</Types>", '<Override PartName="' + pn + '" ContentType="' + type + '"/></Types>');
  }
  const ctDrop = (ct, part) => ct.replace(new RegExp('<Override PartName="/' + part.replace(/[.*+?^${}()|[\]\\]/g, "\\$&") + '"[^>]*/>'), "");

  // Slides in presentation order: {sldId, rid, path, creationId, officeId ("sldId#creationId", as Office.js shows it)}
  async function slides(zip) {
    const pres = await text(zip, "ppt/presentation.xml"), rels = parseRels(await text(zip, "ppt/_rels/presentation.xml.rels"));
    const out = [];
    for (const m of pres.matchAll(/<p:sldId\b[^>]*\/?>/g)) {
      const sldId = attr(m[0], "id"), rid = attr(m[0], "r:id"), r = rels.find((x) => x.id === rid);
      if (!r) continue;
      const path = resolve("ppt/presentation.xml", r.target), xml = await text(zip, path);
      const creationId = attr(((xml || "").match(/<p14:creationId\b[^>]*\/?>/) || [])[0], "val") || "";
      out.push({ sldId, rid, path, creationId, officeId: sldId + "#" + creationId });
    }
    return out;
  }

  // {sldId: slide part path}, from presentation.xml and its rels only (no slide is read)
  async function slidePaths(zip) {
    const pres = await text(zip, "ppt/presentation.xml"), rels = parseRels(await text(zip, "ppt/_rels/presentation.xml.rels")), out = {};
    for (const m of (pres || "").matchAll(/<p:sldId\b[^>]*\/?>/g)) {
      const r = rels.find((x) => x.id === attr(m[0], "r:id")); if (r) out[attr(m[0], "id")] = resolve("ppt/presentation.xml", r.target);
    }
    return out;
  }
  // Does this slide have comments? (reads only its rels)
  async function hasComments(zip, slidePath) {
    return parseRels(await text(zip, relsOf(slidePath))).some((r) => r.type === REL.modern || r.type === REL.legacy);
  }
  // Give a slide another sldId in presentation.xml (v2.96, pilot #354830): the comments then name a slide that exists in this
  // file. PowerPoint for Windows refused (InvalidArgument) a one-slide file whose comments named a slide id it didn't have.
  async function setSlideId(zip, slidePath, sid) {
    const s = (await slides(zip)).find((x) => x.path === slidePath);
    if (!s || !/^\d+$/.test(String(sid)) || +sid < 256 || +sid > 2147483647) return false;
    const pres = await text(zip, "ppt/presentation.xml");
    put(zip, "ppt/presentation.xml", pres.replace(/<p:sldId\b[^>]*\/?>/g, (m) => (attr(m, "r:id") === s.rid ? m.replace(/(\sid=")\d+(")/, "$1" + sid + "$2") : m)));
    return true;
  }
  // Give a slide a new p14:creationId (PowerPoint keeps it when the slide is inserted, and modern comments name it)
  async function setCreationId(zip, slidePath, cid) {
    let xml = await text(zip, slidePath);
    xml = /<p14:creationId\b/.test(xml) ? xml.replace(/(<p14:creationId\b[^>]*\bval=")\d+(")/, "$1" + cid + "$2")
      : /<\/p:spTree>\s*<p:extLst>/.test(xml) ? xml.replace(/(<\/p:spTree>\s*<p:extLst>)/, '$1<p:ext uri="{BB962C8B-B14F-4D97-AF65-F5344CB8AC3E}"><p14:creationId xmlns:p14="http://schemas.microsoft.com/office/powerpoint/2010/main" val="' + cid + '"/></p:ext>')
      : xml.replace("</p:spTree>", '</p:spTree><p:extLst><p:ext uri="{BB962C8B-B14F-4D97-AF65-F5344CB8AC3E}"><p14:creationId xmlns:p14="http://schemas.microsoft.com/office/powerpoint/2010/main" val="' + cid + '"/></p:ext></p:extLst>');
    put(zip, slidePath, xml);
  }

  // The comments of one slide, as a portable bundle (only the authors those comments use)
  async function readSlideComments(zip, slidePath) {
    const rels = parseRels(await text(zip, relsOf(slidePath)));
    const b = { modern: [], legacy: null, authors: [], legacyAuthors: [] };
    const modernIds = new Set(), legacyIds = new Set();
    for (const r of rels) {
      if (r.mode === "External") continue;
      const p = resolve(slidePath, r.target);
      if (r.type === REL.modern) {
        const xml = await text(zip, p); if (!xml) continue;
        b.modern.push({ path: p, xml });
        for (const m of xml.matchAll(/\sauthorId="([^"]+)"/g)) modernIds.add(m[1]);
      } else if (r.type === REL.legacy) {
        const xml = await text(zip, p); if (!xml) continue;
        b.legacy = { path: p, xml };
        for (const m of xml.matchAll(/<p:cm\b[^>]*>/g)) legacyIds.add(attr(m[0], "authorId"));
      }
    }
    if (modernIds.size) {
      const a = await text(zip, await authorsPath(zip)) || "";
      b.authors = [...a.matchAll(/<p188:author\b[^>]*?(?:\/>|>[\s\S]*?<\/p188:author>)/g)].map((m) => m[0]).filter((x) => modernIds.has(attr(x, "id")));
    }
    if (legacyIds.size) {
      const a = await text(zip, "ppt/commentAuthors.xml") || "";
      b.legacyAuthors = [...a.matchAll(/<p:cmAuthor\b[^>]*?(?:\/>|>[\s\S]*?<\/p:cmAuthor>)/g)].map((m) => m[0]).filter((x) => legacyIds.has(attr(x, "id")));
    }
    b.summary = summarize(b);
    b.oldXml = (b.modern.length && (await text(zip, slidePath))) || "";   // where its shapes were (markers for comments that fall back)
    return b;
  }
  async function authorsPath(zip) {
    const r = parseRels(await text(zip, "ppt/_rels/presentation.xml.rels")).find((x) => x.type === REL.authors);
    return r ? resolve("ppt/presentation.xml", r.target) : "ppt/authors.xml";
  }
  function summarize(b) {
    const s = { threads: 0, replies: 0, resolved: 0, anchoredShape: 0, anchoredText: 0, legacy: 0, authors: [] };
    for (const m of b.modern) {
      for (const cm of m.xml.matchAll(/<p188:cm\b[^>]*>[\s\S]*?<\/p188:cm>/g)) {
        s.threads++;
        if (/\sstatus="(resolved|closed)"/.test(cm[0].match(/<p188:cm\b[^>]*>/)[0])) s.resolved++;
        s.replies += (cm[0].match(/<p188:reply\b/g) || []).length;
        if (/<ac:txMk\b/.test(cm[0])) s.anchoredText++; else if (/<ac:spMk\b/.test(cm[0])) s.anchoredShape++;
      }
    }
    if (b.legacy) s.legacy = (b.legacy.xml.match(/<p:cm\b/g) || []).length;
    s.authors = b.authors.map((a) => attr(a, "name")).concat(b.legacyAuthors.map((a) => attr(a, "name")));
    return s;
  }

  // Remove every comment of one slide (rels, parts, content types, commentRel ext). Authors stay (harmless).
  async function stripSlide(zip, slidePath) {
    const rp = relsOf(slidePath), relsXml = await text(zip, rp); if (!relsXml) return 0;
    const gone = parseRels(relsXml).filter((r) => r.type === REL.modern || r.type === REL.legacy);
    if (!gone.length) return 0;
    let ct = await text(zip, "[Content_Types].xml");
    for (const r of gone) { const p = resolve(slidePath, r.target); zip.remove(p); ct = ctDrop(ct, p); }
    put(zip, "[Content_Types].xml", ct);
    put(zip, rp, dropRels(relsXml, gone.map((r) => r.id)));
    put(zip, slidePath, removeCommentExt(await text(zip, slidePath)));
    return gone.length;
  }
  async function stripAll(zip) { let n = 0; for (const s of await slides(zip)) n += await stripSlide(zip, s.path); return n; }
  function removeCommentExt(xml) {
    xml = xml.replace(new RegExp('<p:ext uri="' + COMMENT_EXT.replace(/[{}]/g, "\\$&") + '">[\\s\\S]*?</p:ext>'), "");
    // an emptied slide-level extLst (last child of p:sld) goes too
    return xml.replace(/<p:extLst>\s*<\/p:extLst>(\s*<\/p:sld>)/, "$1");
  }
  function setCommentExt(xml, rid) {
    xml = removeCommentExt(xml);
    const ext = '<p:ext uri="' + COMMENT_EXT + '"><p188:commentRel xmlns:p188="' + P188 + '" r:id="' + rid + '"/></p:ext>';
    if (!/xmlns:r="/.test(xml.match(/<p:sld\b[^>]*>/)[0])) xml = xml.replace(/<p:sld\b/, '<p:sld xmlns:r="http://schemas.openxmlformats.org/officeDocument/2006/relationships"');
    // the slide's own extLst is the last child of <p:sld>; others (in p:cSld, shapes) must not be touched
    const m = xml.match(/<p:extLst>((?:(?!<p:extLst>)[\s\S])*?)<\/p:extLst>\s*<\/p:sld>\s*$/);
    if (m) return xml.slice(0, m.index) + "<p:extLst>" + m[1] + ext + "</p:extLst></p:sld>";
    return xml.replace(/<\/p:sld>\s*$/, "<p:extLst>" + ext + "</p:extLst></p:sld>");
  }

  // Shapes of a slide: {id, creationId (a16, "{GUID}")}
  function shapesOf(slideXml) {
    return [...slideXml.matchAll(/<p:cNvPr\b[^>]*?(?:\/>|>[\s\S]*?<\/p:cNvPr>)/g)].map((m) => ({ id: attr(m[0], "id"), creationId: attr((m[0].match(/<a16:creationId\b[^>]*>/) || [])[0], "id") }));
  }

  // Rewrite one modern comment file for its new slide. Anchors: a shape anchor stays only if the new slide has that shape
  // (same id and a16:creationId); a text anchor becomes that shape anchor; otherwise the comment falls back to the slide.
  // Offsets of the shapes of a slide: {cNvPr id: {x, y}} (the first <a:off> after the shape's cNvPr; in a group, the group's space)
  function shapePositions(slideXml) {
    const out = {}, re = /<p:cNvPr\b[^>]*\sid="(\d+)"/g; let m;
    while ((m = re.exec(slideXml || ""))) {
      const rest = slideXml.slice(m.index, m.index + 4000), o = rest.match(/<a:off\b[^>]*>/);
      if (o) out[m[1]] = { x: attr(o[0], "x"), y: attr(o[0], "y") };
    }
    return out;
  }
  function retarget(xml, target, shapes, stats, oldPos) {
    // PowerPoint declares xmlns:pc on each element, so every element we write declares it too
    const sld = '<pc:sldMk xmlns:pc="' + PC + '" cId="' + target.creationId + '" sldId="' + target.sldId + '"/>', doc = '<pc:docMk xmlns:pc="' + PC + '"/>';
    xml = xml.replace(/<pc:sldMk\b[^>]*\/>/g, sld);
    const has = (sp) => sp && shapes.some((s) => s.id === attr(sp, "id") && (!attr(sp, "creationId") || s.creationId === attr(sp, "creationId")));
    // a comment that falls back to the slide is marked where the old shape was (only when it has no position of its own)
    const posMark = (sp) => { const q = sp && oldPos && oldPos[attr(sp, "id")]; return q && q.x != null ? "\u0001" + q.x + "," + q.y + "\u0001" : ""; };
    const slideLevel = () => '<pc:sldMkLst xmlns:pc="' + PC + '">' + doc + sld + "</pc:sldMkLst>";
    // shape anchors
    xml = xml.replace(/<ac:deMkLst\b[^>]*>[\s\S]*?<\/ac:deMkLst>/g, (m) => {
      const sps = m.match(/<ac:spMk\b[^>]*\/>/g) || [];
      if (!sps.length || sps.every(has)) { if (sps.length) stats.keptShape++; return m; }
      stats.toSlide++; return slideLevel() + posMark(sps[sps.length - 1]);
    });
    // text anchors
    xml = xml.replace(/<ac:txMkLst\b[^>]*>[\s\S]*?<\/ac:txMkLst>/g, (m) => {
      const sp = (m.match(/<ac:spMk\b[^>]*\/>/) || [])[0], ns = (m.match(/<ac:txMkLst\b([^>]*)>/) || [])[1] || "";
      if (has(sp)) { stats.toShape++; return "<ac:deMkLst" + ns + ">" + doc + sld + sp + "</ac:deMkLst>"; }
      stats.toSlide++; return slideLevel() + posMark(sp);
    });
    xml = xml.replace(/<p188:cm\b[\s\S]*?<\/p188:cm>/g, (cm) => {
      if (/<p188:pos\b/.test(cm)) return cm.replace(/\u0001[^\u0001]*\u0001/g, "");
      let done = false;
      return cm.replace(/\u0001(-?\d+),(-?\d+)\u0001/g, (_, x, y) => (done ? "" : ((done = true), '<p188:pos x="' + x + '" y="' + y + '"/>')));
    });
    return xml.replace(/\u0001[^\u0001]*\u0001/g, "");
  }

  // Put a bundle's comments on a slide of `zip`. Existing comments on that slide are removed first (designer comments are
  // never carried over). target = {sldId, creationId} the comments must name: the slide's own ids in that file.
  async function inject(zip, slidePath, bundle, target) {
    const stats = { parts: 0, keptShape: 0, toShape: 0, toSlide: 0, authorsAdded: 0 };
    await stripSlide(zip, slidePath);
    if (!bundle.modern.length && !bundle.legacy) return stats;
    let ct = await text(zip, "[Content_Types].xml"), rp = relsOf(slidePath), rels = await text(zip, rp), slideXml = await text(zip, slidePath);
    const own = attr((slideXml.match(/<p14:creationId\b[^>]*\/?>/) || [])[0], "val");
    if (!target.creationId && own) target = Object.assign({}, target, { creationId: own });
    if (!target.creationId && bundle.modern.length) {
      // PowerPoint gives every slide a p14:creationId and modern comments name it; a slide without one gets one here
      target = Object.assign({}, target, { creationId: String(1 + Math.floor(Math.random() * 4294967294)) });
      const ext = '<p:ext uri="{BB962C8B-B14F-4D97-AF65-F5344CB8AC3E}"><p14:creationId xmlns:p14="http://schemas.microsoft.com/office/powerpoint/2010/main" val="' + target.creationId + '"/></p:ext>';
      slideXml = /<\/p:spTree>\s*<p:extLst>/.test(slideXml) ? slideXml.replace(/(<\/p:spTree>\s*<p:extLst>)/, "$1" + ext) : slideXml.replace("</p:spTree>", "</p:spTree><p:extLst>" + ext + "</p:extLst>");
      stats.creationIdAdded = target.creationId;
    }
    const shapes = shapesOf(slideXml);
    if (bundle.modern.length) {
      // authors: merge by id (GUIDs, unique across files)
      const ap = await authorsPath(zip);
      let a = await text(zip, ap);
      if (!a) {
        a = '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>\n<p188:authorLst xmlns:a="http://schemas.openxmlformats.org/drawingml/2006/main" xmlns:r="http://schemas.openxmlformats.org/officeDocument/2006/relationships" xmlns:p188="' + P188 + '"></p188:authorLst>';
        const pr = addRel(await text(zip, "ppt/_rels/presentation.xml.rels"), REL.authors, relTarget("ppt/presentation.xml", ap));
        put(zip, "ppt/_rels/presentation.xml.rels", pr.xml); ct = ctOverride(ct, ap, CT.authors);
      }
      const have = new Set([...a.matchAll(/<p188:author\b[^>]*>/g)].map((m) => attr(m[0], "id")));
      for (const au of bundle.authors) if (!have.has(attr(au, "id"))) { a = a.replace("</p188:authorLst>", au + "</p188:authorLst>"); stats.authorsAdded++; }
      put(zip, ap, a);
      // one file holds all of the slide's modern comments
      const threads = bundle.modern.map((m) => (m.xml.match(/<p188:cmLst\b[^>]*>([\s\S]*)<\/p188:cmLst>/) || [])[1] || "").join("");
      const head = (bundle.modern[0].xml.match(/^[\s\S]*?<p188:cmLst\b[^>]*>/) || [])[0];
      let xml = retarget(head + threads + "</p188:cmLst>", target, shapes, stats, bundle.oldXml ? shapePositions(bundle.oldXml) : null);
      const hex = (v) => Number(v).toString(16).toUpperCase();
      let name = "ppt/comments/modernComment_" + hex(target.sldId) + "_" + hex(target.creationId || 0) + ".xml", k = 1;
      while (zip.file(name)) name = name.replace(/(_\d+)?\.xml$/, "_" + k++ + ".xml");
      put(zip, name, xml); ct = ctOverride(ct, name, CT.modern); stats.parts++;
      const r = addRel(rels, REL.modern, relTarget(slidePath, name)); rels = r.xml;
      slideXml = setCommentExt(slideXml, r.id);
    }
    if (bundle.legacy) {
      // legacy authors are numbers per file: match by name + initials, else add with the next id
      let a = await text(zip, "ppt/commentAuthors.xml");
      if (!a) {
        a = '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>\n<p:cmAuthorLst xmlns:a="http://schemas.openxmlformats.org/drawingml/2006/main" xmlns:r="http://schemas.openxmlformats.org/officeDocument/2006/relationships" xmlns:p="http://schemas.openxmlformats.org/presentationml/2006/main"></p:cmAuthorLst>';
        const pr = addRel(await text(zip, "ppt/_rels/presentation.xml.rels"), REL.legacyAuthors, "commentAuthors.xml");
        put(zip, "ppt/_rels/presentation.xml.rels", pr.xml); ct = ctOverride(ct, "ppt/commentAuthors.xml", CT.legacyAuthors);
      }
      const list = () => [...a.matchAll(/<p:cmAuthor\b[^>]*>/g)].map((m) => m[0]);
      const map = {};
      for (const au of bundle.legacyAuthors) {
        const hit = list().find((x) => attr(x, "name") === attr(au, "name") && attr(x, "initials") === attr(au, "initials"));
        if (hit) { map[attr(au, "id")] = attr(hit, "id"); continue; }
        const id = String(list().reduce((mx, x) => Math.max(mx, Number(attr(x, "id"))), -1) + 1);
        map[attr(au, "id")] = id; stats.authorsAdded++;
        a = a.replace("</p:cmAuthorLst>", au.replace(/\sid="[^"]*"/, ' id="' + id + '"').replace(/\slastIdx="[^"]*"/, ' lastIdx="0"') + "</p:cmAuthorLst>");
      }
      // idx is numbered per author across the file: continue after each author's lastIdx
      const last = {}; for (const x of list()) last[attr(x, "id")] = Number(attr(x, "lastIdx") || 0);
      const xml = bundle.legacy.xml.replace(/<p:cm\b[^>]*>/g, (tag) => {
        const id = map[attr(tag, "authorId")] ?? attr(tag, "authorId"); last[id] = (last[id] || 0) + 1;
        return tag.replace(/\sauthorId="[^"]*"/, ' authorId="' + id + '"').replace(/\sidx="[^"]*"/, ' idx="' + last[id] + '"');
      });
      a = a.replace(/<p:cmAuthor\b[^>]*>/g, (tag) => tag.replace(/\slastIdx="[^"]*"/, ' lastIdx="' + (last[attr(tag, "id")] || 0) + '"'));
      put(zip, "ppt/commentAuthors.xml", a);
      let n = 1; while (zip.file("ppt/comments/comment" + n + ".xml")) n++;
      const name = "ppt/comments/comment" + n + ".xml";
      put(zip, name, xml); ct = ctOverride(ct, name, CT.legacy); stats.parts++;
      rels = addRel(rels, REL.legacy, relTarget(slidePath, name)).xml;
    }
    put(zip, "[Content_Types].xml", ct); put(zip, rp, rels); put(zip, slidePath, slideXml);
    return stats;
  }

  // Basic package checks: every internal relationship target exists, every part has a content type, XML parses.
  async function check(zip, parseXml) {
    const problems = [], ct = await text(zip, "[Content_Types].xml");
    const defaults = new Set([...ct.matchAll(/<Default Extension="([^"]+)"/g)].map((m) => m[1].toLowerCase()));
    const overrides = new Set([...ct.matchAll(/<Override PartName="([^"]+)"/g)].map((m) => m[1].slice(1)));
    for (const o of overrides) if (!zip.file(o)) problems.push("content type for a missing part: " + o);
    for (const p of Object.keys(zip.files)) {
      const f = zip.files[p]; if (f.dir || p === "[Content_Types].xml") continue;
      if (!overrides.has(p) && !defaults.has(p.split(".").pop().toLowerCase())) problems.push("no content type: " + p);
      if (/\.rels$/.test(p)) {
        const src = p === "_rels/.rels" ? "x" : p.replace(/_rels\/([^/]+)\.rels$/, "$1");
        for (const r of parseRels(await f.async("string"))) if (r.mode !== "External" && !zip.file(resolve(src, r.target))) problems.push(p + " → missing " + r.target);
      }
      if (parseXml && /\.(xml|rels)$/.test(p)) { const e = parseXml(await f.async("string")); if (e) problems.push(p + ": " + e); }
    }
    return problems;
  }

  root.SlideComments = { REL, CT, slides, slidePaths, hasComments, readSlideComments, stripSlide, stripAll, inject, setCreationId, setSlideId, summarize, check, shapesOf, shapePositions, resolve };
})(typeof window !== "undefined" ? window : globalThis);
