/* Staff area: login, content editor (built from the shape of the data), leads inbox. */
(function () {
  "use strict";
  var cfg = window.MCS_CONFIG || {}, DEFAULTS = window.MCS_DEFAULTS;
  var $ = function (s, el) { return (el || document).querySelector(s); };
  function esc(v) { return String(v == null ? "" : v).replace(/[&<>"']/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]; }); }
  function clone(o) { return JSON.parse(JSON.stringify(o)); }

  var SECTIONS = [
    ["hero", "Home banner", "Headline, intro and the three numbers beside the drawing."],
    ["services", "Services", "Each service opens like an accordion on the website."],
    ["projects", "Projects", "Towers are drawn from the floor count. Add a photo to show it in the detail card."],
    ["works", "Recent jobs", "Maintenance and fit-out jobs with a headline figure. Photos are optional."],
    ["engineer", "Engineer and clients", "The founder quote, background and client names."],
    ["plans", "Maintenance plans", "Prices, visits and response times. 'Response hours' drives the plan finder."],
    ["steps", "How a job runs", "The four steps, in order."],
    ["credentials", "Registrations", "Licence and registration numbers visitors can copy."],
    ["testimonials", "Client reviews", "Only add reviews from real clients."],
    ["faq", "FAQ", "Questions and answers."],
    ["contact", "Contact and hours", "Opening days use numbers: 0 = Sunday, 6 = Saturday. WhatsApp number has no + or spaces."],
    ["site", "Site title and search text", "Used for the browser tab and search results."]
  ];

  var sb = null, state = { view: "hero", data: null, dirty: false, leads: [] };

  function toast(msg, err) {
    var t = $("#toast"); t.textContent = msg; t.className = "toast is-visible" + (err ? " is-error" : "");
    clearTimeout(toast.t); toast.t = setTimeout(function () { t.classList.remove("is-visible"); }, 2800);
  }

  /* ---------- boot ---------- */
  if (!cfg.supabaseUrl || !cfg.supabaseAnonKey || !window.supabase) {
    $("#loginForm").innerHTML = '<h1>Backend not connected</h1><div class="setup muted">Open <code>js/config.js</code> and paste your Supabase <code>supabaseUrl</code> and <code>supabaseAnonKey</code>, then reload. Full steps are in README.md.</div><a class="muted small" href="../">Back to website</a>';
    return;
  }
  sb = window.supabase.createClient(cfg.supabaseUrl, cfg.supabaseAnonKey);

  sb.auth.getSession().then(function (r) { if (r.data.session) showApp(); });
  $("#loginForm").addEventListener("submit", function (e) {
    e.preventDefault();
    var f = e.target, btn = $("button", f); btn.disabled = true; $("#loginError").textContent = "";
    sb.auth.signInWithPassword({ email: f.email.value.trim(), password: f.password.value }).then(function (r) {
      btn.disabled = false;
      if (r.error) { $("#loginError").textContent = "Sign-in failed. Check your email and password."; return; }
      showApp();
    });
  });
  $("#logout").addEventListener("click", function () { sb.auth.signOut().then(function () { location.reload(); }); });
  window.addEventListener("beforeunload", function (e) { if (state.dirty) { e.preventDefault(); e.returnValue = ""; } });

  function showApp() {
    $("#loginView").hidden = true; $("#appView").hidden = false;
    loadAll().then(function () { buildNav(); go("hero"); });
  }

  /* ---------- data ---------- */
  function loadAll() {
    return sb.from("site_content").select("key,data").then(function (r) {
      state.data = {};
      Object.keys(DEFAULTS).forEach(function (k) { state.data[k] = clone(DEFAULTS[k]); });
      state.saved = {};
      (r.data || []).forEach(function (row) { state.data[row.key] = row.data; state.saved[row.key] = true; });
      return refreshLeads();
    });
  }
  function refreshLeads() {
    return sb.from("leads").select("*").order("created_at", { ascending: false }).then(function (r) {
      state.leads = r.data || []; if (r.error) toast("Could not load requests: " + r.error.message, true);
    });
  }

  /* ---------- nav ---------- */
  function buildNav() {
    var newCount = state.leads.filter(function (l) { return l.status === "new"; }).length;
    var html = '<button data-view="leads">Quote requests' + (newCount ? ' <span class="badge">' + newCount + "</span>" : "") + "</button><hr>";
    html += SECTIONS.map(function (s) { return '<button data-view="' + s[0] + '">' + esc(s[1]) + "</button>"; }).join("");
    $("#sideNav").innerHTML = html;
    $("#sideNav").onclick = function (e) {
      var b = e.target.closest("button"); if (!b) return;
      if (state.dirty && !confirm("You have unsaved changes. Leave without saving?")) return;
      go(b.getAttribute("data-view"));
    };
  }
  function go(view) {
    state.view = view; state.dirty = false;
    document.querySelectorAll("#sideNav button").forEach(function (b) { b.setAttribute("aria-current", String(b.getAttribute("data-view") === view)); });
    if (view === "leads") renderLeads(); else renderEditor(view);
    window.scrollTo(0, 0);
  }

  /* ---------- generic editor ---------- */
  var work; // working copy of the section being edited
  function renderEditor(key) {
    var meta = SECTIONS.filter(function (s) { return s[0] === key; })[0];
    $("#viewTitle").textContent = meta[1]; $("#viewHint").textContent = meta[2];
    work = clone(state.data[key]);
    $("#viewActions").innerHTML = '<button class="btn btn--sm" id="resetBtn" type="button">Restore original text</button><button class="btn btn--primary" id="saveBtn" type="button">Save and publish</button>';
    $("#saveBtn").onclick = function () { save(key); };
    $("#resetBtn").onclick = function () {
      if (!confirm("Replace this section with the original text? Nothing is saved until you press Save.")) return;
      work = clone(DEFAULTS[key]); draw(key); state.dirty = true;
    };
    draw(key);
  }
  function draw(key) {
    var body = $("#viewBody"); body.innerHTML = '<div class="fields" id="root"></div>';
    $("#root").appendChild(build(work, [], key));
  }
  function label(k) { return String(k).replace(/([A-Z])/g, " $1").replace(/^./, function (c) { return c.toUpperCase(); }); }
  function setAt(path, v) { var o = work; for (var i = 0; i < path.length - 1; i++) o = o[path[i]]; o[path[path.length - 1]] = v; state.dirty = true; }
  function getAt(path) { return path.reduce(function (o, k) { return o[k]; }, work); }
  function el(html) { var d = document.createElement("div"); d.innerHTML = html.trim(); return d.firstChild; }
  function summaryOf(o, i) { if (o && typeof o === "object") { var k = ["title", "name", "q", "label", "quote"].filter(function (x) { return o[x]; })[0]; if (k) return String(o[k]); } return "Item " + (i + 1); }

  function build(val, path, key) {
    var wrap = document.createElement("div"); wrap.className = "fields";
    if (Array.isArray(val)) { wrap.appendChild(buildList(val, path, key)); return wrap; }
    Object.keys(val).forEach(function (k) {
      var p = path.concat(k), v = val[k], f;
      if (Array.isArray(v)) {
        f = el('<div class="group"><div class="group__title">' + esc(label(k)) + "</div></div>"); f.appendChild(buildList(v, p, key));
      } else if (v && typeof v === "object") {
        f = el('<div class="group"><div class="group__title">' + esc(label(k)) + "</div></div>"); f.appendChild(build(v, p, key));
      } else f = leaf(k, v, p, key);
      wrap.appendChild(f);
    });
    return wrap;
  }

  function leaf(k, v, p, key) {
    var f, id = "f" + Math.random().toString(36).slice(2, 8);
    if (typeof v === "boolean") {
      f = el('<label class="check"><input type="checkbox"' + (v ? " checked" : "") + "> " + esc(label(k)) + "</label>");
      $("input", f).onchange = function (e) { setAt(p, e.target.checked); };
    } else if (typeof v === "number") {
      f = el('<label>' + esc(label(k)) + '<input type="number" value="' + esc(v) + '"></label>');
      $("input", f).oninput = function (e) { setAt(p, e.target.value === "" ? 0 : Number(e.target.value)); };
    } else if (k === "image") {
      f = el('<div class="imgfield"><label>' + esc(label(k)) + ' (optional)<input type="url" placeholder="Paste a link, or upload below" value="' + esc(v) + '"></label><div class="imgfield__row"><input type="file" accept="image/*" style="width:auto"><span class="muted small"></span></div><div class="prev"></div></div>');
      var inp = $("input[type=url]", f), file = $("input[type=file]", f), msg = $(".muted", f), prev = $(".prev", f);
      function showPrev() { prev.innerHTML = inp.value ? '<img alt="" src="' + esc(inp.value) + '">' : ""; } showPrev();
      inp.oninput = function () { setAt(p, inp.value.trim()); showPrev(); };
      file.onchange = function () {
        var fl = file.files[0]; if (!fl) return;
        if (fl.size > 5 * 1024 * 1024) { toast("Image is over 5 MB. Choose a smaller file.", true); return; }
        msg.textContent = "Uploading...";
        var name = Date.now() + "-" + fl.name.replace(/[^a-z0-9._-]/gi, "-").toLowerCase();
        sb.storage.from("media").upload(name, fl, { cacheControl: "31536000", upsert: false }).then(function (r) {
          if (r.error) { msg.textContent = ""; toast("Upload failed: " + r.error.message, true); return; }
          var url = sb.storage.from("media").getPublicUrl(name).data.publicUrl;
          inp.value = url; setAt(p, url); showPrev(); msg.textContent = "Uploaded";
        });
      };
    } else {
      var long = String(v).length > 70 || /(body|intro|quote|details|summary|text|^a$|scope|description)/i.test(k);
      f = el("<label>" + esc(label(k)) + (long ? "<textarea></textarea>" : '<input type="text">') + "</label>");
      var c = $(long ? "textarea" : "input", f); c.value = v == null ? "" : v;
      c.oninput = function (e) { setAt(p, e.target.value); };
    }
    return f;
  }

  function buildList(arr, path, key) {
    var box = document.createElement("div"); box.className = "list";
    var isStr = arr.length ? typeof arr[0] === "string" : /clients|details|features|openDays/.test(path[path.length - 1] || "");
    function rerender() { var parent = box.parentNode; var n = buildList(getAt(path), path, key); parent.replaceChild(n, box); }
    arr.forEach(function (item, i) {
      if (isStr) {
        var row = el('<div class="strrow"><input type="text"><button class="btn btn--sm" type="button" title="Move up" aria-label="Move up">&uarr;</button><button class="btn btn--sm btn--danger" type="button" aria-label="Remove">&times;</button></div>');
        var input = $("input", row); input.value = item;
        input.oninput = function () { var a = getAt(path); a[i] = (typeof item === "number" ? Number(input.value) : input.value); state.dirty = true; };
        $("button", row).onclick = function () { move(path, i, -1); rerender(); };
        $(".btn--danger", row).onclick = function () { getAt(path).splice(i, 1); state.dirty = true; rerender(); };
        box.appendChild(row);
      } else {
        var d = el('<details class="item"><summary><span class="sum"></span><span class="item__tools"><button type="button" class="btn btn--sm" data-a="up" aria-label="Move up">&uarr;</button><button type="button" class="btn btn--sm" data-a="down" aria-label="Move down">&darr;</button><button type="button" class="btn btn--sm btn--danger" data-a="del" aria-label="Remove">Remove</button></span></summary><div class="item__body"></div></details>');
        $(".sum", d).textContent = summaryOf(item, i);
        $(".item__body", d).appendChild(build(item, path.concat(i), key));
        if (arr.length <= 6 && i === 0 && path.length <= 1 && false) d.open = true;
        $(".item__tools", d).onclick = function (e) {
          var b = e.target.closest("button"); if (!b) return; e.preventDefault(); e.stopPropagation();
          var a = b.getAttribute("data-a");
          if (a === "del") { if (!confirm("Remove this item?")) return; getAt(path).splice(i, 1); }
          else move(path, i, a === "up" ? -1 : 1);
          state.dirty = true; rerender();
        };
        box.appendChild(d);
      }
    });
    var add = el('<div><button type="button" class="btn btn--sm">Add item</button></div>');
    $("button", add).onclick = function () {
      var a = getAt(path), tpl;
      if (isStr) tpl = ""; else if (a.length) { tpl = clone(a[a.length - 1]); blank(tpl); } else tpl = {};
      a.push(tpl); state.dirty = true; rerender();
    };
    box.appendChild(add);
    return box;
  }
  function blank(o) { Object.keys(o).forEach(function (k) { var v = o[k]; if (typeof v === "string") o[k] = ""; else if (typeof v === "number") o[k] = 0; else if (typeof v === "boolean") o[k] = false; else if (Array.isArray(v)) o[k] = []; else if (v && typeof v === "object") blank(v); }); }
  function move(path, i, d) { var a = getAt(path), j = i + d; if (j < 0 || j >= a.length) return; var t = a[i]; a[i] = a[j]; a[j] = t; state.dirty = true; }

  function save(key) {
    var btn = $("#saveBtn"); btn.disabled = true; btn.textContent = "Saving";
    sb.from("site_content").upsert({ key: key, data: work, updated_at: new Date().toISOString() }).then(function (r) {
      btn.disabled = false; btn.textContent = "Save and publish";
      if (r.error) { toast("Could not save: " + r.error.message, true); return; }
      state.data[key] = clone(work); state.dirty = false; toast("Saved. The website now shows these changes.");
    });
  }

  /* ---------- leads ---------- */
  function renderLeads() {
    $("#viewTitle").textContent = "Quote requests";
    $("#viewHint").textContent = "Requests from the website form, newest first.";
    $("#viewActions").innerHTML = '<button class="btn btn--sm" id="refreshBtn" type="button">Refresh</button><button class="btn btn--sm" id="csvBtn" type="button">Download CSV</button>';
    $("#refreshBtn").onclick = function () { refreshLeads().then(function () { buildNav(); go("leads"); toast("Updated"); }); };
    $("#csvBtn").onclick = exportCsv;
    var L = state.leads;
    if (!L.length) { $("#viewBody").innerHTML = '<div class="empty">No requests yet. They appear here when someone submits the form on the website.</div>'; return; }
    $("#viewBody").innerHTML = '<table class="leads"><thead><tr><th>Received</th><th>Contact</th><th>Request</th><th>Status</th><th></th></tr></thead><tbody>' +
      L.map(function (l) {
        var dt = new Date(l.created_at);
        return '<tr class="' + (l.status === "new" ? "is-new" : "") + '" data-id="' + l.id + '"><td>' + esc(dt.toLocaleDateString("en-GB", { day: "numeric", month: "short" })) + "<br><span class='muted small'>" + esc(dt.toLocaleTimeString("en-GB", { hour: "2-digit", minute: "2-digit" })) + "</span></td>" +
          "<td><b>" + esc(l.name) + '</b><br><a href="tel:' + esc(l.phone.replace(/[^+\d]/g, "")) + '">' + esc(l.phone) + "</a>" + (l.email ? '<br><a href="mailto:' + esc(l.email) + '">' + esc(l.email) + "</a>" : "") + "</td>" +
          '<td><b>' + esc(l.service) + '</b><div class="lead-details">' + esc(l.details) + "</div>" + (l.link && /^https?:\/\//i.test(l.link) ? '<a href="' + esc(l.link) + '" target="_blank" rel="noopener">Photos or drawings</a>' : "") + "</td>" +
          '<td><select aria-label="Status for ' + esc(l.name) + '">' + ["new", "contacted", "won", "lost"].map(function (s) { return '<option value="' + s + '"' + (l.status === s ? " selected" : "") + ">" + s[0].toUpperCase() + s.slice(1) + "</option>"; }).join("") + "</select></td>" +
          '<td><button class="btn btn--sm btn--danger" type="button" data-del>Delete</button></td></tr>';
      }).join("") + "</tbody></table>";
    var tb = $("#viewBody tbody");
    tb.onchange = function (e) {
      var tr = e.target.closest("tr"), id = +tr.getAttribute("data-id");
      sb.from("leads").update({ status: e.target.value }).eq("id", id).then(function (r) {
        if (r.error) { toast("Could not update: " + r.error.message, true); return; }
        state.leads.forEach(function (l) { if (l.id === id) l.status = e.target.value; });
        tr.classList.toggle("is-new", e.target.value === "new"); buildNav(); document.querySelector('#sideNav [data-view="leads"]').setAttribute("aria-current", "true");
        toast("Status updated");
      });
    };
    tb.onclick = function (e) {
      if (!e.target.closest("[data-del]")) return;
      var tr = e.target.closest("tr"), id = +tr.getAttribute("data-id");
      if (!confirm("Delete this request permanently?")) return;
      sb.from("leads").delete().eq("id", id).then(function (r) {
        if (r.error) { toast("Could not delete: " + r.error.message, true); return; }
        state.leads = state.leads.filter(function (l) { return l.id !== id; }); buildNav(); go("leads"); toast("Deleted");
      });
    };
  }
  function exportCsv() {
    var cols = ["created_at", "name", "phone", "email", "service", "details", "link", "status"];
    function cell(v) { v = v == null ? "" : String(v); if (/^[=+\-@]/.test(v)) v = "'" + v; return '"' + v.replace(/"/g, '""') + '"'; }
    var csv = cols.join(",") + "\n" + state.leads.map(function (l) { return cols.map(function (c) { return cell(l[c]); }).join(","); }).join("\n");
    var a = document.createElement("a"); a.href = URL.createObjectURL(new Blob(["﻿" + csv], { type: "text/csv" }));
    a.download = "mcs-quote-requests-" + new Date().toISOString().slice(0, 10) + ".csv"; a.click(); URL.revokeObjectURL(a.href);
  }
})();
