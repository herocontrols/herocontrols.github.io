(function () {
  "use strict";

  var motionQuery = window.matchMedia("(prefers-reduced-motion: reduce)");

  function prefersReducedMotion() {
    return motionQuery.matches;
  }

  /* ========================================================================
     1. ヒーロー：ラダー回路モチーフ ループアニメーション（自己保持サイクル）
     ======================================================================== */
  function initHeroLadder() {
    var svg = document.querySelector(".hero-ladder-svg");
    if (!svg) return;

    var horizon = document.getElementById("ladderHorizon");

    var wires = {
      feed: svg.querySelectorAll(".seg-feed"),
      start: svg.querySelectorAll(".seg-start"),
      seal: svg.querySelectorAll(".seg-seal"),
      mainA: svg.querySelectorAll(".seg-main-a"),
      mainB: svg.querySelectorAll(".seg-main-b"),
      mainC: svg.querySelectorAll(".seg-main-c"),
      mainOut: svg.querySelectorAll(".seg-main-out"),
      branchA: svg.querySelectorAll(".seg-branch-a"),
      branchB: svg.querySelectorAll(".seg-branch-b"),
      branchOut: svg.querySelectorAll(".seg-branch-out"),
      railRight: svg.querySelectorAll(".rail-live-right"),
    };

    var contacts = {
      start: svg.querySelector(".contact-start"),
      seal: svg.querySelector(".contact-seal"),
      interlock: svg.querySelector(".contact-interlock"),
      nc: svg.querySelector(".contact-nc"),
      aux: svg.querySelector(".contact-aux"),
    };

    var coils = {
      main: svg.querySelector(".coil-main"),
      aux: svg.querySelector(".coil-aux"),
    };

    var nodes = {
      feed: svg.querySelector(".node-feed"),
      merge: svg.querySelector(".node-merge"),
      branch: svg.querySelector(".node-branch"),
    };

    var phases = [
      { d: 900, w: ["feed"], c: ["nc"], o: [], n: ["feed"] },
      { d: 850, w: ["feed", "start", "mainA", "mainB", "mainC"], c: ["start", "interlock", "nc"], o: [], n: ["feed", "merge"] },
      { d: 1350, w: ["feed", "start", "seal", "mainA", "mainB", "mainC", "mainOut", "branchA", "branchB", "branchOut", "railRight"], c: ["start", "seal", "interlock", "nc", "aux"], o: ["main", "aux"], n: ["feed", "merge", "branch"] },
      { d: 1950, w: ["feed", "seal", "mainA", "mainB", "mainC", "mainOut", "branchA", "branchB", "branchOut", "railRight"], c: ["seal", "interlock", "nc", "aux"], o: ["main", "aux"], n: ["feed", "merge", "branch"] },
      { d: 950, w: ["feed"], c: ["nc"], o: [], n: ["feed"] },
    ];

    var idx = 0;
    var timer = null;
    var isVisible = true;

    function apply(p) {
      Object.keys(wires).forEach(function (k) {
        for (var i = 0; i < wires[k].length; i++) {
          wires[k][i].classList.toggle("is-live", p.w.indexOf(k) !== -1);
        }
      });
      Object.keys(contacts).forEach(function (k) {
        if (contacts[k]) contacts[k].classList.toggle("is-closed", p.c.indexOf(k) !== -1);
      });
      Object.keys(coils).forEach(function (k) {
        if (coils[k]) coils[k].classList.toggle("is-energized", p.o.indexOf(k) !== -1);
      });
      Object.keys(nodes).forEach(function (k) {
        if (nodes[k]) nodes[k].classList.toggle("is-live", p.n.indexOf(k) !== -1);
      });
    }

    function stopLoop() {
      if (timer !== null) {
        window.clearTimeout(timer);
        timer = null;
      }
    }

    function step() {
      if (prefersReducedMotion() || !isVisible) {
        stopLoop();
        return;
      }
      var p = phases[idx];
      apply(p);
      idx = (idx + 1) % phases.length;
      timer = window.setTimeout(step, p.d);
    }

    function startLoop() {
      if (prefersReducedMotion()) {
        stopLoop();
        svg.classList.remove("is-animated");
        return;
      }
      svg.classList.add("is-animated");
      stopLoop();
      step();
    }

    if ("IntersectionObserver" in window) {
      var observer = new IntersectionObserver(
        function (entries) {
          isVisible = !!(entries[0] && entries[0].isIntersecting);
          if (isVisible && !prefersReducedMotion()) {
            startLoop();
          } else {
            stopLoop();
          }
        },
        { threshold: 0.1 }
      );
      observer.observe(svg);
    }

    if (horizon) {
      horizon.addEventListener("click", function () {
        if (prefersReducedMotion()) return;
        idx = 1;
        startLoop();
      });
    }

    motionQuery.addEventListener("change", function () {
      if (prefersReducedMotion()) {
        stopLoop();
        svg.classList.remove("is-animated");
      } else if (isVisible) {
        idx = 0;
        startLoop();
      }
    });

    startLoop();
  }

  /* ========================================================================
     2. ステージド・ストーリーアニメーション（17.6 s ループ）
        drop -> 1,600 ms beat -> Markdown sheet born -> AI handoff -> Q&A
     ======================================================================== */
  function initStoryStage() {
    var storyStage = document.getElementById("storyStageB");
    if (!storyStage) return;

    var storyReplay = document.getElementById("storyReplayB");
    var dropStatusText = document.querySelector("#dropStatusB .drop-status-text");
    var stepBtns = document.querySelectorAll(".story-step-btn");
    var statusLabels = dropStatusText ? dropStatusText.dataset : {};
    var readyStatus = dropStatusText ? dropStatusText.textContent : "待機中 — .gx3 をドロップ";
    var writtenStatus = statusLabels.written || "✓ LineA_Control.md を出力";

    var sequence = [
      { phase: "idle",        d: 600,  step: 1, status: readyStatus },
      { phase: "dropping",    d: 1200, step: 1, status: statusLabels.dropping || "LineA_Control.gx3 をドロップ中..." },
      { phase: "drop-beat",   d: 1600, step: 1, status: statusLabels.processing || "LineA_Control.gx3 をドロップ — 解析中..." },
      { phase: "md-born",     d: 3200, step: 2, status: writtenStatus },
      { phase: "md-read",     d: 1000, step: 2, status: writtenStatus },
      { phase: "handoff",     d: 1700, step: 3, status: writtenStatus },
      { phase: "ai-question", d: 1500, step: 4, status: writtenStatus },
      { phase: "ai-answer",   d: 2800, step: 4, status: writtenStatus },
      { phase: "hold",        d: 4000, step: 4, status: writtenStatus },
    ];
    var stepStartIndex = { 1: 0, 2: 3, 3: 5, 4: 6 };
    var seqIdx = 0;
    var seqTimer = null;
    var isVisible = true;

    function updateStepUI(activeStep, isStaticFinal) {
      for (var i = 0; i < stepBtns.length; i++) {
        var n = parseInt(stepBtns[i].getAttribute("data-step"), 10);
        stepBtns[i].classList.toggle("is-active", !isStaticFinal && n === activeStep);
        stepBtns[i].classList.toggle("is-done", isStaticFinal || n < activeStep);
      }
    }

    function applyStage(entry, isStaticFinal) {
      storyStage.setAttribute("data-phase", entry.phase);
      if (dropStatusText) dropStatusText.textContent = entry.status;
      updateStepUI(entry.step, isStaticFinal);
    }

    function stopStory() {
      if (seqTimer !== null) {
        window.clearTimeout(seqTimer);
        seqTimer = null;
      }
    }

    function tickStory() {
      stopStory();
      if (prefersReducedMotion() || !isVisible) return;
      var entry = sequence[seqIdx];
      applyStage(entry, false);
      seqIdx = (seqIdx + 1) % sequence.length;
      seqTimer = window.setTimeout(tickStory, entry.d);
    }

    function startFrom(index) {
      stopStory();
      if (prefersReducedMotion()) {
        applyStage(sequence[sequence.length - 1], true);
        return;
      }
      seqIdx = index;
      if (index === 0) {
        storyStage.setAttribute("data-phase", "idle");
        void storyStage.offsetWidth;
      }
      tickStory();
    }

    if (prefersReducedMotion()) {
      applyStage(sequence[sequence.length - 1], true);
    } else if ("IntersectionObserver" in window) {
      isVisible = false;
      var sio = new IntersectionObserver(
        function (entries) {
          var nowVisible = !!(entries[0] && entries[0].isIntersecting);
          if (nowVisible && !isVisible) {
            isVisible = true;
            tickStory();
          } else if (!nowVisible && isVisible) {
            isVisible = false;
            stopStory();
          }
        },
        { threshold: 0.15 }
      );
      sio.observe(storyStage);
    } else {
      startFrom(0);
    }

    motionQuery.addEventListener("change", function () {
      if (prefersReducedMotion()) {
        stopStory();
        applyStage(sequence[sequence.length - 1], true);
      } else if (isVisible) {
        startFrom(0);
      }
    });

    if (storyReplay) {
      storyReplay.addEventListener("click", function () {
        isVisible = true;
        startFrom(0);
      });
    }

    for (var j = 0; j < stepBtns.length; j++) {
      (function (btn) {
        btn.addEventListener("click", function () {
          if (prefersReducedMotion()) return;
          var s = parseInt(btn.getAttribute("data-step"), 10);
          isVisible = true;
          startFrom(stepStartIndex[s] || 0);
        });
      })(stepBtns[j]);
    }
  }

  /* ========================================================================
     3. アクティブナビゲーション（スクロールスパイ）
        ヘッダー内の同一ページアンカー（a[href^="#"]）について、いま読んでいる
        セクションのリンクに aria-current="location" と .is-current を付ける。
        - 判定線：固定ヘッダーの下端（+ 丸め誤差の許容 4px）
        - 現在地：判定線を上端が通過した最後のアンカー先セクション
          （ナビに無い中間セクションでは、直前のアンカー先を保持）
        - 入れ子のアンカー先（例：#pricing 内の #trial）は、その範囲内だけ有効
        - ページ先頭（最初のアンカー先より上）：どれも付けない
        - ページ末尾まで到達：最後のアンカー先を現在地にする
        JS 無効時は通常のアンカーリンクとして動作し、現在地表示のみ無し。
     ======================================================================== */
  function initActiveNav() {
    var header = document.querySelector(".site-header");
    var footer = document.querySelector(".site-footer");
    var main = document.querySelector("main");
    if (!header) return;

    var root = document.documentElement;
    var targets = [];
    var navLinks = header.querySelectorAll('.site-nav a[href^="#"]');
    for (var i = 0; i < navLinks.length; i++) {
      var id = decodeURIComponent(navLinks[i].hash.slice(1));
      var el = id && document.getElementById(id);
      if (!el || el.id === "top") continue;
      targets.push({ el: el, link: navLinks[i], nested: false });
    }

    targets.sort(function (a, b) {
      return a.el.compareDocumentPosition(b.el) & Node.DOCUMENT_POSITION_FOLLOWING ? -1 : 1;
    });
    targets.forEach(function (t) {
      t.nested = targets.some(function (o) {
        return o !== t && o.el.contains(t.el);
      });
    });

    var activeLink = null;
    var frame = null;

    function findCurrent() {
      if (!targets.length) return null;
      var line = header.getBoundingClientRect().bottom + 4;
      var scroller = document.scrollingElement || root;
      var atBottom = window.innerHeight + window.pageYOffset >= scroller.scrollHeight - 2;
      if (atBottom && window.pageYOffset > 0) {
        for (var k = targets.length - 1; k >= 0; k--) {
          if (!targets[k].nested) return targets[k];
        }
      }
      var current = null;
      for (var j = 0; j < targets.length; j++) {
        var rect = targets[j].el.getBoundingClientRect();
        if (rect.top > line) break;
        if (targets[j].nested && rect.bottom <= line) continue;
        current = targets[j];
      }
      return current;
    }

    function updateActiveNav() {
      frame = null;
      var current = findCurrent();
      var currentLink = current ? current.link : null;
      if (currentLink === activeLink) return;
      if (activeLink) {
        activeLink.removeAttribute("aria-current");
        activeLink.classList.remove("is-current");
      }
      if (currentLink) {
        currentLink.setAttribute("aria-current", "location");
        currentLink.classList.add("is-current");
      }
      activeLink = currentLink;
    }

    function scheduleUpdate() {
      if (frame === null) frame = window.requestAnimationFrame(updateActiveNav);
    }

    function measureLayout() {
      root.style.setProperty("--header-height", header.getBoundingClientRect().height + "px");
      if (footer) root.style.setProperty("--footer-height", footer.getBoundingClientRect().height + "px");
      scheduleUpdate();
    }

    window.addEventListener("scroll", scheduleUpdate, { passive: true });
    window.addEventListener("resize", measureLayout);
    window.addEventListener("hashchange", scheduleUpdate);
    window.addEventListener("load", measureLayout);
    if ("ResizeObserver" in window) {
      var layoutObserver = new ResizeObserver(measureLayout);
      layoutObserver.observe(header);
      if (main) layoutObserver.observe(main);
      if (footer) layoutObserver.observe(footer);
    }
    measureLayout();
  }

  initHeroLadder();
  initStoryStage();
  initActiveNav();
})();
