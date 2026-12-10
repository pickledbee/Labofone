/* Lab of One - the built-in tools for each experiment.
   Every tool saves only to the visitor's own browser. */
(function () {
  "use strict";
  var h = LAB.h;
  var tools = {};

  /* ---------- Shared pieces ---------- */
  function field(f, idPrefix) {
    var id = idPrefix + "-" + f.key;
    var input;
    if (f.kind === "area") input = h("textarea", { id: id, rows: "3", maxlength: "2000", placeholder: f.ph || "" });
    else if (f.kind === "date") input = h("input", { id: id, type: "date" });
    else input = h("input", { id: id, type: "text", maxlength: "200", placeholder: f.ph || "" });
    return { key: f.key, label: f.label, input: input, el: h("div", { class: "field" }, [h("label", { for: id, class: "field-label" }, f.label), input]) };
  }

  function entriesList(exp, state, persist, title) {
    var box = h("div", { class: "entries" });
    function render() {
      box.textContent = "";
      var list = state.entries[exp.id] || [];
      if (!list.length) return;
      var printBtn = h("button", { type: "button", class: "btn btn-small" }, "🖨 Print all");
      box.appendChild(h("div", { class: "entries-head" }, [h("h3", null, "Saved " + (title || "entries") + " (" + list.length + ")"), printBtn]));
      var printable = h("div", { class: "printable" }, [h("h2", { class: "print-only" }, "Lab of One · " + exp.title)]);
      list.slice().reverse().forEach(function (en) {
        var del = h("button", { type: "button", class: "btn btn-link btn-small no-print" }, "Delete");
        del.addEventListener("click", function () {
          if (del.dataset.armed) {
            state.entries[exp.id] = (state.entries[exp.id] || []).filter(function (x) { return x !== en; });
            persist(); render();
          } else { del.dataset.armed = "1"; del.textContent = "Tap again to delete"; }
        });
        printable.appendChild(h("article", { class: "entry" }, [
          h("p", { class: "entry-date" }, LAB.niceDate(en.date)),
          h("p", { class: "entry-text" }, en.text),
          del
        ]));
      });
      printBtn.addEventListener("click", function () { LAB.printOnly(printable); });
      box.appendChild(printable);
    }
    render();
    return { el: box, refresh: render };
  }

  function addEntry(exp, state, persist, text, values) {
    if (!state.entries[exp.id]) state.entries[exp.id] = [];
    state.entries[exp.id].push({ date: new Date().toISOString(), text: text, values: values || {} });
    if (state.entries[exp.id].length > 500) state.entries[exp.id].shift();
    persist();
  }

  function flash(btn, msg) {
    var old = btn.textContent;
    btn.textContent = msg || "Saved ✓";
    btn.disabled = true;
    setTimeout(function () { btn.textContent = old; btn.disabled = false; }, 1400);
  }

  function heading(text, sub) {
    return [h("p", { class: "step-label" }, "Your tool"), h("h2", null, text), sub ? h("p", { class: "muted" }, sub) : null];
  }

  function outputCard(cls) {
    return h("div", { class: "output-card " + (cls || "") , "aria-live": "polite" });
  }

  /* ---------- Journal page (configurable) ---------- */
  tools.journal = function (exp, box, state, persist) {
    var t = exp.tool;
    heading(t.heading, "Fill it in, save it, and print it whenever you like.").forEach(function (n) { if (n) box.appendChild(n); });
    var fields = t.fields.map(function (f) { return field(f, "j" + exp.id); });
    fields.forEach(function (f) { box.appendChild(f.el); });
    var save = h("button", { type: "button", class: "btn btn-primary" }, "Save to my journal");
    var list = entriesList(exp, state, persist, "pages");
    save.addEventListener("click", function () {
      var values = {}, lines = [], any = false;
      fields.forEach(function (f) {
        var v = f.input.value.trim();
        values[f.key] = v;
        if (v) { any = true; lines.push(f.label + "\n" + v); }
      });
      if (!any) { flash(save, "Write something first"); return; }
      addEntry(exp, state, persist, lines.join("\n\n"), values);
      fields.forEach(function (f) { f.input.value = ""; });
      flash(save);
      list.refresh();
    });
    box.appendChild(h("div", { class: "btn-row" }, [save]));
    box.appendChild(list.el);
  };

  /* ---------- Talk to yourself by name ---------- */
  tools.thirdperson = function (exp, box, state, persist) {
    heading("Self-distance coach", "Type your name and what is bothering you. The coach turns it into questions in your own name.").forEach(function (n) { if (n) box.appendChild(n); });
    var name = field({ key: "name", label: "Your first name", ph: "Your name" }, "tp");
    name.input.value = state.name || "";
    var worry = field({ key: "worry", label: "What is worrying you?", kind: "area", ph: "I'm worried that..." }, "tp");
    box.appendChild(name.el);
    box.appendChild(worry.el);
    var out = outputCard("coach");
    var go = h("button", { type: "button", class: "btn btn-primary" }, "Coach me");
    var list = entriesList(exp, state, persist, "coaching notes");
    go.addEventListener("click", function () {
      var n = name.input.value.trim() || "Friend";
      state.name = n.slice(0, 40); persist();
      var qs = [
        "What does " + n + " need to do next?",
        "If a friend told " + n + " about this, what would " + n + " say to them?",
        n + ", what is one small step you can take in the next hour?",
        "A year from now, how much will this matter to " + n + "?"
      ];
      out.textContent = "";
      out.appendChild(h("p", { class: "out-label" }, "Ask yourself out loud:"));
      var ul = h("ul", { class: "q-list" });
      qs.forEach(function (q) { ul.appendChild(h("li", null, q)); });
      out.appendChild(ul);
      var keep = h("button", { type: "button", class: "btn btn-small" }, "Save these questions");
      keep.addEventListener("click", function () {
        addEntry(exp, state, persist, (worry.input.value.trim() ? "Worry: " + worry.input.value.trim() + "\n\n" : "") + qs.join("\n"));
        flash(keep); list.refresh();
      });
      out.appendChild(keep);
    });
    box.appendChild(h("div", { class: "btn-row" }, [go]));
    box.appendChild(out);
    box.appendChild(list.el);
  };

  /* ---------- Temptation bundle builder ---------- */
  tools.bundle = function (exp, box, state, persist) {
    heading("Bundle builder", "Pair a task you avoid with a treat you love. The rule: the treat only happens during the task.").forEach(function (n) { if (n) box.appendChild(n); });
    var hard = field({ key: "hard", label: "The task I keep avoiding", ph: "Walking, folding laundry, paperwork" }, "bd");
    var treat = field({ key: "treat", label: "The treat I really enjoy", ph: "My favorite podcast, an audiobook, a show" }, "bd");
    box.appendChild(hard.el); box.appendChild(treat.el);
    var out = outputCard("rule");
    var go = h("button", { type: "button", class: "btn btn-primary" }, "Make my bundle rule");
    var list = entriesList(exp, state, persist, "bundle rules");
    go.addEventListener("click", function () {
      var a = hard.input.value.trim(), b = treat.input.value.trim();
      if (!a || !b) { flash(go, "Fill in both boxes"); return; }
      var rule = "I only get to enjoy " + b + " while I am " + a + ".";
      out.textContent = "";
      out.appendChild(h("p", { class: "big-rule" }, rule));
      var row = h("div", { class: "btn-row" });
      var keep = h("button", { type: "button", class: "btn btn-small" }, "Save");
      var pr = h("button", { type: "button", class: "btn btn-small" }, "🖨 Print a card");
      keep.addEventListener("click", function () { addEntry(exp, state, persist, rule); flash(keep); list.refresh(); });
      pr.addEventListener("click", function () { LAB.printOnly(out); });
      row.appendChild(keep); row.appendChild(pr);
      out.appendChild(row);
    });
    box.appendChild(h("div", { class: "btn-row" }, [go]));
    box.appendChild(out);
    box.appendChild(list.el);
  };

  /* ---------- When-where-what planner (implementation intentions) ---------- */
  tools.plan = function (exp, box, state, persist) {
    heading("When-and-where planner", "Turn a vague goal into a plan your brain can follow, then put it on your calendar.").forEach(function (n) { if (n) box.appendChild(n); });
    var what = field({ key: "what", label: "What will you do?", ph: "walk for 20 minutes" }, "pl");
    var cue = field({ key: "cue", label: "Right after what?", ph: "breakfast" }, "pl");
    var where = field({ key: "where", label: "Where? (optional)", ph: "around the block" }, "pl");
    var days = ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday", "Sunday"];
    var codes = ["MO", "TU", "WE", "TH", "FR", "SA", "SU"];
    var dayBoxes = days.map(function (d, i) {
      var c = h("input", { type: "checkbox", id: "pl-day-" + i, value: d });
      return { input: c, el: h("label", { class: "day-pick", for: "pl-day-" + i }, [c, d.slice(0, 3)]) };
    });
    var time = h("input", { type: "time", id: "pl-time", value: "08:00" });
    box.appendChild(what.el); box.appendChild(cue.el); box.appendChild(where.el);
    box.appendChild(h("div", { class: "field" }, [h("p", { class: "field-label" }, "Which days?"), h("div", { class: "day-row" }, dayBoxes.map(function (d) { return d.el; }))]));
    box.appendChild(h("div", { class: "field" }, [h("label", { class: "field-label", for: "pl-time" }, "About what time? (for your calendar reminder)"), time]));
    var out = outputCard("rule");
    var go = h("button", { type: "button", class: "btn btn-primary" }, "Build my plan");
    var list = entriesList(exp, state, persist, "plans");

    function joinDays(list) {
      if (list.length === 7) return "every day";
      if (list.length === 1) return "on " + list[0];
      return "on " + list.slice(0, -1).join(", ") + " and " + list[list.length - 1];
    }

    go.addEventListener("click", function () {
      var w = what.input.value.trim(), c = cue.input.value.trim(), p = where.input.value.trim();
      var picked = dayBoxes.filter(function (d) { return d.input.checked; });
      if (!w || !c || !picked.length) { flash(go, "Add what, after what, and days"); return; }
      var sentence = "After " + c + " " + joinDays(picked.map(function (d) { return d.input.value; })) + ", I will " + w + (p ? " " + (/^(at|in|on|around|near|by)\b/i.test(p) ? p : "at " + p) : "") + ".";
      out.textContent = "";
      out.appendChild(h("p", { class: "big-rule" }, sentence));
      var row = h("div", { class: "btn-row" });
      var keep = h("button", { type: "button", class: "btn btn-small" }, "Save");
      var cal = h("button", { type: "button", class: "btn btn-small" }, "📅 Add to my calendar");
      var pr = h("button", { type: "button", class: "btn btn-small" }, "🖨 Print");
      keep.addEventListener("click", function () { addEntry(exp, state, persist, sentence); flash(keep); list.refresh(); });
      cal.addEventListener("click", function () {
        var byday = picked.map(function (d) { return codes[days.indexOf(d.input.value)]; }).join(",");
        var start = new Date();
        while (picked.map(function (d) { return d.input.value; }).indexOf(days[(start.getDay() + 6) % 7]) === -1) start.setDate(start.getDate() + 1);
        var date = start.getFullYear() + "-" + LAB.pad(start.getMonth() + 1) + "-" + LAB.pad(start.getDate());
        LAB.download("my-plan.ics", LAB.makeIcs({ title: w.charAt(0).toUpperCase() + w.slice(1), description: sentence + "\n\nFrom Lab of One", date: date, time: time.value || "08:00", minutes: 30, rrule: "FREQ=WEEKLY;BYDAY=" + byday }), "text/calendar");
      });
      pr.addEventListener("click", function () { LAB.printOnly(out); });
      row.appendChild(keep); row.appendChild(cal); row.appendChild(pr);
      out.appendChild(row);
      out.appendChild(h("p", { class: "hint" }, "The calendar file opens in Google Calendar, Apple Calendar, or Outlook. It goes straight to your own calendar. We never see it."));
    });
    box.appendChild(h("div", { class: "btn-row" }, [go]));
    box.appendChild(out);
    box.appendChild(list.el);
  };

  /* ---------- Dream, obstacle, plan (mental contrasting) ---------- */
  tools.obstacle = function (exp, box, state, persist) {
    heading("Dream, obstacle, plan", "Four short answers. Take a moment to really picture each one.").forEach(function (n) { if (n) box.appendChild(n); });
    var f = [
      field({ key: "wish", label: "1. My wish: what do I want?", ph: "Practice violin every day this month" }, "ob"),
      field({ key: "best", label: "2. The best result: picture it. How will it feel?", kind: "area", ph: "" }, "ob"),
      field({ key: "obstacle", label: "3. The obstacle inside me: what usually stops me?", ph: "I feel tired after dinner and grab my phone" }, "ob"),
      field({ key: "plan", label: "4. My plan: what will I do when that happens?", ph: "put my phone in the kitchen and open my case" }, "ob")
    ];
    f.forEach(function (x) { box.appendChild(x.el); });
    var out = outputCard("rule");
    var go = h("button", { type: "button", class: "btn btn-primary" }, "Make my if-then card");
    var list = entriesList(exp, state, persist, "plans");
    go.addEventListener("click", function () {
      var v = {}; f.forEach(function (x) { v[x.key] = x.input.value.trim(); });
      if (!v.wish || !v.obstacle || !v.plan) { flash(go, "Fill in 1, 3 and 4"); return; }
      var ifThen = "If " + v.obstacle.replace(/^if\s+/i, "") + ", then I will " + v.plan.replace(/^(then\s+)?(i will\s+)?/i, "") + ".";
      var text = "Wish: " + v.wish + (v.best ? "\nBest result: " + v.best : "") + "\nObstacle: " + v.obstacle + "\n\n" + ifThen;
      out.textContent = "";
      out.appendChild(h("p", { class: "out-label" }, "Wish: " + v.wish));
      out.appendChild(h("p", { class: "big-rule" }, ifThen));
      var row = h("div", { class: "btn-row" });
      var keep = h("button", { type: "button", class: "btn btn-small" }, "Save");
      var pr = h("button", { type: "button", class: "btn btn-small" }, "🖨 Print a card");
      keep.addEventListener("click", function () { addEntry(exp, state, persist, text, v); flash(keep); list.refresh(); });
      pr.addEventListener("click", function () { LAB.printOnly(out); });
      row.appendChild(keep); row.appendChild(pr);
      out.appendChild(row);
    });
    box.appendChild(h("div", { class: "btn-row" }, [go]));
    box.appendChild(out);
    box.appendChild(list.el);
  };

  /* ---------- Gratitude message builder ---------- */
  tools.gratitude = function (exp, box, state, persist) {
    heading("Thank-you message builder", "Answer three questions. We turn them into a message you can send by text or email.").forEach(function (n) { if (n) box.appendChild(n); });
    var who = field({ key: "who", label: "Who changed your life?", ph: "Mrs. Jensen" }, "gr");
    var did = field({ key: "did", label: "What exactly did they do?", kind: "area", ph: "You stayed after class to help me with..." }, "gr");
    var meant = field({ key: "meant", label: "What difference did it make?", kind: "area", ph: "Because of that, I..." }, "gr");
    var me = field({ key: "me", label: "Your name (to sign it)", ph: "" }, "gr");
    me.input.value = state.name || "";
    [who, did, meant, me].forEach(function (x) { box.appendChild(x.el); });
    var out = outputCard("letter-out");
    var go = h("button", { type: "button", class: "btn btn-primary" }, "Write my message");
    var list = entriesList(exp, state, persist, "messages");
    go.addEventListener("click", function () {
      var w = who.input.value.trim(), d = did.input.value.trim(), m = meant.input.value.trim(), n = me.input.value.trim();
      if (!w || !d) { flash(go, "Add who and what they did"); return; }
      if (n) { state.name = n.slice(0, 40); persist(); }
      var msg = "Dear " + w + ",\n\nI have been meaning to tell you this for a long time. " +
        d.replace(/\s*$/, "") + (/[.!?]$/.test(d) ? "" : ".") +
        (m ? "\n\n" + m.replace(/\s*$/, "") + (/[.!?]$/.test(m) ? "" : ".") : "") +
        "\n\nThank you. It meant more than you know." + (n ? "\n\n" + n : "");
      out.textContent = "";
      var area = h("textarea", { rows: "9", class: "msg", "aria-label": "Your message (you can edit it)" });
      area.value = msg;
      out.appendChild(h("p", { class: "out-label" }, "Your message. Edit anything you like:"));
      out.appendChild(area);
      var row = h("div", { class: "btn-row" });
      var copy = h("button", { type: "button", class: "btn btn-small" }, "Copy message");
      var mail = h("button", { type: "button", class: "btn btn-small" }, "✉ Open in my email");
      var keep = h("button", { type: "button", class: "btn btn-small" }, "Save");
      copy.addEventListener("click", function () { LAB.copy(area.value, copy); });
      mail.addEventListener("click", function () {
        location.href = "mailto:?subject=" + encodeURIComponent("Thank you") + "&body=" + encodeURIComponent(area.value);
      });
      keep.addEventListener("click", function () { addEntry(exp, state, persist, area.value); flash(keep); list.refresh(); });
      row.appendChild(copy); row.appendChild(mail); row.appendChild(keep);
      out.appendChild(row);
    });
    box.appendChild(h("div", { class: "btn-row" }, [go]));
    box.appendChild(out);
    box.appendChild(list.el);
  };

  /* ---------- Letter from your 80-year-old self, delivered by your own calendar ---------- */
  tools.letter = function (exp, box, state, persist) {
    heading("Letter from your 80-year-old self", "Write as the older you, looking back with gratitude. Then send it to your own calendar to open on a future date.").forEach(function (n) { if (n) box.appendChild(n); });
    var prompts = h("ul", { class: "prompts" }, [
      h("li", null, "Thank you for starting..."),
      h("li", null, "Thank you for stopping..."),
      h("li", null, "I am so glad you spent more time with..."),
      h("li", null, "The choice that mattered most was...")
    ]);
    box.appendChild(h("div", { class: "field" }, [h("p", { class: "field-label" }, "Ideas to get started"), prompts]));
    var text = h("textarea", { id: "lt-text", rows: "10", maxlength: "6000", placeholder: "Dear younger me,\n\n" });
    var dateIn = h("input", { type: "date", id: "lt-date" });
    var d = new Date(); d.setFullYear(d.getFullYear() + 1);
    dateIn.value = d.getFullYear() + "-" + LAB.pad(d.getMonth() + 1) + "-" + LAB.pad(d.getDate());
    box.appendChild(h("div", { class: "field" }, [h("label", { class: "field-label", for: "lt-text" }, "Your letter"), text]));
    box.appendChild(h("div", { class: "field" }, [h("label", { class: "field-label", for: "lt-date" }, "Open it again on"), dateIn]));
    var list = entriesList(exp, state, persist, "letters");
    var save = h("button", { type: "button", class: "btn btn-primary" }, "Save my letter");
    var cal = h("button", { type: "button", class: "btn" }, "📅 Send it to my future calendar");
    var pr = h("button", { type: "button", class: "btn" }, "🖨 Print");
    function letter() { return text.value.trim(); }
    save.addEventListener("click", function () {
      if (!letter()) { flash(save, "Write your letter first"); return; }
      addEntry(exp, state, persist, letter()); flash(save); list.refresh();
    });
    cal.addEventListener("click", function () {
      if (!letter()) { flash(cal, "Write your letter first"); return; }
      LAB.download("letter-to-my-future-self.ics", LAB.makeIcs({
        title: "Open your letter from your 80-year-old self",
        description: letter() + "\n\nWritten on " + LAB.niceDate(LAB.today()) + " with Lab of One.",
        date: dateIn.value || LAB.today()
      }), "text/calendar");
    });
    pr.addEventListener("click", function () {
      if (!letter()) { flash(pr, "Write your letter first"); return; }
      var sheet = h("div", { class: "letter-print" }, [h("p", { class: "entry-date" }, LAB.niceDate(LAB.today())), h("p", { class: "entry-text" }, letter())]);
      box.appendChild(sheet);
      LAB.printOnly(sheet);
      setTimeout(function () { sheet.remove(); }, 2000);
    });
    box.appendChild(h("div", { class: "btn-row" }, [save, cal, pr]));
    box.appendChild(h("p", { class: "hint" }, "Your letter never touches our servers. The calendar file places it inside an event on your own calendar, on the date you choose."));
    box.appendChild(list.el);
  };

  /* ---------- Cognitive defusion ---------- */
  tools.defusion = function (exp, box, state, persist) {
    heading("Thought unhooker", "Type a thought that keeps bothering you. Watch it change as you step back from it.").forEach(function (n) { if (n) box.appendChild(n); });
    var t = field({ key: "thought", label: "The thought", ph: "I'm going to fail" }, "df");
    box.appendChild(t.el);
    var out = outputCard("defuse");
    var go = h("button", { type: "button", class: "btn btn-primary" }, "Step back from it");
    var list = entriesList(exp, state, persist, "thoughts");
    go.addEventListener("click", function () {
      var raw = t.input.value.trim().replace(/[.!]+$/, "");
      if (!raw) { flash(go, "Type a thought first"); return; }
      var th = raw.charAt(0).toLowerCase() === "i" && /^i\b|^i'/i.test(raw) ? "I" + raw.slice(1) : raw.charAt(0).toLowerCase() + raw.slice(1);
      var steps = [
        raw + ".",
        "I'm having the thought that " + th + ".",
        "I notice I'm having the thought that " + th + ".",
        "Thanks, mind. I hear you. Now back to what matters."
      ];
      out.textContent = "";
      var ol = h("ol", { class: "defuse-steps" });
      steps.forEach(function (s, i) { ol.appendChild(h("li", { class: "d" + i }, s)); });
      out.appendChild(h("p", { class: "out-label" }, "Read each line slowly, out loud if you can:"));
      out.appendChild(ol);
      var keep = h("button", { type: "button", class: "btn btn-small" }, "Save");
      keep.addEventListener("click", function () { addEntry(exp, state, persist, steps.join("\n")); flash(keep); list.refresh(); });
      out.appendChild(keep);
      out.appendChild(h("p", { class: "hint" }, "If thoughts like this are heavy or constant, a counselor or doctor can help. In the US you can call or text 988 anytime."));
    });
    box.appendChild(h("div", { class: "btn-row" }, [go]));
    box.appendChild(out);
    box.appendChild(list.el);
  };

  /* ---------- Guided breathing (cyclic sighing) ---------- */
  tools.breathe = function (exp, box) {
    heading("Guided breathing", "Follow the circle. Breathe in, take a small extra sip of air, then breathe out slowly.").forEach(function (n) { if (n) box.appendChild(n); });
    var circle = h("div", { class: "breath-circle" }, [h("span", { class: "breath-word" }, "Ready")]);
    var word = circle.firstChild;
    var timeLeft = h("p", { class: "timer-left" }, "");
    var mins = h("select", { id: "br-min", "aria-label": "Minutes" }, [
      h("option", { value: "1" }, "1 minute"), h("option", { value: "3", selected: true }, "3 minutes"), h("option", { value: "5" }, "5 minutes")
    ]);
    var start = h("button", { type: "button", class: "btn btn-primary" }, "Start");
    var timer = null, phaseTimer = null, endAt = 0;
    var phases = [
      { word: "Breathe in", cls: "in", ms: 2500 },
      { word: "Sip in a little more", cls: "sip", ms: 1000 },
      { word: "Slowly breathe out", cls: "out", ms: 6000 }
    ];
    function stop(msg) {
      clearTimeout(phaseTimer); clearInterval(timer); timer = null;
      circle.className = "breath-circle";
      word.textContent = msg || "Ready";
      timeLeft.textContent = "";
      start.textContent = "Start";
    }
    function run(i) {
      if (Date.now() >= endAt) { stop("Done. Notice how you feel."); return; }
      var p = phases[i % 3];
      circle.style.transitionDuration = (p.ms / 1000) + "s";
      circle.className = "breath-circle " + p.cls;
      word.textContent = p.word;
      phaseTimer = setTimeout(function () { run(i + 1); }, p.ms);
    }
    start.addEventListener("click", function () {
      if (timer) { stop(); return; }
      endAt = Date.now() + parseInt(mins.value, 10) * 60000;
      start.textContent = "Stop";
      timer = setInterval(function () {
        var s = Math.max(0, Math.round((endAt - Date.now()) / 1000));
        timeLeft.textContent = Math.floor(s / 60) + ":" + LAB.pad(s % 60) + " left";
      }, 250);
      run(0);
    });
    box.appendChild(circle);
    box.appendChild(timeLeft);
    box.appendChild(h("div", { class: "btn-row center" }, [mins, start]));
    box.appendChild(h("p", { class: "hint center" }, "Breathe gently. If you feel dizzy or light-headed, stop and breathe normally."));
  };

  /* ---------- Step-by-step timer ---------- */
  tools.timer = function (exp, box) {
    var t = exp.tool;
    heading(t.heading, "Press start and follow the steps. The highlighted step moves along as time passes.").forEach(function (n) { if (n) box.appendChild(n); });
    var ol = h("ol", { class: "timer-steps" });
    var items = t.steps.map(function (s) { var li = h("li", null, s); ol.appendChild(li); return li; });
    var clock = h("p", { class: "timer-clock" }, t.minutes + ":00");
    var bar = h("div", { class: "progress" }, [h("div", { class: "progress-fill" })]);
    var start = h("button", { type: "button", class: "btn btn-primary" }, "Start " + t.minutes + "-minute timer");
    var iv = null;
    function stop(msg) {
      clearInterval(iv); iv = null;
      start.textContent = "Start " + t.minutes + "-minute timer";
      if (msg) clock.textContent = msg;
    }
    start.addEventListener("click", function () {
      if (iv) { stop(t.minutes + ":00"); items.forEach(function (li) { li.classList.remove("now", "done"); }); bar.firstChild.style.width = "0%"; return; }
      var total = t.minutes * 60000, end = Date.now() + total;
      start.textContent = "Stop";
      iv = setInterval(function () {
        var left = Math.max(0, end - Date.now());
        var s = Math.round(left / 1000);
        clock.textContent = Math.floor(s / 60) + ":" + LAB.pad(s % 60);
        var frac = 1 - left / total;
        bar.firstChild.style.width = (frac * 100).toFixed(1) + "%";
        var cur = Math.min(items.length - 1, Math.floor(frac * items.length));
        items.forEach(function (li, i) { li.classList.toggle("now", i === cur); li.classList.toggle("done", i < cur); });
        if (left <= 0) { stop("Done! Now rate yourself above."); items.forEach(function (li) { li.classList.add("done"); li.classList.remove("now"); }); }
      }, 250);
    });
    box.appendChild(ol);
    box.appendChild(clock);
    box.appendChild(bar);
    box.appendChild(h("div", { class: "btn-row" }, [start]));
  };

  LAB.tools = {
    mount: function (exp, box, state, persist) {
      var fn = tools[exp.tool && exp.tool.type];
      if (fn) fn(exp, box, state, persist);
    }
  };
})();
