/* ==========================================================================
   2026 — From Data to Impact
   Application logic. Renders content.js into the page, then wires the
   timeline, chapter artifacts, thread map, dialogs and keyboard controls.
   No dependencies. No tracking.
   ========================================================================== */

(function () {
  "use strict";

  var DATA = window.YEAR_REVIEW;
  if (!DATA || !DATA.chapters) return;

  var doc = document;
  var $ = function (selector, root) { return (root || doc).querySelector(selector); };
  var $$ = function (selector, root) { return Array.prototype.slice.call((root || doc).querySelectorAll(selector)); };
  var motionQuery = window.matchMedia("(prefers-reduced-motion: reduce)");
  var narrowQuery = window.matchMedia("(max-width: 720px)");
  var chapters = DATA.chapters;
  var chapterIds = chapters.map(function (chapter) { return chapter.id; });
  var activeChapterId = "";
  var previewTimer = 0;

  /* --------------------------------------------------------------------
     Helpers
     -------------------------------------------------------------------- */
  function escapeHtml(value) {
    return String(value)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;")
      .replace(/'/g, "&#39;");
  }

  function clamp(value, min, max) {
    return Math.min(max, Math.max(min, value));
  }

  function statusMarkup(status) {
    var label = DATA.meta.statusLabels[status] || status;
    return '<span class="status status--' + escapeHtml(status) + '">' + escapeHtml(label) + "</span>";
  }

  function icon(name) {
    var paths = {
      compass:
        '<circle cx="12" cy="12" r="8.5"/><path d="m15.2 8.8-2 4.4-4.4 2 2-4.4 4.4-2Z"/>',
      scales:
        '<path d="M12 3.5v16M7 20h10M7 6.5h10M5 6.5l-2.5 6h5L5 6.5ZM19 6.5l-2.5 6h5L19 6.5Z"/><path d="M2.5 12.5a2.5 2.5 0 0 0 5 0M16.5 12.5a2.5 2.5 0 0 0 5 0"/>',
      layers:
        '<path d="m12 3.5 8.5 4.5-8.5 4.5L3.5 8 12 3.5Z"/><path d="m3.5 12 8.5 4.5 8.5-4.5M3.5 16l8.5 4.5 8.5-4.5"/>',
      monitor:
        '<rect x="3" y="4.5" width="18" height="12" rx="1.5"/><path d="M9 20h6M12 16.5V20M6.5 8.5h5M6.5 11.5h8"/>',
      workflow:
        '<rect x="3" y="3.5" width="6" height="6" rx="1"/><rect x="15" y="14.5" width="6" height="6" rx="1"/><path d="M9 6.5h4.5a3 3 0 0 1 3 3v5M6 9.5v5a3 3 0 0 0 3 3h6"/>',
      prototype:
        '<rect x="3" y="3.5" width="18" height="17" rx="1.5"/><path d="M3 8.5h18M8 8.5v12M11.5 12.5h6M11.5 16h4"/>',
      mask:
        '<path d="M4 5.5c2.6-1 5.2-1 8 0 2.8-1 5.4-1 8 0v5c0 4.8-3.4 8.2-8 10-4.6-1.8-8-5.2-8-10v-5Z"/><path d="M8.5 10.5c.8-.7 1.9-.7 2.7 0M12.8 10.5c.8-.7 1.9-.7 2.7 0M9.5 15c1.7 1 3.3 1 5 0"/>',
      shield:
        '<path d="M12 3.5 19.5 6v5.5c0 4.5-3.1 7.8-7.5 9-4.4-1.2-7.5-4.5-7.5-9V6L12 3.5Z"/><path d="m8.8 12 2.1 2.1 4.4-4.4"/>',
      network:
        '<circle cx="12" cy="5" r="2"/><circle cx="5" cy="18" r="2"/><circle cx="19" cy="18" r="2"/><circle cx="12" cy="12.5" r="2.5"/><path d="m10.8 7 1 3.1M7 16.4l2.8-2.2M17 16.4l-2.8-2.2"/>',
      terminal:
        '<rect x="3" y="4" width="18" height="16" rx="1.5"/><path d="m7 9 3 3-3 3M12.5 15H17"/>',
      check:
        '<circle cx="12" cy="12" r="8.5"/><path d="m8.5 12 2.4 2.4 4.6-4.8"/>',
      eye:
        '<path d="M2.5 12S6 5.8 12 5.8 21.5 12 21.5 12 18 18.2 12 18.2 2.5 12 2.5 12Z"/><circle cx="12" cy="12" r="3"/>',
      guitar:
        '<path d="M14.5 3.5 20 9M17.2 6.3l-1.4 1.4M12.7 9.5a4.5 4.5 0 1 0-3.2 7.7c1.1 1.1.6 2.3 1.4 3.1a2 2 0 0 0 2.8-2.8c-.8-.8-2-.3-3.1-1.4"/><path d="m9.5 12.7 1.4 1.4"/>',
      enso:
        '<path d="M19.2 8.4A8 8 0 1 0 19 16.4c1.4-2.7 1.1-6.1-.8-8.6" stroke-linecap="round"/><path d="M16.5 12.2a4.5 4.5 0 1 1-4.6-4.4"/>',
      pot:
        '<path d="M4.5 9.5h15v6a4.5 4.5 0 0 1-4.5 4.5H9a4.5 4.5 0 0 1-4.5-4.5v-6ZM2.5 11.5h2M19.5 11.5h2M8 6.5c0-1.3 1.2-1.7 1.2-3M12 6.5c0-1.3 1.2-1.7 1.2-3M16 6.5c0-1.3 1.2-1.7 1.2-3"/>',
      dog:
        '<path d="M5 10.5 4 5l3.5 2.2A8.5 8.5 0 0 1 12 6.2c1.6 0 3.1.4 4.5 1L20 5l-1 5.5v4.2c0 3-2.2 5.3-5 5.3H10c-2.8 0-5-2.3-5-5.3v-4.2Z"/><path d="M8.5 13.5h.01M15.5 13.5h.01M10 17h4M7.5 10.5h9"/>'
    };
    return (
      '<svg class="icon" viewBox="0 0 24 24" width="24" height="24" fill="none" stroke="currentColor" ' +
      'stroke-width="1.25" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false">' +
      (paths[name] || paths.compass) +
      "</svg>"
    );
  }

  function externalArrow() {
    return '<svg width="14" height="14" viewBox="0 0 16 16" aria-hidden="true" focusable="false">' +
      '<path d="M3 8h9M8.5 3.5 13 8l-4.5 4.5" fill="none" stroke="currentColor" stroke-width="1.4" ' +
      'stroke-linecap="round" stroke-linejoin="round"/></svg>';
  }

  /* --------------------------------------------------------------------
     Timeline
     -------------------------------------------------------------------- */
  function renderTimeline() {
    var track = $("#timeline-track");
    if (!track) return;

    track.innerHTML = chapters.map(function (chapter, index) {
      return (
        '<li class="timeline__step">' +
          '<button class="timeline__node" type="button" data-timeline-index="' + index + '" ' +
            'aria-pressed="' + (index === 0 ? "true" : "false") + '" aria-controls="timeline-preview">' +
            '<span class="timeline__num">Chapter ' + escapeHtml(chapter.number) + "</span>" +
            '<span class="timeline__name">' + escapeHtml(chapter.kicker) + "</span>" +
            '<span class="timeline__status">Scope documented</span>' +
          "</button>" +
        "</li>"
      );
    }).join("");

    track.addEventListener("click", function (event) {
      var button = event.target.closest("[data-timeline-index]");
      if (!button) return;
      setPreview(Number(button.getAttribute("data-timeline-index")));
    });
    track.addEventListener("focusin", function (event) {
      var button = event.target.closest("[data-timeline-index]");
      if (!button) return;
      setPreview(Number(button.getAttribute("data-timeline-index")));
    });
  }

  function setPreview(index) {
    var chapter = chapters[index];
    if (!chapter) return;
    var preview = $("#timeline-preview");
    if (!preview) return;

    if (previewTimer) window.clearTimeout(previewTimer);
    preview.classList.add("is-changing");

    previewTimer = window.setTimeout(function () {
      var idx = $("#preview-index");
      var kicker = $("#preview-kicker");
      var title = $("#preview-title");
      var deck = $("#preview-deck");
      var tags = $("#preview-tags");
      var link = $("#preview-link");

      if (idx) idx.textContent = chapter.number;
      if (kicker) kicker.textContent = chapter.kicker;
      if (title) title.textContent = chapter.title;
      if (deck) deck.textContent = chapter.deck;
      if (tags) {
        tags.innerHTML = chapter.keywords.map(function (keyword) {
          return '<li class="tag">' + escapeHtml(keyword) + "</li>";
        }).join("");
      }
      if (link) {
        link.setAttribute("href", "#" + chapter.id);
        link.setAttribute("aria-label", "Read chapter " + chapter.number + ": " + chapter.title);
      }

      $$("[data-timeline-index]").forEach(function (button) {
        button.setAttribute("aria-pressed", String(Number(button.getAttribute("data-timeline-index")) === index));
      });

      preview.classList.remove("is-changing");
    }, motionQuery.matches ? 0 : 130);
  }

  /* --------------------------------------------------------------------
     Chapters
     -------------------------------------------------------------------- */
  function renderChapters() {
    var container = $("#chapters");
    if (!container) return;
    container.innerHTML = chapters.map(renderChapter).join("");
  }

  function renderChapter(chapter, index) {
    var focus = chapter.focus.map(function (item, itemIndex) {
      return (
        '<li class="focus-card">' +
          '<span class="focus-card__index" aria-hidden="true">0' + (itemIndex + 1) + "</span>" +
          '<span class="focus-card__icon">' + icon(item.icon) + "</span>" +
          "<h3>" + escapeHtml(item.title) + "</h3>" +
          "<p>" + escapeHtml(item.text) + "</p>" +
        "</li>"
      );
    }).join("");

    var evidence = chapter.evidence.map(function (item) {
      return (
        '<li class="evidence__item">' +
          '<div class="evidence__claim"><span class="evidence__mark" aria-hidden="true"></span>' +
            "<span>" + escapeHtml(item.claim) + "</span></div>" +
          '<div class="evidence__meta">' + statusMarkup(item.status) +
            '<p class="evidence__note">' + escapeHtml(item.note) + "</p></div>" +
        "</li>"
      );
    }).join("");

    var artifact = chapter.artifact ? renderArtifact(chapter.artifact) : "";

    return (
      '<article class="chapter" id="' + chapter.id + '" data-accent="' + chapter.accent + '" ' +
        'aria-labelledby="' + chapter.id + '-title" tabindex="-1">' +
        '<div class="chapter__inner">' +
          '<aside class="chapter__aside" aria-hidden="true">' +
            '<span class="chapter__number">' + escapeHtml(chapter.number) + "</span>" +
            '<span class="chapter__aside-kicker">' + escapeHtml(chapter.kicker) + "</span>" +
            '<span class="chapter__aside-line"></span>' +
            '<span class="chapter__aside-count">' + escapeHtml(chapter.number) + " / " +
              String(chapters.length).padStart(2, "0") + "</span>" +
          "</aside>" +
          '<div class="chapter__body">' +
            '<header class="chapter__header">' +
              '<p class="eyebrow chapter__kicker"><span class="eyebrow__rule" aria-hidden="true"></span>' +
                "Chapter " + escapeHtml(chapter.number) + " · " + escapeHtml(chapter.kicker) + "</p>" +
              '<h2 class="chapter__title" id="' + chapter.id + '-title">' + escapeHtml(chapter.title) + "</h2>" +
              '<p class="chapter__deck">' + escapeHtml(chapter.deck) + "</p>" +
              '<ul class="tag-list chapter__keywords" aria-label="Chapter themes">' +
                chapter.keywords.map(function (keyword) {
                  return '<li class="tag">' + escapeHtml(keyword) + "</li>";
                }).join("") +
              "</ul>" +
            "</header>" +
            '<div class="chapter__prose">' +
              chapter.narrative.map(function (paragraph) { return "<p>" + escapeHtml(paragraph) + "</p>"; }).join("") +
            "</div>" +
            '<ul class="focus-grid" aria-label="Focus areas">' + focus + "</ul>" +
            '<blockquote class="pull-quote">' +
              "<p>“" + escapeHtml(chapter.quote.text) + "”</p>" +
              "<footer>— " + escapeHtml(chapter.quote.context) + "</footer>" +
            "</blockquote>" +
            artifact +
            '<section class="evidence" aria-labelledby="' + chapter.id + '-evidence">' +
              '<div class="evidence__head">' +
                '<h3 class="evidence__title" id="' + chapter.id + '-evidence">Evidence ledger</h3>' +
                '<p class="evidence__legend">Scope from author brief · specifics pending validation</p>' +
              "</div>" +
              "<ul>" + evidence + "</ul>" +
            "</section>" +
          "</div>" +
        "</div>" +
      "</article>"
    );
  }

  function renderArtifact(type) {
    if (type === "case-prototype") return renderCasePrototype();
    if (type === "judgment-check") return renderJudgment();
    if (type === "beyond-gallery") return renderBeyond();
    return "";
  }

  function renderCasePrototype() {
    var artifact = DATA.artifacts.casePrototype;
    var tabs = artifact.tabs.map(function (tab, index) {
      return (
        '<button class="tab" type="button" role="tab" id="proto-tab-' + tab.id + '" ' +
          'aria-selected="' + (index === 0 ? "true" : "false") + '" ' +
          'aria-controls="proto-panel-' + tab.id + '" tabindex="' + (index === 0 ? "0" : "-1") + '">' +
          escapeHtml(tab.label) +
        "</button>"
      );
    }).join("");

    var panels = artifact.tabs.map(function (tab, index) {
      var rows = tab.rows.map(function (row) {
        return (
          '<div class="record__row">' +
            '<span class="record__label">' + escapeHtml(row.label) + "</span>" +
            '<span class="record__value">' + escapeHtml(row.value) +
              (row.flag ? '<span class="flag">' + escapeHtml(row.flag) + "</span>" : "") +
            "</span>" +
          "</div>"
        );
      }).join("");

      return (
        '<div class="tabpanel" role="tabpanel" id="proto-panel-' + tab.id + '" ' +
          'aria-labelledby="proto-tab-' + tab.id + '" tabindex="0"' + (index === 0 ? "" : " hidden") + ">" +
          '<p class="tabpanel__step">' + escapeHtml(tab.step) + "</p>" +
          '<h4 class="tabpanel__heading">' + escapeHtml(tab.heading) + "</h4>" +
          '<div class="record">' + rows + "</div>" +
          '<p class="tabpanel__note">' + escapeHtml(tab.note) + "</p>" +
        "</div>"
      );
    }).join("");

    return (
      '<section class="artifact" aria-labelledby="prototype-title">' +
        '<div class="artifact__head">' +
          '<p class="eyebrow"><span class="eyebrow__rule" aria-hidden="true"></span>' +
            escapeHtml(artifact.eyebrow) + "</p>" +
          '<h3 class="artifact__title" id="prototype-title">' + escapeHtml(artifact.title) + "</h3>" +
          '<p class="artifact__note">' + escapeHtml(artifact.note) + "</p>" +
        "</div>" +
        '<div class="tabs" role="tablist" aria-label="Prototype walkthrough steps">' + tabs + "</div>" +
        panels +
      "</section>"
    );
  }

  function renderJudgment() {
    var exercise = DATA.artifacts.judgment;
    var options = exercise.options.map(function (option) {
      return (
        '<label class="option" data-judgment-option="' + option.id + '">' +
          '<input type="radio" name="judgment-option" value="' + option.id + '">' +
          '<span class="option__body">' +
            '<span class="option__label">' + escapeHtml(option.label) +
              '<span class="option__letter" aria-hidden="true">' + option.id.toUpperCase() + "</span></span>" +
            '<span class="option__text">' + escapeHtml(option.text) + "</span>" +
          "</span>" +
        "</label>"
      );
    }).join("");

    return (
      '<section class="artifact" aria-labelledby="judgment-title">' +
        '<div class="artifact__head">' +
          '<p class="eyebrow"><span class="eyebrow__rule" aria-hidden="true"></span>' +
            escapeHtml(exercise.eyebrow) + "</p>" +
          '<h3 class="artifact__title" id="judgment-title">' + escapeHtml(exercise.title) + "</h3>" +
          '<p class="judgment__intro">' + escapeHtml(exercise.intro) + "</p>" +
          '<p class="judgment__prompt">' + escapeHtml(exercise.prompt) + "</p>" +
        "</div>" +
        '<div class="tabpanel">' +
          '<fieldset class="judgment">' +
            '<legend class="visually-hidden">Choose the response you would trust</legend>' +
            '<div class="judgment__options">' + options + "</div>" +
            '<div class="judgment__actions">' +
              '<button class="button button--primary button--small" type="button" data-judgment-reveal>' +
                escapeHtml(DATA.ui.judgmentReveal) + "</button>" +
              '<button class="button button--ghost button--small" type="button" data-judgment-reset hidden>' +
                escapeHtml(DATA.ui.judgmentReset) + "</button>" +
            "</div>" +
            '<div class="judgment__feedback" id="judgment-feedback" role="status" aria-live="polite" tabindex="-1"></div>' +
          "</fieldset>" +
        "</div>" +
      "</section>"
    );
  }

  function renderBeyond() {
    var gallery = DATA.artifacts.beyond;
    var cards = gallery.items.map(function (item) {
      if (item.featured) {
        return (
          '<article class="beyond__card beyond__card--featured">' +
            '<div class="beyond__media">' +
              '<img src="assets/img/raul.svg" alt="Editorial profile illustration of Raul, a Rottweiler, drawn in warm gold and cyan on a dark ground" ' +
                'width="800" height="1000" loading="lazy" decoding="async">' +
              '<span class="beyond__caption">Raul · Rottweiler</span>' +
            "</div>" +
            '<div class="beyond__featured-copy">' +
              '<span class="beyond__icon">' + icon(item.icon) + "</span>" +
              "<h3>" + escapeHtml(item.title) + "</h3>" +
              "<p>" + escapeHtml(item.text) + "</p>" +
            "</div>" +
          "</article>"
        );
      }
      return (
        '<article class="beyond__card">' +
          '<span class="beyond__icon">' + icon(item.icon) + "</span>" +
          "<h3>" + escapeHtml(item.title) + "</h3>" +
          "<p>" + escapeHtml(item.text) + "</p>" +
        "</article>"
      );
    }).join("");

    return (
      '<section class="artifact artifact--plain" aria-labelledby="beyond-artifact-title">' +
        '<div class="artifact__head">' +
          '<p class="eyebrow"><span class="eyebrow__rule" aria-hidden="true"></span>' +
            escapeHtml(gallery.eyebrow) + "</p>" +
          '<h3 class="artifact__title" id="beyond-artifact-title">' + escapeHtml(gallery.title) + "</h3>" +
          '<p class="artifact__note">' + escapeHtml(gallery.note) + "</p>" +
        "</div>" +
        '<div class="beyond">' + cards + "</div>" +
        '<p class="beyond__note">' + escapeHtml(DATA.ui.beyondNote) + "</p>" +
      "</section>"
    );
  }

  /* --------------------------------------------------------------------
     Chapter interactions (tabs + judgment exercise)
     -------------------------------------------------------------------- */
  function setupChapterInteractions() {
    var container = $("#chapters");
    if (!container) return;

    container.addEventListener("click", function (event) {
      var tab = event.target.closest("[role='tab']");
      if (tab) { activateTab(tab); return; }

      if (event.target.closest("[data-judgment-reveal]")) {
        revealJudgment();
        return;
      }
      if (event.target.closest("[data-judgment-reset]")) {
        resetJudgment();
      }
    });

    container.addEventListener("keydown", function (event) {
      var tab = event.target.closest("[role='tab']");
      if (!tab) return;
      var list = tab.closest("[role='tablist']");
      if (!list) return;
      var tabs = $$("[role='tab']", list);
      var index = tabs.indexOf(tab);
      var next = null;

      if (event.key === "ArrowRight" || event.key === "ArrowDown") next = tabs[(index + 1) % tabs.length];
      if (event.key === "ArrowLeft" || event.key === "ArrowUp") next = tabs[(index - 1 + tabs.length) % tabs.length];
      if (event.key === "Home") next = tabs[0];
      if (event.key === "End") next = tabs[tabs.length - 1];

      if (next) {
        event.preventDefault();
        activateTab(next);
        next.focus();
      }
    });

    container.addEventListener("change", function (event) {
      if (!event.target.matches("input[name='judgment-option']")) return;
      resetJudgmentFeedback();
    });
  }

  function activateTab(tab) {
    var list = tab.closest("[role='tablist']");
    var artifact = tab.closest(".artifact");
    if (!list || !artifact) return;

    $$("[role='tab']", list).forEach(function (item) {
      var selected = item === tab;
      item.setAttribute("aria-selected", String(selected));
      item.setAttribute("tabindex", selected ? "0" : "-1");
    });

    $$("[role='tabpanel']", artifact).forEach(function (panel) {
      panel.hidden = panel.id !== tab.getAttribute("aria-controls");
    });
  }

  function revealJudgment() {
    var exercise = DATA.artifacts.judgment;
    var checked = $("input[name='judgment-option']:checked");
    var feedback = $("#judgment-feedback");
    var revealButton = $("[data-judgment-reveal]");
    var resetButton = $("[data-judgment-reset]");
    if (!feedback) return;

    if (!checked) {
      feedback.dataset.state = "neutral";
      feedback.textContent = exercise.feedback.neutral;
      return;
    }

    var selected = exercise.options.filter(function (option) { return option.id === checked.value; })[0];
    var correct = exercise.options.filter(function (option) { return option.correct; })[0];
    if (!selected) return;

    $$("[data-judgment-option]").forEach(function (label) {
      var id = label.getAttribute("data-judgment-option");
      var body = $(".option__body", label);
      if (!body) return;
      body.classList.toggle("is-correct", Boolean(correct && correct.id === id));
      body.classList.toggle("is-incorrect", id === selected.id && !selected.correct);
    });

    feedback.dataset.state = selected.correct ? "correct" : "incorrect";
    feedback.textContent = exercise.feedback[selected.correct ? "correct" : "incorrect"] +
      (selected.correct ? " " + selected.why : "");

    if (revealButton) revealButton.hidden = true;
    if (resetButton) resetButton.hidden = false;
    feedback.focus({ preventScroll: true });
  }

  function resetJudgmentFeedback() {
    var feedback = $("#judgment-feedback");
    var revealButton = $("[data-judgment-reveal]");
    var resetButton = $("[data-judgment-reset]");
    if (feedback) {
      feedback.textContent = "";
      feedback.removeAttribute("data-state");
    }
    if (revealButton) revealButton.hidden = false;
    if (resetButton) resetButton.hidden = true;
    $$("[data-judgment-option] .option__body").forEach(function (body) {
      body.classList.remove("is-correct", "is-incorrect");
    });
  }

  function resetJudgment() {
    $$("input[name='judgment-option']").forEach(function (input) { input.checked = false; });
    resetJudgmentFeedback();
    var first = $("input[name='judgment-option']");
    if (first) first.focus({ preventScroll: true });
  }

  /* --------------------------------------------------------------------
     Thread map
     -------------------------------------------------------------------- */
  function renderThreads() {
    var threads = DATA.threads;
    var deck = $("#threads-deck");
    var eyebrow = $("#threads-eyebrow-text");
    var heading = $("#threads-heading");
    if (eyebrow) eyebrow.textContent = threads.eyebrow;
    if (heading) heading.textContent = threads.title;
    if (deck) deck.textContent = threads.deck;

    var center = $("#thread-center");
    if (center) {
      var centerText = $(".thread-map__center-text", center);
      if (centerText) centerText.textContent = threads.center.text;
    }

    var nodes = $("#thread-nodes");
    if (!nodes) return;

    nodes.innerHTML = threads.nodes.map(function (node, index) {
      return (
        '<button class="thread-node thread-node--' + escapeHtml(node.id) + '" type="button" ' +
          'data-thread="' + escapeHtml(node.id) + '" aria-pressed="' + (index === 0 ? "true" : "false") + '">' +
          '<span class="thread-node__dot" aria-hidden="true"></span>' +
          '<span class="thread-node__label">' + escapeHtml(node.label) + "</span>" +
          '<span class="thread-node__summary">' + escapeHtml(node.summary) + "</span>" +
        "</button>"
      );
    }).join("");

    nodes.addEventListener("click", function (event) {
      var button = event.target.closest("[data-thread]");
      if (button) selectThread(button.getAttribute("data-thread"));
    });

    nodes.addEventListener("keydown", function (event) {
      var button = event.target.closest("[data-thread]");
      if (!button) return;
      var all = $$("[data-thread]", nodes);
      var index = all.indexOf(button);
      var next = null;
      if (event.key === "ArrowRight" || event.key === "ArrowDown") next = all[(index + 1) % all.length];
      if (event.key === "ArrowLeft" || event.key === "ArrowUp") next = all[(index - 1 + all.length) % all.length];
      if (event.key === "Home") next = all[0];
      if (event.key === "End") next = all[all.length - 1];
      if (next) {
        event.preventDefault();
        next.focus();
        selectThread(next.getAttribute("data-thread"));
      }
    });

    selectThread(threads.nodes[0].id);
  }

  function selectThread(id) {
    var threads = DATA.threads;
    var node = threads.nodes.filter(function (item) { return item.id === id; })[0];
    if (!node) return;

    $$("[data-thread]").forEach(function (button) {
      button.setAttribute("aria-pressed", String(button.getAttribute("data-thread") === id));
    });

    var title = $("#thread-detail-title");
    var text = $("#thread-detail-text");
    var link = $("#thread-detail-link");
    if (title) title.textContent = node.label;
    if (text) text.textContent = node.detail;
    if (link) {
      link.setAttribute("href", "#" + node.chapter);
      link.setAttribute("aria-label", "Go to the " + node.label + " chapter");
    }
  }

  /* --------------------------------------------------------------------
     Metadata, closing, menu, shortcuts
     -------------------------------------------------------------------- */
  function renderMeta() {
    var setText = function (selector, value) {
      var el = $(selector);
      if (el) el.textContent = value;
    };

    setText("#hero-author", DATA.meta.author);
    setText("#hero-challenge", DATA.meta.challenge);
    setText("#about-author", DATA.meta.author);
    setText("#about-challenge", DATA.meta.challenge);
    setText("#about-deadline", DATA.meta.deadline);
    setText("#about-language", DATA.meta.language);
    setText("#about-version", DATA.meta.version);
    setText("#footer-meta", DATA.meta.author + " · " + DATA.meta.challenge);
    setText("#copy-button", DATA.ui.copyLabel);
    setText("[data-print]", DATA.ui.printLabel);

    document.title = DATA.meta.title + " · " + DATA.meta.author;
    var descriptions = doc.querySelectorAll(
      'meta[name="description"], meta[property="og:description"], meta[name="twitter:description"]'
    );
    Array.prototype.forEach.call(descriptions, function (description) {
      if (DATA.meta.description) description.setAttribute("content", DATA.meta.description);
    });
  }

  function renderClosing() {
    var closing = DATA.closing;
    var body = $("#closing-body");
    var lead = $("#integrity-lead");
    var list = $("#integrity-list");
    var stamp = $("#integrity-stamp");
    var about = $("#about-body");
    var version = $("#about-version");

    if (body) body.textContent = closing.body;
    if (lead) lead.textContent = DATA.meta.integrity;
    var eyebrow = $("#closing-eyebrow");
    var title = $("#closing-title");
    var integrityTitle = $("#integrity-title");
    var aboutTitle = $("#about-title");
    if (eyebrow) eyebrow.textContent = closing.eyebrow;
    if (title) title.textContent = closing.title;
    if (integrityTitle) integrityTitle.textContent = closing.integrityTitle;
    if (aboutTitle) aboutTitle.textContent = closing.aboutTitle;
    if (list) {
      list.innerHTML = closing.integrityPoints.map(function (point) {
        return "<li>" + escapeHtml(point) + "</li>";
      }).join("");
    }
    if (stamp) {
      stamp.textContent = "Automated content audit: " + DATA.meta.contentAudit + " · " + DATA.ui.versionPrefix + " " + DATA.meta.version;
    }
    if (about) about.textContent = closing.about;
    if (version) version.textContent = DATA.meta.version;
  }

  function renderMenu() {
    var list = $("#menu-list");
    if (!list) return;

    var items = [
      { id: "top", number: "00", name: "Opening", deck: "The hero and the thesis" },
      { id: "year", number: "—", name: "Timeline", deck: "The year in five movements" }
    ].concat(chapters.map(function (chapter) {
      return { id: chapter.id, number: chapter.number, name: chapter.kicker, deck: chapter.title };
    })).concat([
      { id: "thread", number: "—", name: "The through-line", deck: "How the five movements connect" },
      { id: "notes", number: "—", name: "Integrity & about", deck: "Sources, limits and project notes" }
    ]);

    list.innerHTML = items.map(function (item) {
      return (
        '<a href="#' + escapeHtml(item.id) + '">' +
          '<span class="menu-list__num">' + escapeHtml(item.number) + "</span>" +
          '<span><span class="menu-list__name">' + escapeHtml(item.name) + "</span>" +
            '<span class="menu-list__deck">' + escapeHtml(item.deck) + "</span></span>" +
        "</a>"
      );
    }).join("");

    var meta = $("#menu-meta");
    if (meta) meta.textContent = DATA.meta.year + " — " + DATA.meta.shortTitle + " · " + DATA.meta.author;

    var menuDialog = $("#menu-dialog");
    if (menuDialog) {
      menuDialog.addEventListener("click", function (event) {
        var link = event.target.closest("a");
        if (!link) return;
        var href = link.getAttribute("href");
        var target = href && href.charAt(0) === "#" ? $(href) : null;
        if (!target) {
          menuDialog.close();
          return;
        }
        event.preventDefault();
        menuDialog.close();
        if (!target.hasAttribute("tabindex")) target.setAttribute("tabindex", "-1");
        window.setTimeout(function () { goToElement(target, true); }, 40);
      });
    }
  }

  function renderShortcuts() {
    var list = $("#shortcut-list");
    if (!list) return;
    list.innerHTML = DATA.ui.shortcuts.map(function (shortcut) {
      return "<div><dt><kbd>" + escapeHtml(shortcut.keys) + "</kbd></dt><dd>" + escapeHtml(shortcut.action) + "</dd></div>";
    }).join("");
    var hint = $("#shortcut-hint");
    if (hint) hint.textContent = DATA.ui.shortcutsHint;
  }

  /* --------------------------------------------------------------------
     Dialogs
     -------------------------------------------------------------------- */
  function setupDialogs() {
    var menuDialog = $("#menu-dialog");
    var shortcutsDialog = $("#shortcuts-dialog");
    var menuTrigger = $("[data-open-menu]");

    function openMenu(trigger) {
      if (!menuDialog) return;
      menuDialog.showModal();
      if (menuTrigger) menuTrigger.setAttribute("aria-expanded", "true");
      var firstLink = $("a", menuDialog);
      if (firstLink) firstLink.focus({ preventScroll: true });
      else menuDialog.setAttribute("tabindex", "-1");
    }

    function openShortcuts() {
      if (!shortcutsDialog) return;
      shortcutsDialog.showModal();
      var close = $("[data-close-dialog]", shortcutsDialog);
      if (close) close.focus({ preventScroll: true });
    }

    doc.addEventListener("click", function (event) {
      if (event.target.closest("[data-open-menu]")) {
        event.preventDefault();
        openMenu(event.target.closest("[data-open-menu]"));
      }
      if (event.target.closest("[data-open-shortcuts]")) {
        event.preventDefault();
        openShortcuts();
      }
      if (event.target.closest("[data-close-dialog]")) {
        var dialog = event.target.closest("dialog");
        if (dialog) dialog.close();
      }
    });

    [menuDialog, shortcutsDialog].forEach(function (dialog) {
      if (!dialog) return;
      dialog.addEventListener("click", function (event) {
        if (event.target === dialog) dialog.close();
      });
      dialog.addEventListener("close", function () {
        if (dialog === menuDialog && menuTrigger) menuTrigger.setAttribute("aria-expanded", "false");
      });
    });

    if (menuDialog) {
      menuDialog.addEventListener("close", function () {
        if (menuTrigger) menuTrigger.focus({ preventScroll: true });
      });
    }
  }

  /* --------------------------------------------------------------------
     Scroll, progress, active chapter
     -------------------------------------------------------------------- */
  function setupScroll() {
    var header = $("#site-header");
    var fill = $("#progress-fill");
    var timelineFill = $("#timeline-fill");
    var ticking = false;
    var sections = [
      { el: $("#top"), id: "top" },
      { el: $("#year"), id: "year" }
    ].concat(chapters.map(function (chapter) {
      return { el: $("#" + chapter.id), id: chapter.id };
    })).concat([
      { el: $("#thread"), id: "thread" },
      { el: $("#notes"), id: "notes" }
    ]).filter(function (item) { return item.el; });

    function update() {
      ticking = false;
      var scrollY = window.scrollY || window.pageYOffset;
      var height = doc.documentElement.scrollHeight - window.innerHeight;
      var progress = height > 0 ? clamp(scrollY / height, 0, 1) : 0;
      if (fill) fill.style.transform = "scaleX(" + progress + ")";

      if (header) header.classList.toggle("is-scrolled", scrollY > 24);

      var probe = scrollY + window.innerHeight * 0.38;
      var current = "top";
      sections.forEach(function (section) {
        var top = section.el.getBoundingClientRect().top + scrollY;
        if (top <= probe) current = section.id;
      });

      if (current !== activeChapterId) {
        activeChapterId = current;
        $$("[data-nav]").forEach(function (link) {
          var match = link.getAttribute("data-nav") === current;
          if (match) link.setAttribute("aria-current", "true");
          else link.removeAttribute("aria-current");
        });
      }

      if (timelineFill) {
        var firstChapter = $("#" + chapters[0].id);
        var lastChapter = $("#" + chapters[chapters.length - 1].id);
        if (firstChapter && lastChapter) {
          var start = firstChapter.getBoundingClientRect().top + scrollY - window.innerHeight * 0.7;
          var end = lastChapter.getBoundingClientRect().bottom + scrollY - window.innerHeight * 0.35;
          var lineProgress = end > start ? clamp((probe - start) / (end - start), 0, 1) : 0;
          timelineFill.style.setProperty("--fill", (lineProgress * 100).toFixed(2) + "%");
        }
      }
    }

    function onScroll() {
      if (ticking) return;
      ticking = true;
      window.requestAnimationFrame(update);
    }

    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll, { passive: true });
    update();

    if (narrowQuery.addEventListener) {
      narrowQuery.addEventListener("change", onScroll);
    }
  }

  function setupReveal() {
    var items = $$(".reveal, .chapter");
    if (!("IntersectionObserver" in window) || motionQuery.matches) {
      items.forEach(function (item) { item.classList.add("is-visible"); });
      return;
    }

    var observer = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          entry.target.classList.add("is-visible");
          observer.unobserve(entry.target);
        }
      });
    }, { rootMargin: "0px 0px -8% 0px", threshold: 0.08 });

    items.forEach(function (item) { observer.observe(item); });

    window.setTimeout(function () {
      items.forEach(function (item) { item.classList.add("is-visible"); });
    }, 6000);
  }

  /* --------------------------------------------------------------------
     Keyboard navigation
     -------------------------------------------------------------------- */
  function setupKeyboard() {
    doc.addEventListener("keydown", function (event) {
      if (event.defaultPrevented) return;
      if (event.metaKey || event.ctrlKey || event.altKey) return;
      if (doc.querySelector("dialog[open]")) return;

      var target = event.target;
      var tag = (target.tagName || "").toLowerCase();
      var textEntry =
        tag === "textarea" ||
        tag === "select" ||
        target.isContentEditable ||
        (tag === "input" && !/^(radio|checkbox|button|submit|reset|range|color|file)$/.test(target.type || "text"));
      if (textEntry) return;

      var key = event.key;
      var lower = key.toLowerCase();

      if (key === "?") {
        event.preventDefault();
        var shortcutsTrigger = $("[data-open-shortcuts]");
        if (shortcutsTrigger) shortcutsTrigger.click();
        return;
      }

      if (lower === "m") {
        event.preventDefault();
        var menuTrigger = $("[data-open-menu]");
        if (menuTrigger) menuTrigger.click();
        return;
      }

      if (lower === "t") {
        event.preventDefault();
        goToElement($("#year"));
        return;
      }

      if (lower === "j" || lower === "k") {
        event.preventDefault();
        var currentIndex = chapterIds.indexOf(activeChapterId);
        if (currentIndex === -1) currentIndex = lower === "j" ? -1 : 0;
        var nextIndex = clamp(currentIndex + (lower === "j" ? 1 : -1), 0, chapters.length - 1);
        goToChapter(nextIndex);
        return;
      }

      if (/^[1-5]$/.test(key)) {
        event.preventDefault();
        goToChapter(Number(key) - 1);
      }
    });
  }

  function goToChapter(index) {
    var chapter = chapters[index];
    if (!chapter) return;
    var el = $("#" + chapter.id);
    if (!el) return;
    goToElement(el, true);
  }

  function goToElement(el, focus) {
    if (!el) return;
    el.scrollIntoView({ behavior: motionQuery.matches ? "auto" : "smooth", block: "start" });
    if (focus) {
      try { el.focus({ preventScroll: true }); } catch (error) { el.focus(); }
    }
  }

  /* --------------------------------------------------------------------
     Utilities: copy + print
     -------------------------------------------------------------------- */
  function setupUtilities() {
    var copyButton = $("#copy-button");
    var copyStatus = $("#copy-status");
    var printButton = $("[data-print]");

    if (printButton) {
      printButton.addEventListener("click", function () { window.print(); });
    }

    if (!copyButton) return;
    var copyOriginalLabel = copyButton.textContent.trim();
    var copyResetTimer = 0;
    copyButton.addEventListener("click", function () {
      var chapterHash = chapterIds.indexOf(activeChapterId) !== -1 ? "#" + activeChapterId : "";
      var shareUrl = window.location.href.split("#")[0] + chapterHash;

      function done(ok) {
        copyButton.textContent = ok ? DATA.ui.copiedLabel : "Copy failed — use the address bar";
        if (copyStatus) copyStatus.textContent = copyButton.textContent;
        if (copyResetTimer) window.clearTimeout(copyResetTimer);
        copyResetTimer = window.setTimeout(function () {
          copyButton.textContent = copyOriginalLabel;
          if (copyStatus) copyStatus.textContent = "";
        }, 2400);
      }

      if (navigator.clipboard && window.isSecureContext) {
        navigator.clipboard.writeText(shareUrl).then(function () { done(true); }, function () { done(false); });
        return;
      }

      try {
        var field = doc.createElement("textarea");
        field.value = shareUrl;
        field.setAttribute("readonly", "");
        field.style.position = "fixed";
        field.style.opacity = "0";
        doc.body.appendChild(field);
        field.select();
        var ok = doc.execCommand("copy");
        doc.body.removeChild(field);
        done(ok);
      } catch (error) {
        done(false);
      }
    });
  }

  /* --------------------------------------------------------------------
     Deep links
     -------------------------------------------------------------------- */
  function handleInitialHash() {
    var hash = window.location.hash;
    if (!hash || hash.length < 2) return;
    var target = doc.getElementById(hash.slice(1));
    if (!target) return;
    var locked = true;

    function release() { locked = false; }
    window.addEventListener("wheel", release, { once: true, passive: true });
    window.addEventListener("touchstart", release, { once: true, passive: true });
    window.addEventListener("keydown", release, { once: true });

    function scrollToTarget() {
      if (!locked) return;
      var padding = parseFloat(window.getComputedStyle(doc.documentElement).scrollPaddingTop) || 0;
      var top = target.getBoundingClientRect().top + (window.scrollY || window.pageYOffset);
      var root = doc.documentElement;
      var previous = root.style.scrollBehavior;
      root.style.scrollBehavior = "auto";
      window.scrollTo(0, Math.max(0, Math.round(top - padding)));
      root.style.scrollBehavior = previous;
    }

    // The chapters are rendered after parse, so the browser's native
    // fragment jump may have happened before the target existed. Re-run
    // once layout and fonts have settled, since loading type can shift
    // the target by a few lines.
    window.setTimeout(scrollToTarget, 0);
    window.addEventListener("load", scrollToTarget, { once: true });
    if (doc.fonts && doc.fonts.ready) doc.fonts.ready.then(scrollToTarget);
    window.setTimeout(scrollToTarget, 700);
  }

  /* --------------------------------------------------------------------
     Boot
     -------------------------------------------------------------------- */
  renderMeta();
  renderTimeline();
  renderChapters();
  renderThreads();
  renderClosing();
  renderMenu();
  renderShortcuts();
  setupChapterInteractions();
  setupDialogs();
  setupKeyboard();
  setupScroll();
  setupUtilities();
  setupReveal();
  setPreview(0);
  handleInitialHash();

  // Expose a small read-only debug surface for automated content checks.
  Object.defineProperty(window, "YEAR_REVIEW_READY", { value: true, writable: false });
})();
