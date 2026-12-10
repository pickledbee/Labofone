/* Lab of One - personal Lab Report: chart, runs, journal, backup and restore. */
(function () {
  "use strict";
  var h = LAB.h;
  var SVG = "http://www.w3.org/2000/svg";

  function s(tag, attrs, text) {
    var el = document.createElementNS(SVG, tag);
    Object.keys(attrs || {}).forEach(function (k) { el.setAttribute(k, attrs[k]); });
    if (text !== undefined) el.textContent = text;
    return el;
  }

  document.addEventListener("DOMContentLoaded", function () {
    var state = LAB.store.load();

    function render() {
      var stats = document.getElementById("stats");
      var chart = document.getElementById("chart");
      var runsBox = document.getElementById("runs");
      var journal = document.getElementById("journal");
      [stats, chart, runsBox, journal].forEach(function (b) { b.textContent = ""; });

      /* ---- Summary numbers ---- */
      var byExp = {};
      state.runs.forEach(function (r) { (byExp[r.id] = byExp[r.id] || []).push(r); });
      var ids = Object.keys(byExp).map(Number);
      var totalEntries = Object.keys(state.entries).reduce(function (n, k) { return n + (state.entries[k] || []).length; }, 0);
      var avgAll = state.runs.length ? state.runs.reduce(function (a, r) { return a + r.after - r.before; }, 0) / state.runs.length : 0;
      function stat(num, label) { return h("div", { class: "stat" }, [h("strong", null, num), h("span", null, label)]); }
      stats.appendChild(stat(String(ids.length) + " / 25", "experiments tried"));
      stats.appendChild(stat(String(state.runs.length), "total runs"));
      stats.appendChild(stat((avgAll > 0 ? "+" : "") + avgAll.toFixed(1), "average change"));
      stats.appendChild(stat(String(totalEntries), "journal pages"));

      /* ---- Diverging bar chart ---- */
      if (!ids.length) {
        chart.appendChild(h("div", { class: "empty-state" }, [
          h("p", null, "No results yet. Pick any experiment, rate yourself before and after, and your chart starts here."),
          h("a", { class: "btn btn-primary", href: "index.html#experiments" }, "Choose my first experiment")
        ]));
      } else {
        var rows = ids.map(function (id) {
          var rs = byExp[id];
          var avg = rs.reduce(function (a, r) { return a + r.after - r.before; }, 0) / rs.length;
          return { exp: LAB.findExp(id), avg: avg, n: rs.length };
        }).filter(function (r) { return r.exp; }).sort(function (a, b) { return b.avg - a.avg; });

        var rowH = 34, labelW = 250, barW = 300, pad = 70, W = labelW + barW + pad, H = rows.length * rowH + 30;
        var mid = labelW + barW / 2;
        var maxAbs = Math.max(3, Math.ceil(Math.max.apply(null, rows.map(function (r) { return Math.abs(r.avg); }))));
        var scale = (barW / 2) / maxAbs;
        var svg = s("svg", { viewBox: "0 0 " + W + " " + H, class: "chart-svg", role: "img", "aria-label": "Average change for each experiment you tried" });
        svg.appendChild(s("line", { x1: mid, x2: mid, y1: 0, y2: H - 22, class: "axis" }));
        svg.appendChild(s("text", { x: labelW + 4, y: H - 6, class: "tick" }, "−" + maxAbs));
        svg.appendChild(s("text", { x: mid, y: H - 6, class: "tick mid" }, "0"));
        svg.appendChild(s("text", { x: labelW + barW - 4, y: H - 6, class: "tick end" }, "+" + maxAbs));
        rows.forEach(function (r, i) {
          var y = i * rowH + 6;
          var label = r.exp.title.length > 32 ? r.exp.title.slice(0, 31) + "…" : r.exp.title;
          svg.appendChild(s("text", { x: labelW - 10, y: y + 17, class: "row-label" }, label));
          var w = Math.max(2, Math.abs(r.avg) * scale);
          var x = r.avg >= 0 ? mid : mid - w;
          svg.appendChild(s("rect", { x: x, y: y + 4, width: w, height: rowH - 14, rx: 4, class: r.avg > 0 ? "bar-pos" : r.avg < 0 ? "bar-neg" : "bar-zero" }));
          var valX = r.avg >= 0 ? mid + w + 6 : mid - w - 6;
          svg.appendChild(s("text", { x: valX, y: y + 17, class: "row-val" + (r.avg < 0 ? " end" : "") }, (r.avg > 0 ? "+" : "") + r.avg.toFixed(1) + "  (" + r.n + ")"));
        });
        chart.appendChild(h("div", { class: "chart-wrap" }, [svg]));
        chart.appendChild(h("p", { class: "hint" }, "The number in brackets is how many times you ran it. One run is a hint. Five or more on different days is a real result."));
      }

      /* ---- Runs table ---- */
      if (state.runs.length) {
        var table = h("table", { class: "runs-table" }, [
          h("thead", null, h("tr", null, [h("th", null, "Date"), h("th", null, "Experiment"), h("th", null, "Before"), h("th", null, "After"), h("th", null, "Change"), h("th", null, "Notes")]))
        ]);
        var tb = h("tbody");
        state.runs.slice().reverse().forEach(function (r) {
          var e = LAB.findExp(r.id), d = r.after - r.before;
          tb.appendChild(h("tr", null, [
            h("td", null, LAB.niceDate(r.date)),
            h("td", null, e ? h("a", { href: "experiment.html?id=" + e.id }, e.title) : "—"),
            h("td", null, String(r.before)), h("td", null, String(r.after)),
            h("td", { class: d > 0 ? "pos" : d < 0 ? "neg" : "" }, (d > 0 ? "+" : "") + d),
            h("td", null, r.note || "")
          ]));
        });
        table.appendChild(tb);
        runsBox.appendChild(h("div", { class: "table-wrap" }, [table]));
      } else {
        runsBox.appendChild(h("p", { class: "muted" }, "Nothing yet."));
      }

      /* ---- Journal pages ---- */
      var any = false;
      LAB.experiments.forEach(function (e) {
        var list = state.entries[e.id] || [];
        if (!list.length) return;
        any = true;
        var sec = h("div", { class: "journal-group" }, [h("h3", null, [h("a", { href: "experiment.html?id=" + e.id }, e.title), " (" + list.length + ")"])]);
        list.slice().reverse().forEach(function (en) {
          sec.appendChild(h("article", { class: "entry" }, [h("p", { class: "entry-date" }, LAB.niceDate(en.date)), h("p", { class: "entry-text" }, en.text)]));
        });
        journal.appendChild(sec);
      });
      if (!any) journal.appendChild(h("p", { class: "muted" }, "Pages you save in the experiment tools will be collected here."));
    }

    render();

    document.getElementById("print-report").addEventListener("click", function () { window.print(); });

    var msg = document.getElementById("backup-msg");
    document.getElementById("dl-backup").addEventListener("click", function () {
      LAB.download("lab-of-one-backup-" + LAB.today() + ".json", JSON.stringify({ app: "labofone", version: 1, data: state }, null, 2), "application/json");
      msg.textContent = "Backup downloaded. Keep it somewhere safe, like your Google Drive.";
    });

    document.getElementById("restore-file").addEventListener("change", function (ev) {
      var file = ev.target.files && ev.target.files[0];
      if (!file) return;
      if (file.size > 5 * 1024 * 1024) { msg.textContent = "That file is too large to be a Lab of One backup."; return; }
      var reader = new FileReader();
      reader.onload = function () {
        try {
          var parsed = JSON.parse(reader.result);
          if (!parsed || parsed.app !== "labofone" || !parsed.data) throw new Error("bad");
          state = LAB.store.normalize(parsed.data);
          LAB.store.save(state);
          render();
          msg.textContent = "Your lab was restored.";
        } catch (e) {
          msg.textContent = "That file does not look like a Lab of One backup.";
        }
        ev.target.value = "";
      };
      reader.readAsText(file);
    });

    var wipe = document.getElementById("wipe");
    wipe.addEventListener("click", function () {
      if (!wipe.dataset.armed) {
        wipe.dataset.armed = "1";
        wipe.textContent = "Tap again to permanently delete everything";
        setTimeout(function () { delete wipe.dataset.armed; wipe.textContent = "Delete all my lab data"; }, 5000);
        return;
      }
      try { localStorage.removeItem(LAB.store.KEY); } catch (e) {}
      state = LAB.store.normalize(null);
      LAB.store.save(state);
      try { localStorage.removeItem(LAB.store.KEY); } catch (e) {}
      delete wipe.dataset.armed;
      wipe.textContent = "Delete all my lab data";
      render();
      msg.textContent = "All lab data on this device has been deleted.";
    });
  });
})();
