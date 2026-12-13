/* Progressive enhancement only. Without JavaScript every update is shown,
   and the example stays the two slides it is in the HTML. */

(function () {
  "use strict";

  /* ---------- Updates: show three, expand for the rest ---------- */

  var VISIBLE = 3;
  var feed = document.getElementById("feed");
  var more = document.getElementById("feed-toggle");

  if (feed && more) {
    var items = feed.querySelectorAll(".feed-item");
    var extra = Array.prototype.slice.call(items, VISIBLE);

    if (extra.length) {
      var expanded = false;

      function render() {
        extra.forEach(function (item) { item.hidden = !expanded; });
        more.setAttribute("aria-expanded", expanded ? "true" : "false");
        more.textContent = expanded
          ? "Show fewer updates"
          : "View more updates (" + extra.length + ")";
      }

      more.addEventListener("click", function () {
        expanded = !expanded;
        render();
        if (expanded) {
          // Move focus to the first update that just appeared, so keyboard
          // and screen reader users land on the new content.
          extra[0].setAttribute("tabindex", "-1");
          extra[0].focus();
        }
      });

      render();
      more.hidden = false;
    }
  }


  /* ---------- Other tools: one at a time, like a slide ---------- */

  var toolList = document.querySelector(".tool-list");

  if (toolList && toolList.querySelectorAll(".tool-row").length > 1) {
    setUpDeck(toolList);
  }

  // Without JavaScript the tools are a plain list. With it they become one
  // centred slide and a pair of arrows, which is far less to scroll past.
  function setUpDeck(list) {
    var rows = list.querySelectorAll(".tool-row");
    var back = makeArrow("Previous tool", "\u2190");
    var forward = makeArrow("Next tool", "\u2192");
    var count = document.createElement("span");
    var nav = document.createElement("p");
    var at = 0;

    function show(next) {
      // the modulo brings -1 and the length back inside, so the arrows wrap
      at = (next + rows.length) % rows.length;
      rows.forEach(function (row, i) { row.classList.toggle("is-current", i === at); });
      count.textContent = at + 1 + " of " + rows.length;
    }

    back.addEventListener("click", function () { show(at - 1); });
    forward.addEventListener("click", function () { show(at + 1); });

    nav.addEventListener("keydown", function (event) {
      if (event.key === "ArrowLeft") { show(at - 1); }
      if (event.key === "ArrowRight") { show(at + 1); }
    });

    list.classList.add("tool-deck");
    list.setAttribute("aria-live", "polite");
    nav.className = "tool-nav";
    nav.append(back, count, forward);
    list.after(nav);
    show(0);
  }

  function makeArrow(label, glyph) {
    var button = document.createElement("button");

    button.type = "button";
    button.className = "button-secondary tool-arrow";
    button.setAttribute("aria-label", label);
    button.textContent = glyph;

    return button;
  }

  /* ---------- Example: run the fix one step at a time ---------- */

  var example = document.querySelector(".example");

  if (example && example.querySelectorAll(".compare-side").length === 2) {
    setUpExample(example);
  }

  // Turns the side by side before and after into one slide and a button that
  // walks through what the tool does to it.
  function setUpExample(figure) {
    var sides = figure.querySelectorAll(".compare-side");
    var slide = sides[0].querySelector(".slide");
    var title = slide.querySelector(".shape-title");
    var chip = slide.querySelector(".alt");
    var fixedAlt = sides[1].querySelector(".alt").textContent;
    var report = figure.querySelector(".example-report");

    var steps = [
      {
        label: "Fix reading order",
        done: "Reading order fixed. The title is read first now, then the picture, then the body text.",
        run: function () { slide.prepend(title); return title; }
      },
      {
        label: "Add alt text",
        done: "Alt text added to the picture.",
        run: function () {
          chip.textContent = fixedAlt;
          chip.className = "alt alt-added";
          return chip.closest(".shape");
        }
      },
      {
        label: "Show the report",
        done: "The report says what was fixed, and flags the one thing a person still has to decide.",
        run: function () { report.hidden = false; }
      }
    ];

    report.hidden = true;

    buildControls(figure, sides, slide, steps, function () {
      slide.append(title);
      chip.textContent = "No alt text";
      chip.className = "alt alt-missing";
      report.hidden = true;
    });
  }

  // The button and the line of text under the slide. Everything that changes
  // between clicks lives in `at`, which is the number of steps run so far.
  function buildControls(figure, sides, slide, steps, reset) {
    var button = document.createElement("button");
    var status = document.createElement("p");
    var at = 0;

    button.type = "button";
    button.className = "button example-run";
    status.className = "example-status";
    status.setAttribute("role", "status");

    sides[1].hidden = true;
    sides[0].querySelector("h3").textContent = "The slide";
    figure.classList.add("example-live");

    function render() {
      // the button always names the step it is about to run, so the numbering
      // runs ahead of `at` by one
      button.textContent = at === steps.length
        ? "Start over"
        : "Step " + (at + 1) + ": " + steps[at].label;
      status.textContent = at === 0
        ? "The picture is read first and has no description."
        : steps[at - 1].done;
    }

    button.addEventListener("click", function () {
      var changed;

      if (at === steps.length) {
        reset();
        at = 0;
      } else {
        changed = steps[at].run();
        at += 1;
      }

      highlight(slide, changed);
      render();
    });

    render();
    figure.append(status, button);
  }

  // A ring around whatever the last step touched, so the change is easy to spot.
  function highlight(slide, shape) {
    slide.querySelectorAll(".is-changed").forEach(function (old) {
      old.classList.remove("is-changed");
    });

    if (shape) {
      shape.classList.add("is-changed");
    }
  }
})();
