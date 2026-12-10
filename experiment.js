/* Lab of One - one experiment page: the finding, the evidence, the tool,
   and the before/after measurement. */
(function () {
  "use strict";
  var h = LAB.h;

  document.addEventListener("DOMContentLoaded", function () {
    var page = document.getElementById("exp-page");
    var params = new URLSearchParams(location.search);
    var id = parseInt(params.get("id"), 10);
    var exp = LAB.findExp(id);

    if (!exp) {
      page.appendChild(h("div", { class: "empty" }, [
        h("h1", null, "Experiment not found"),
        h("p", null, [h("a", { href: "index.html#experiments" }, "See all 25 experiments")])
      ]));
      return;
    }

    document.title = exp.title + " · Lab of One";
    var state = LAB.store.load();
    function persist() { LAB.store.save(state); }
    var cat = LAB.categories[exp.cat];

    /* ---------- Top: the finding ---------- */
    page.appendChild(h("p", { class: "crumbs" }, [
      h("a", { href: "index.html#experiments" }, "All experiments"),
      " / " + cat.icon + " " + cat.name
    ]));
    page.appendChild(h("header", { class: "exp-head cat-" + exp.cat }, [
      h("p", { class: "exp-num big" }, "Experiment " + exp.id + " of 25"),
      h("h1", null, exp.title),
      h("p", { class: "finding" }, exp.finding),
      LAB.gradeBadge(exp.grade)
    ]));

    var layout = h("div", { class: "exp-layout" });
    var mainCol = h("div", { class: "exp-main" });
    var side = h("aside", { class: "exp-side" });
    layout.appendChild(mainCol);
    layout.appendChild(side);
    page.appendChild(layout);

    /* ---------- Side: the science ---------- */
    side.appendChild(h("section", { class: "panel" }, [
      h("h2", null, "What the research says"),
      h("p", null, exp.why),
      h("p", { class: "grade-note" }, [LAB.gradeBadge(exp.grade), " " + LAB.grades[exp.grade].text]),
      LAB.sourceCard(exp)
    ]));
    if (exp.health) {
      side.appendChild(h("section", { class: "panel caution" }, [
        h("h2", null, "Health note"),
        h("p", null, "This is general information, not medical advice. If you have a health condition, take medication, are pregnant, or are unsure whether something is safe for you, check with your doctor first. Stop if anything feels wrong.")
      ]));
    }
    if (exp.story) {
      side.appendChild(h("section", { class: "panel story" }, [h("h2", null, "From the teacher"), h("p", null, exp.story)]));
    }

    /* ---------- Main: the experiment ---------- */
    var question = LAB.measures[exp.measure];
    var measureBox = h("section", { class: "panel measure", id: "measure" });
    var toolBox = h("section", { class: "panel tool", id: "tool" });
    var tryBox = h("section", { class: "panel try" }, [
      h("p", { class: "step-label" }, "Step 2 · Try it"),
      h("p", { class: "try-text" }, exp.tryIt)
    ]);

    function slider(idBase, label) {
      var out = h("output", { class: "slider-value", for: idBase }, "5");
      var input = h("input", { type: "range", min: "1", max: "10", step: "1", value: "5", id: idBase, "aria-describedby": idBase + "-hint" });
      input.addEventListener("input", function () { out.textContent = input.value; });
      var wrap = h("div", { class: "slider" }, [
        h("label", { for: idBase }, label),
        h("div", { class: "slider-row" }, [h("span", { class: "lo" }, "1"), input, h("span", { class: "hi" }, "10"), out]),
        h("p", { class: "hint", id: idBase + "-hint" }, "1 = very low · 10 = very high")
      ]);
      return { el: wrap, input: input };
    }

    function renderMeasure() {
      measureBox.textContent = "";
      var pending = state.pending[exp.id];
      if (!pending) {
        var b = slider("before", question);
        var save = h("button", { type: "button", class: "btn btn-primary" }, "Save my before rating");
        save.addEventListener("click", function () {
          state.pending[exp.id] = { before: parseInt(b.input.value, 10), date: new Date().toISOString() };
          persist();
          renderMeasure();
        });
        measureBox.appendChild(h("p", { class: "step-label" }, "Step 1 · Rate yourself before"));
        measureBox.appendChild(b.el);
        measureBox.appendChild(save);
      } else {
        var a = slider("after", question);
        var note = h("textarea", { rows: "2", maxlength: "500", id: "run-note", placeholder: "What did you notice? (optional, stays on this device)" });
        var done = h("button", { type: "button", class: "btn btn-primary" }, "Save my result");
        var cancel = h("button", { type: "button", class: "btn btn-link" }, "Start over");
        done.addEventListener("click", function () {
          state.runs.push({
            id: exp.id, measure: exp.measure, date: new Date().toISOString(),
            before: pending.before, after: parseInt(a.input.value, 10), note: note.value.trim().slice(0, 500)
          });
          delete state.pending[exp.id];
          persist();
          renderMeasure();
          renderHistory();
        });
        cancel.addEventListener("click", function () { delete state.pending[exp.id]; persist(); renderMeasure(); });
        measureBox.appendChild(h("p", { class: "step-label" }, "Step 3 · Rate yourself after"));
        measureBox.appendChild(h("p", { class: "before-chip" }, "Your before rating: " + pending.before + " / 10 (" + LAB.niceDate(pending.date) + ")"));
        measureBox.appendChild(a.el);
        measureBox.appendChild(h("label", { for: "run-note", class: "field-label" }, "Notes"));
        measureBox.appendChild(note);
        measureBox.appendChild(h("div", { class: "btn-row" }, [done, cancel]));
      }
      measureBox.appendChild(historyBox);
    }

    var historyBox = h("div", { class: "history" });
    function renderHistory() {
      historyBox.textContent = "";
      var runs = state.runs.filter(function (r) { return r.id === exp.id; });
      if (!runs.length) {
        historyBox.appendChild(h("p", { class: "muted" }, "Your results for this experiment will show up here. Try it on a few different days for a fair test."));
        return;
      }
      var avg = runs.reduce(function (s, r) { return s + (r.after - r.before); }, 0) / runs.length;
      historyBox.appendChild(h("p", { class: "history-sum" }, [
        "Your average change: ",
        h("strong", { class: avg > 0 ? "pos" : avg < 0 ? "neg" : "" }, (avg > 0 ? "+" : "") + avg.toFixed(1)),
        " over " + runs.length + (runs.length === 1 ? " run" : " runs") + ". ",
        h("a", { href: "report.html" }, "See my full Lab Report")
      ]));
      var list = h("ul", { class: "run-list" });
      runs.slice().reverse().slice(0, 8).forEach(function (r) {
        var d = r.after - r.before;
        list.appendChild(h("li", null, [
          h("span", null, LAB.niceDate(r.date)),
          h("span", null, r.before + " → " + r.after),
          h("strong", { class: d > 0 ? "pos" : d < 0 ? "neg" : "" }, (d > 0 ? "+" : "") + d),
          r.note ? h("em", null, r.note) : null
        ]));
      });
      historyBox.appendChild(list);
    }

    mainCol.appendChild(measureBox);
    mainCol.appendChild(tryBox);
    mainCol.appendChild(toolBox);
    renderHistory();
    renderMeasure();
    LAB.tools.mount(exp, toolBox, state, persist);

    /* ---------- Previous / next ---------- */
    var prev = LAB.findExp(exp.id - 1), next = LAB.findExp(exp.id + 1);
    page.appendChild(h("nav", { class: "pager", "aria-label": "More experiments" }, [
      prev ? h("a", { href: "experiment.html?id=" + prev.id }, "← " + prev.title) : h("span"),
      next ? h("a", { href: "experiment.html?id=" + next.id }, next.title + " →") : h("a", { href: "report.html" }, "See my Lab Report →")
    ]));
  });
})();
