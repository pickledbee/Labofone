/* Lab of One - home page: experiment grid, filters, and signup form. */
(function () {
  "use strict";
  var h = LAB.h;

  document.addEventListener("DOMContentLoaded", function () {
    var grid = document.getElementById("exp-grid");
    var filters = document.getElementById("filters");
    var state = LAB.store.load();
    var current = "all";

    function runsFor(id) {
      return state.runs.filter(function (r) { return r.id === id; });
    }

    function card(exp) {
      var cat = LAB.categories[exp.cat];
      var runs = runsFor(exp.id);
      var tag = null;
      if (runs.length) {
        var avg = runs.reduce(function (s, r) { return s + (r.after - r.before); }, 0) / runs.length;
        tag = h("span", { class: "my-result " + (avg > 0 ? "pos" : avg < 0 ? "neg" : "") },
          "You: " + (avg > 0 ? "+" : "") + avg.toFixed(1) + " · " + runs.length + (runs.length === 1 ? " run" : " runs"));
      }
      return h("a", { class: "exp-card cat-" + exp.cat, href: "experiment.html?id=" + exp.id }, [
        h("div", { class: "exp-card-top" }, [
          h("span", { class: "exp-num" }, "No. " + exp.id),
          h("span", { class: "exp-cat" }, cat.icon + " " + cat.name)
        ]),
        h("h3", null, exp.title),
        h("p", null, exp.finding),
        h("div", { class: "exp-card-bottom" }, [LAB.gradeBadge(exp.grade), tag])
      ]);
    }

    function render() {
      grid.textContent = "";
      LAB.experiments
        .filter(function (e) { return current === "all" || e.cat === current; })
        .forEach(function (e) { grid.appendChild(card(e)); });
    }

    function filterButton(key, label) {
      var b = h("button", { type: "button", class: "chip" + (key === current ? " on" : ""), "aria-pressed": key === current ? "true" : "false" }, label);
      b.addEventListener("click", function () {
        current = key;
        Array.prototype.forEach.call(filters.children, function (c) { c.classList.remove("on"); c.setAttribute("aria-pressed", "false"); });
        b.classList.add("on");
        b.setAttribute("aria-pressed", "true");
        render();
      });
      return b;
    }

    filters.appendChild(filterButton("all", "All 25"));
    Object.keys(LAB.categories).forEach(function (k) {
      filters.appendChild(filterButton(k, LAB.categories[k].icon + " " + LAB.categories[k].name));
    });
    render();
    LAB.mountSignup(document.getElementById("signup"));
  });
})();
