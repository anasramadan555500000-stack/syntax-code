(function () {
  "use strict";

  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };
  var reduce = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  var lang = "ar";
  try { var saved = localStorage.getItem("syntax-lang"); if (saved === "ar" || saved === "en") lang = saved; } catch (e) {}
  var current = DIPLOMAS[0].id;
  var lastFocus = null;

  function esc(s) { return String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;"); }
  function waLink(text) { return "https://wa.me/" + CONFIG.whatsapp + (text ? "?text=" + encodeURIComponent(text) : ""); }
  function t(key) { return UI[lang][key] || key; }
  function byId(id) { return DIPLOMAS.filter(function (d) { return d.id === id; })[0]; }
  function initials(name) { return name.replace(/^(م\.|Eng\.)\s*/, "").trim().charAt(0).toUpperCase(); }

  /* ---------- static text ---------- */
  function applyText() {
    var dict = UI[lang];
    document.documentElement.lang = lang;
    document.documentElement.dir = lang === "ar" ? "rtl" : "ltr";
    document.title = dict.title;
    var md = $('meta[name="description"]'); if (md) md.setAttribute("content", dict.desc);
    $$("[data-i18n]").forEach(function (el) { var k = el.getAttribute("data-i18n"); if (dict[k] != null) el.textContent = dict[k]; });
    $$("[data-i18n-ph]").forEach(function (el) { el.setAttribute("placeholder", dict[el.getAttribute("data-i18n-ph")] || ""); });
    $$("[data-i18n-aria]").forEach(function (el) { el.setAttribute("aria-label", dict[el.getAttribute("data-i18n-aria")] || ""); });
    $("#langBtn").textContent = dict.lang_btn;
    $$("#termOut .ok").forEach(function (el) { el.querySelector("span").textContent = dict[el.getAttribute("data-k")]; });
  }

  function applyLinks() {
    var hello = t("wa_hello");
    $("#waLink").href = waLink(hello);
    $("#waLink2").href = waLink(hello);
    $("#waNum").textContent = CONFIG.whatsappDisplay;
    $("#igLink").href = CONFIG.instagram; $("#igLink2").href = CONFIG.instagram;
    $("#fbLink").href = CONFIG.facebook; $("#fbLink2").href = CONFIG.facebook;
    $("#freeBtn").href = waLink(t("free_msg"));
    $("#heroBook").href = "#contact";
  }

  /* ---------- marquee and path chips ---------- */
  function renderMarquee() {
    var html = MARQUEE.map(function (m) { return "<span>" + esc(m) + "</span>"; }).join("");
    $("#marquee").innerHTML = html + html;
  }
  function renderChips() {
    var names = ["Front-End", "Back-End .NET", "Databases", "Embedded", "Web with AI"];
    $("#pathChips").innerHTML = names.map(function (n) { return '<span class="chip">' + esc(n) + "</span>"; }).join("") + '<span class="chip fs">Full-Stack</span>';
  }

  /* ---------- diplomas explorer ---------- */
  function renderTabs() {
    $("#tabs").innerHTML = DIPLOMAS.map(function (d) {
      var sel = d.id === current;
      return '<button class="tab" role="tab" id="tab-' + d.id + '" aria-selected="' + sel + '" aria-controls="panel" tabindex="' + (sel ? 0 : -1) + '" data-id="' + d.id + '">' +
        '<span class="g">' + esc(d.glyph) + "</span><span>" + esc(d.name[lang]) + (d.soon ? "<small>" + esc(t("soon")) + "</small>" : "") + "</span></button>";
    }).join("");
  }

  function personMini(id) {
    var p = PEOPLE[id];
    var img = p.showPhoto ? '<img src="' + esc(p.photo) + '" alt="" loading="lazy">' : '<span class="ini">' + esc(initials(p.name[lang])) + "</span>";
    return '<span class="mini">' + img + "<span>" + esc(p.name[lang]) + "</span></span>";
  }

  function renderPanel() {
    var d = byId(current);
    var panel = $("#panel");
    panel.setAttribute("aria-labelledby", "tab-" + d.id);
    var html = "<h3>" + esc(d.name[lang]) + '</h3><p class="blurb">' + esc(d.blurb[lang]) + "</p>";
    if (d.people.length) {
      html += '<dl class="meta"><div><dt>' + esc(d.people.length > 1 ? t("lbl_instructors") : t("lbl_instructor")) + "</dt><dd>" +
        d.people.map(personMini).join("") + "</dd></div>" +
        "<div><dt>" + esc(t("lbl_req")) + "</dt><dd>" + esc(d.req === "none" ? t("none_req") : t("req_cpp")) + "</dd></div></dl>";
    }
    if (d.modules[lang].length) {
      html += "<h4>" + esc(t("lbl_modules")) + '</h4><ul class="mods">' + d.modules[lang].map(function (m) { return "<li>" + esc(m) + "</li>"; }).join("") + "</ul>";
    }
    if (d.project[lang]) {
      html += '<div class="proj"><h4>' + esc(t("lbl_project")) + "</h4><p>" + esc(d.project[lang]) + "</p></div>";
    }
    if (d.soon) html += '<p class="soon-note">' + esc(t("soon")) + "</p>";
    var msg = t("wa_hello") + "، " + t("wa_book") + ": " + d.name[lang];
    html += '<a class="btn btn-amber" target="_blank" rel="noopener" href="' + waLink(msg) + '">' + esc(t("btn_book")) + "</a>";
    panel.innerHTML = html;
  }

  function selectDiploma(id, focus) {
    current = id;
    renderTabs();
    var panel = $("#panel");
    panel.style.animation = "none"; void panel.offsetWidth; panel.style.animation = "";
    renderPanel();
    if (focus) { var tab = $("#tab-" + id); if (tab) tab.focus(); }
  }

  function bindTabs() {
    var tabs = $("#tabs");
    tabs.addEventListener("click", function (e) {
      var b = e.target.closest(".tab"); if (b) selectDiploma(b.getAttribute("data-id"), false);
    });
    tabs.addEventListener("keydown", function (e) {
      var keys = { ArrowDown: 1, ArrowRight: lang === "ar" ? -1 : 1, ArrowUp: -1, ArrowLeft: lang === "ar" ? 1 : -1 };
      if (!(e.key in keys)) return;
      e.preventDefault();
      var ids = DIPLOMAS.map(function (d) { return d.id; });
      var i = ids.indexOf(current) + keys[e.key];
      i = (i + ids.length) % ids.length;
      selectDiploma(ids[i], true);
    });
  }

  /* ---------- team ---------- */
  function photoHtml(p) {
    if (p.showPhoto) return '<div class="ph"><img src="' + esc(p.photo) + '" alt="' + esc(p.name[lang]) + '" loading="lazy"></div>';
    return '<div class="ph"><div class="avatar" aria-hidden="true">' + esc(initials(p.name[lang])) + "</div></div>";
  }
  function renderTeam() {
    $("#teamGroups").innerHTML = GROUPS.map(function (g) {
      return '<div class="grp"><h3>' + esc(t(g.key)) + '</h3><div class="people ' + g.size + '">' +
        g.ids.map(function (id) {
          var p = PEOPLE[id];
          return '<article class="person ' + (g.size === "feature" ? "feature" : "") + '">' + photoHtml(p) +
            "<div><h4>" + esc(p.name[lang]) + '</h4><p class="role">' + esc(p.role[lang]) + '</p><p class="bio">' + esc(p.bio[lang]) + "</p>" +
            '<div class="tags">' + p.skills.map(function (s) { return "<span>" + esc(s) + "</span>"; }).join("") + "</div>" +
            '<button class="btn btn-ghost btn-sm" type="button" data-cv="' + id + '">' + esc(t("btn_cv")) + "</button></div></article>";
        }).join("") + "</div></div>";
    }).join("");
  }

  function openCv(id) {
    var p = PEOPLE[id], dlg = $("#cv");
    lastFocus = document.activeElement;
    var img = p.showPhoto ? '<img src="' + esc(p.photo) + '" alt="">' : '<div class="avatar" aria-hidden="true">' + esc(initials(p.name[lang])) + "</div>";
    var html = '<div class="cv-top" style="position:relative">' + img + "<div><h3 id=\"cvName\">" + esc(p.name[lang]) + "</h3><p>" + esc(p.role[lang]) + "</p></div>" +
      '<button class="cv-x" type="button" data-close aria-label="' + esc(t("cv_close")) + '">✕</button></div><div class="cv-body">';
    html += "<p>" + esc(p.bio[lang]) + "</p>";
    if (p.school[lang]) html += "<p><strong>" + esc(p.school[lang]) + "</strong></p>";
    html += "<div><h4>" + esc(t("cv_skills")) + '</h4><div class="tags">' + p.skills.map(function (s) { return "<span>" + esc(s) + "</span>"; }).join("") + "</div></div>";
    if (p.projects[lang].length) html += "<div><h4>" + esc(t("cv_projects")) + "</h4><ul>" + p.projects[lang].map(function (x) { return "<li>" + esc(x) + "</li>"; }).join("") + "</ul></div>";
    html += "</div>";
    $("#cvInner").innerHTML = html;
    if (typeof dlg.showModal === "function") dlg.showModal(); else dlg.setAttribute("open", "");
  }

  function bindCv() {
    document.addEventListener("click", function (e) {
      var b = e.target.closest("[data-cv]"); if (b) { openCv(b.getAttribute("data-cv")); return; }
      if (e.target.closest("[data-close]")) { $("#cv").close(); }
    });
    var dlg = $("#cv");
    dlg.addEventListener("click", function (e) { if (e.target === dlg) dlg.close(); });
    dlg.addEventListener("close", function () { if (lastFocus && lastFocus.focus) lastFocus.focus(); });
  }

  /* ---------- form ---------- */
  function renderSelect() {
    var sel = $("#fTrack"), prev = sel.value;
    sel.innerHTML = DIPLOMAS.map(function (d) { return '<option value="' + d.id + '">' + esc(d.name[lang]) + (d.soon ? " (" + esc(t("soon")) + ")" : "") + "</option>"; }).join("");
    if (prev) sel.value = prev;
  }
  function bindForm() {
    var form = $("#bookForm"), err = $("#fErr"), name = $("#fName");
    name.addEventListener("input", function () { err.hidden = true; });
    form.addEventListener("submit", function (e) {
      e.preventDefault();
      var n = name.value.trim();
      if (!n) { err.hidden = false; name.focus(); return; }
      var d = byId($("#fTrack").value), extra = $("#fMsg").value.trim();
      var msg = t("wa_hello") + "، " + t("wa_name") + " " + n + ". " + t("wa_book") + ": " + d.name[lang] + "." + (extra ? "\n" + extra : "");
      window.open(waLink(msg), "_blank", "noopener");
    });
  }

  /* ---------- terminal ---------- */
  var CODE = [
    "// syntax.cpp",
    "#include <academy>",
    "",
    "int main() {",
    '  Academy syntax("Syntax Code");',
    '  syntax.learn("C++");',
    '  syntax.build("Embedded", "Web", ".NET", "AI");',
    "  syntax.hire(you);",
    "}"
  ].join("\n");

  function highlight(text) {
    return text.split("\n").map(function (line) {
      var h = esc(line);
      if (/^\/\//.test(line)) return '<span class="c">' + h + "</span>";
      if (/^#include/.test(line)) return h.replace(/^(#include)(.*)$/, '<span class="k">$1</span><span class="s">$2</span>');
      h = h.replace(/(&quot;[^&]*?(?:&quot;|$))/g, '<span class="s">$1</span>');
      h = h.replace(/^(\s*)(int|main)\b/g, '$1<span class="k">$2</span>');
      h = h.replace(/(\.)(learn|build|hire)\b/g, '$1<span class="f">$2</span>');
      h = h.replace(/^(\s*)(Academy)\b/, '$1<span class="k">$2</span>');
      return h;
    }).join("\n");
  }

  function runTerminal() {
    var code = $("#termCode"), outs = $$("#termOut > div"), i = 0;
    function showOut() { outs.forEach(function (o, n) { setTimeout(function () { o.classList.add("on"); }, reduce ? 0 : 420 * (n + 1)); }); }
    if (reduce) { code.innerHTML = highlight(CODE); showOut(); return; }
    var timer = setInterval(function () {
      i += 1;
      code.innerHTML = highlight(CODE.slice(0, i)) + '<span class="caret"></span>';
      if (i >= CODE.length) { clearInterval(timer); setTimeout(function () { code.innerHTML = highlight(CODE); showOut(); }, 500); }
    }, 26);
  }

  /* ---------- page behavior ---------- */
  function bindPage() {
    var nav = $("#nav");
    var onScroll = function () { nav.classList.toggle("scrolled", window.scrollY > 8); };
    onScroll(); window.addEventListener("scroll", onScroll, { passive: true });

    var burger = $("#burger"), links = $("#navLinks");
    burger.addEventListener("click", function () {
      var open = links.classList.toggle("open"); burger.setAttribute("aria-expanded", String(open));
    });
    links.addEventListener("click", function (e) { if (e.target.tagName === "A") { links.classList.remove("open"); burger.setAttribute("aria-expanded", "false"); } });

    $("#langBtn").addEventListener("click", function () { lang = lang === "ar" ? "en" : "ar"; try { localStorage.setItem("syntax-lang", lang); } catch (e) {} renderAll(); });

    var path = $("#pathDiagram");
    if ("IntersectionObserver" in window && !reduce) {
      var io = new IntersectionObserver(function (entries) {
        entries.forEach(function (en) { if (en.isIntersecting) { path.classList.add("in"); io.disconnect(); } });
      }, { threshold: 0.35 });
      io.observe(path);
    } else { path.classList.add("in"); }
  }

  function renderAll() {
    applyText(); applyLinks(); renderChips(); renderTabs(); renderPanel(); renderTeam(); renderSelect();
  }

  renderMarquee();
  renderAll();
  bindTabs(); bindCv(); bindForm(); bindPage();
  runTerminal();
})();
