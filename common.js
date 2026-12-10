/* Lab of One - shared code for every page.
   Privacy by design: everything a visitor writes is saved only in their own browser
   (localStorage). Nothing is sent anywhere, except the email address on the
   optional daily-email signup form. All text is inserted with textContent, never as HTML. */

window.LAB = window.LAB || {};

(function () {
  "use strict";

  var KEY = "labofone.v1";

  /* ---------- Storage (safe even when the browser blocks it) ---------- */
  var memoryFallback = null;

  function blankState() {
    return { name: "", runs: [], pending: {}, entries: {}, challenge: {}, created: new Date().toISOString() };
  }

  function load() {
    try {
      var raw = window.localStorage.getItem(KEY);
      if (!raw) return memoryFallback || blankState();
      var data = JSON.parse(raw);
      return normalize(data);
    } catch (e) {
      return memoryFallback || blankState();
    }
  }

  function normalize(data) {
    var s = blankState();
    if (!data || typeof data !== "object") return s;
    if (typeof data.name === "string") s.name = data.name.slice(0, 40);
    if (Array.isArray(data.runs)) s.runs = data.runs.filter(validRun);
    if (data.pending && typeof data.pending === "object") s.pending = data.pending;
    if (data.entries && typeof data.entries === "object") s.entries = data.entries;
    if (data.challenge && typeof data.challenge === "object") s.challenge = data.challenge;
    if (typeof data.created === "string") s.created = data.created;
    return s;
  }

  function validRun(r) {
    return r && typeof r === "object" && typeof r.id === "number" &&
      typeof r.before === "number" && typeof r.after === "number";
  }

  function save(state) {
    memoryFallback = state;
    try {
      window.localStorage.setItem(KEY, JSON.stringify(state));
      return true;
    } catch (e) {
      return false;
    }
  }

  LAB.store = { load: load, save: save, normalize: normalize, KEY: KEY };

  /* ---------- Tiny DOM builder (text only, so no code can be injected) ---------- */
  function h(tag, attrs, children) {
    var el = document.createElement(tag);
    if (attrs) {
      Object.keys(attrs).forEach(function (k) {
        var v = attrs[k];
        if (v === null || v === undefined || v === false) return;
        if (k === "class") el.className = v;
        else if (k === "text") el.textContent = v;
        else if (k.slice(0, 2) === "on" && typeof v === "function") el.addEventListener(k.slice(2), v);
        else el.setAttribute(k, v === true ? "" : String(v));
      });
    }
    (Array.isArray(children) ? children : [children]).forEach(function (c) {
      if (c === null || c === undefined || c === false) return;
      el.appendChild(typeof c === "string" || typeof c === "number" ? document.createTextNode(String(c)) : c);
    });
    return el;
  }
  LAB.h = h;

  LAB.$ = function (sel, root) { return (root || document).querySelector(sel); };

  LAB.today = function () {
    var d = new Date();
    return d.getFullYear() + "-" + pad(d.getMonth() + 1) + "-" + pad(d.getDate());
  };
  function pad(n) { return (n < 10 ? "0" : "") + n; }
  LAB.pad = pad;

  LAB.niceDate = function (iso) {
    try {
      var d = new Date(iso.length === 10 ? iso + "T12:00:00" : iso);
      return d.toLocaleDateString(undefined, { month: "short", day: "numeric", year: "numeric" });
    } catch (e) { return iso; }
  };

  LAB.findExp = function (id) {
    for (var i = 0; i < LAB.experiments.length; i++) if (LAB.experiments[i].id === id) return LAB.experiments[i];
    return null;
  };

  /* ---------- Download a file the visitor keeps ---------- */
  LAB.download = function (filename, text, mime) {
    var blob = new Blob([text], { type: mime || "text/plain" });
    var url = URL.createObjectURL(blob);
    var a = h("a", { href: url, download: filename });
    document.body.appendChild(a);
    a.click();
    setTimeout(function () { URL.revokeObjectURL(url); a.remove(); }, 500);
  };

  /* ---------- Print just one part of the page ---------- */
  LAB.printOnly = function (el) {
    el.classList.add("print-target");
    document.body.classList.add("print-one");
    var done = function () {
      el.classList.remove("print-target");
      document.body.classList.remove("print-one");
      window.removeEventListener("afterprint", done);
    };
    window.addEventListener("afterprint", done);
    window.print();
    setTimeout(done, 1500);
  };

  /* ---------- Copy text ---------- */
  LAB.copy = function (text, button) {
    var ok = function () {
      if (!button) return;
      var old = button.textContent;
      button.textContent = "Copied ✓";
      setTimeout(function () { button.textContent = old; }, 1600);
    };
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(text).then(ok, function () { fallbackCopy(text); ok(); });
    } else { fallbackCopy(text); ok(); }
  };
  function fallbackCopy(text) {
    var t = h("textarea", { class: "offscreen", "aria-hidden": "true" });
    t.value = text;
    document.body.appendChild(t);
    t.select();
    try { document.execCommand("copy"); } catch (e) {}
    t.remove();
  }

  /* ---------- Calendar file (.ics) the visitor adds to their own calendar ---------- */
  function icsEscape(s) {
    return String(s).replace(/\\/g, "\\\\").replace(/;/g, "\\;").replace(/,/g, "\\,").replace(/\r?\n/g, "\\n");
  }
  function icsFold(line) {
    var out = [], s = line;
    while (s.length > 72) { out.push(s.slice(0, 72)); s = " " + s.slice(72); }
    out.push(s);
    return out.join("\r\n");
  }
  LAB.makeIcs = function (opts) {
    /* opts: { title, description, date: "YYYY-MM-DD", time: "HH:MM" or "", minutes, rrule } */
    var stamp = new Date().toISOString().replace(/[-:]/g, "").replace(/\.\d+/, "");
    var d = opts.date.replace(/-/g, "");
    var lines = [
      "BEGIN:VCALENDAR", "VERSION:2.0", "PRODID:-//Lab of One//EN", "CALSCALE:GREGORIAN",
      "BEGIN:VEVENT",
      "UID:" + stamp + "-" + Math.random().toString(36).slice(2) + "@labofone",
      "DTSTAMP:" + stamp
    ];
    if (opts.time) {
      var t = opts.time.replace(":", "") + "00";
      var end = new Date(opts.date + "T" + opts.time + ":00");
      end.setMinutes(end.getMinutes() + (opts.minutes || 30));
      lines.push("DTSTART:" + d + "T" + t);
      lines.push("DTEND:" + end.getFullYear() + pad(end.getMonth() + 1) + pad(end.getDate()) + "T" + pad(end.getHours()) + pad(end.getMinutes()) + "00");
    } else {
      var next = new Date(opts.date + "T12:00:00");
      next.setDate(next.getDate() + 1);
      lines.push("DTSTART;VALUE=DATE:" + d);
      lines.push("DTEND;VALUE=DATE:" + next.getFullYear() + pad(next.getMonth() + 1) + pad(next.getDate()));
    }
    if (opts.rrule) lines.push("RRULE:" + opts.rrule);
    lines.push("SUMMARY:" + icsEscape(opts.title));
    lines.push("DESCRIPTION:" + icsEscape(opts.description || ""));
    lines.push("BEGIN:VALARM", "ACTION:DISPLAY", "DESCRIPTION:" + icsEscape(opts.title), "TRIGGER:-PT0M", "END:VALARM");
    lines.push("END:VEVENT", "END:VCALENDAR");
    return lines.map(icsFold).join("\r\n") + "\r\n";
  };

  /* ---------- Site header and footer ---------- */
  function header() {
    var here = (location.pathname.split("/").pop() || "index.html");
    function link(href, label) {
      return h("a", { href: href, class: here === href ? "active" : null }, label);
    }
    var nav = h("nav", { class: "nav", "aria-label": "Main" }, [
      link("index.html#experiments", "Experiments"),
      link("challenge.html", "7-Day Challenge"),
      link("report.html", "My Lab Report"),
      h("a", { href: "index.html#join", class: "nav-cta" }, "Daily emails")
    ]);
    var brand = h("a", { href: "index.html", class: "brand" }, [
      h("span", { class: "brand-mark", "aria-hidden": "true" }, "⚗"),
      h("span", { class: "brand-name" }, ["Lab ", h("em", null, "of"), " One"])
    ]);
    return h("div", { class: "wrap header-inner" }, [brand, nav]);
  }

  function footer() {
    return h("div", { class: "wrap footer-inner" }, [
      h("p", { class: "footer-brand" }, "Lab of One · Don't believe the list. Test it on yourself."),
      h("p", null, [
        "Everything you write here stays in your own browser. ",
        h("a", { href: "privacy.html" }, "Privacy"), " · ",
        h("a", { href: "terms.html" }, "Terms and disclaimer"), " · ",
        h("a", { href: "report.html#backup" }, "Back up my data")
      ]),
      h("p", { class: "small" }, "Lab of One shares general educational information from published research. It is not medical, psychological, or professional advice."),
      h("p", { class: "crisis" }, "If you are struggling or thinking about hurting yourself, you are not alone. In the US, call or text 988 to reach the Suicide and Crisis Lifeline. Outside the US, contact local emergency services."),
      h("p", { class: "small" }, "© " + new Date().getFullYear() + " Lab of One")
    ]);
  }

  /* ---------- Daily-email signup form ---------- */
  LAB.mountSignup = function (container) {
    if (!container) return;
    var startedAt = Date.now();
    var status = h("p", { class: "signup-status", role: "status", "aria-live": "polite" });
    var email = h("input", { type: "email", name: "email", required: true, maxlength: "120", autocomplete: "email", placeholder: "you@example.com", id: "su-email" });
    var first = h("input", { type: "text", name: "first", maxlength: "40", autocomplete: "given-name", placeholder: "Optional", id: "su-first" });
    var trap = h("input", { type: "text", name: "website", tabindex: "-1", autocomplete: "off", id: "su-website" });
    var agree = h("input", { type: "checkbox", id: "su-agree", required: true });
    var btn = h("button", { type: "submit", class: "btn btn-primary" }, "Start my 25-day lab");

    var form = h("form", { class: "signup", novalidate: true }, [
      h("div", { class: "signup-row" }, [
        h("label", { for: "su-email" }, ["Email", email]),
        h("label", { for: "su-first" }, ["First name", first])
      ]),
      h("label", { class: "trap", for: "su-website", "aria-hidden": "true" }, ["Leave this empty", trap]),
      h("label", { class: "check", for: "su-agree" }, [agree, " Send me one experiment a day for 25 days. I can unsubscribe with one click anytime."]),
      btn, status
    ]);

    form.addEventListener("submit", function (ev) {
      ev.preventDefault();
      status.className = "signup-status";
      var em = email.value.trim();
      if (!/^[^\s@]{1,64}@[^\s@]{1,255}\.[^\s@]{2,}$/.test(em) || em.length > 120) {
        status.textContent = "Please enter a valid email address.";
        status.classList.add("bad");
        return;
      }
      if (!agree.checked) {
        status.textContent = "Please check the box so we know you want the emails.";
        status.classList.add("bad");
        return;
      }
      var url = LAB.config && LAB.config.appsScriptUrl;
      if (!url || url.indexOf("https://script.google.com/") !== 0) {
        status.textContent = "Daily emails are not switched on yet. Please check back soon.";
        status.classList.add("bad");
        return;
      }
      var body = new URLSearchParams();
      body.set("action", "signup");
      body.set("email", em);
      body.set("first", first.value.trim().slice(0, 40));
      body.set("website", trap.value);
      body.set("elapsed", String(Date.now() - startedAt));
      btn.disabled = true;
      btn.textContent = "Sending…";

      var success = function () {
        form.reset();
        status.textContent = "Almost there! Check your inbox for a confirmation email and tap the button inside to start. (Look in spam or Promotions if you do not see it.)";
        status.classList.add("good");
        btn.disabled = false;
        btn.textContent = "Start my 25-day lab";
      };
      var failure = function () {
        status.textContent = "Something went wrong. Please try again in a few minutes.";
        status.classList.add("bad");
        btn.disabled = false;
        btn.textContent = "Start my 25-day lab";
      };

      fetch(url, { method: "POST", body: body })
        .then(function (r) { return r.json(); })
        .then(function (res) {
          if (res && res.ok) success();
          else if (res && res.message) { status.textContent = res.message; status.classList.add("bad"); btn.disabled = false; btn.textContent = "Start my 25-day lab"; }
          else failure();
        })
        .catch(function () {
          /* Some browsers block reading Google's reply. Send again without reading it. */
          fetch(url, { method: "POST", body: body, mode: "no-cors" }).then(success, failure);
        });
    });

    container.appendChild(form);
  };

  /* ---------- Shared grade badge and source card ---------- */
  LAB.gradeBadge = function (grade) {
    var g = LAB.grades[grade];
    return h("span", { class: "grade grade-" + grade, title: g.text }, g.label);
  };

  LAB.sourceCard = function (exp) {
    var s = exp.study;
    return h("div", { class: "source" }, [
      h("p", { class: "source-label" }, "Key study"),
      h("p", { class: "source-title" }, "“" + s.title + "”"),
      h("p", { class: "source-meta" }, s.who + " (" + s.year + "), " + s.journal),
      h("a", { href: LAB.scholarLink(s), target: "_blank", rel: "noopener noreferrer" }, "Find this study on Google Scholar ↗")
    ]);
  };

  document.addEventListener("DOMContentLoaded", function () {
    var hd = document.getElementById("site-header");
    var ft = document.getElementById("site-footer");
    if (hd) hd.appendChild(header());
    if (ft) ft.appendChild(footer());
  });
})();
