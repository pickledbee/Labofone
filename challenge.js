/* Lab of One - the 7-day challenge with a printable certificate. */
(function () {
  "use strict";
  var h = LAB.h;

  document.addEventListener("DOMContentLoaded", function () {
    var state = LAB.store.load();
    var list = document.getElementById("ch-list");
    var fill = document.getElementById("ch-fill");
    var count = document.getElementById("ch-count");
    var cert = document.getElementById("certificate");

    function doneCount() {
      return LAB.challenge.filter(function (d) { return state.challenge[d.day]; }).length;
    }

    function render() {
      list.textContent = "";
      LAB.challenge.forEach(function (d) {
        var exp = LAB.findExp(d.exp);
        var done = !!state.challenge[d.day];
        var box = h("input", { type: "checkbox", id: "ch-" + d.day, checked: done });
        box.addEventListener("change", function () {
          if (box.checked) state.challenge[d.day] = new Date().toISOString();
          else delete state.challenge[d.day];
          LAB.store.save(state);
          render();
        });
        list.appendChild(h("li", { class: "ch-day" + (done ? " done" : "") }, [
          h("label", { for: "ch-" + d.day, class: "ch-check" }, [box, h("span", { class: "ch-daynum" }, "Day " + d.day)]),
          h("div", { class: "ch-body" }, [
            h("p", { class: "ch-task" }, d.task),
            exp ? h("a", { href: "experiment.html?id=" + exp.id }, "Open the tool: " + exp.title + " →") : null,
            done ? h("p", { class: "ch-when" }, "Done " + LAB.niceDate(state.challenge[d.day])) : null
          ])
        ]));
      });
      var n = doneCount();
      fill.style.width = Math.round(n / 7 * 100) + "%";
      count.textContent = n + " of 7 days complete" + (n === 7 ? " 🎉" : "");
      renderCert(n === 7);
    }

    function renderCert(show) {
      cert.textContent = "";
      if (!show) return;
      var name = h("input", { type: "text", id: "cert-name", maxlength: "40", placeholder: "Your name", value: state.name || "" });
      var card = h("div", { class: "certificate" }, [
        h("p", { class: "cert-top" }, "Lab of One"),
        h("p", { class: "cert-title" }, "Certificate of Completion"),
        h("p", null, "This certifies that"),
        h("p", { class: "cert-name" }, state.name || "Your Name"),
        h("p", null, "completed all seven experiments of the Lab of One 7-Day Challenge, and proved once again: I can."),
        h("p", { class: "cert-date" }, LAB.niceDate(LAB.today()))
      ]);
      name.addEventListener("input", function () {
        state.name = name.value.slice(0, 40);
        LAB.store.save(state);
        card.querySelector(".cert-name").textContent = state.name || "Your Name";
      });
      var pr = h("button", { type: "button", class: "btn btn-primary" }, "🖨 Print my certificate");
      pr.addEventListener("click", function () { LAB.printOnly(card); });
      cert.appendChild(h("h2", null, "You did it!"));
      cert.appendChild(h("div", { class: "field no-print" }, [h("label", { for: "cert-name", class: "field-label" }, "Name for your certificate"), name]));
      cert.appendChild(card);
      cert.appendChild(h("div", { class: "btn-row" }, [pr]));
    }

    render();
    LAB.mountSignup(document.getElementById("signup"));
  });
})();
