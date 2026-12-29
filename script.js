(() => {
  "use strict";

  const STORAGE = {
    theme: "shashi_portfolio_theme",
    accent: "shashi_portfolio_accent",
  };

  const prefersReducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const isFinePointer = window.matchMedia("(hover: hover) and (pointer: fine)").matches;

  const $ = (sel, ctx = document) => ctx.querySelector(sel);
  const $$ = (sel, ctx = document) => Array.from(ctx.querySelectorAll(sel));

  /* Safe localStorage helpers */
  function readStore(key, fallback = null) {
    try {
      const value = window.localStorage.getItem(key);
      return value === null ? fallback : value;
    } catch {
      return fallback;
    }
  }

  function writeStore(key, value) {
    try {
      window.localStorage.setItem(key, value);
      return true;
    } catch {
      return false;
    }
  }

  /* Toast notification */
  function showToast(message) {
    const region = $("#toastRegion");
    if (!region) return;
    const toast = document.createElement("div");
    toast.className = "toast";
    toast.textContent = message;
    region.appendChild(toast);
    window.setTimeout(() => {
      toast.classList.add("is-out");
      window.setTimeout(() => toast.remove(), 260);
    }, 2600);
  }

  /* ==================== 1. PRELOADER ==================== */
  function initPreloader() {
    const preloader = $("#preloader");
    if (!preloader) return;
    const finish = () => preloader.classList.add("is-done");
    if (prefersReducedMotion) {
      finish();
      return;
    }
    window.setTimeout(finish, 820);
  }

  /* ==================== 2. THEME & ACCENT SWITCHER ==================== */
  function initTheme() {
    const root = document.documentElement;
    const drawer = $("#themeDrawer");
    const toggleBtn = $("#themeDrawerToggle");
    const closeBtn = $("#themeDrawerClose");
    const modeBtns = $$("[data-set-theme]");
    const accentBtns = $$("[data-set-accent]");

    function applyTheme(mode) {
      const next = mode === "light" ? "light" : "dark";
      root.setAttribute("data-theme", next);
      modeBtns.forEach((btn) => btn.classList.toggle("is-active", btn.dataset.setTheme === next));
      const metaTheme = $('meta[name="theme-color"]');
      if (metaTheme) metaTheme.setAttribute("content", next === "light" ? "#f4f7fb" : "#090d16");
      writeStore(STORAGE.theme, next);
    }

    function applyAccent(accent) {
      const allowed = ["amber", "cyan", "emerald", "violet"];
      const next = allowed.includes(accent) ? accent : "amber";
      root.setAttribute("data-accent", next);
      accentBtns.forEach((btn) => btn.classList.toggle("is-active", btn.dataset.setAccent === next));
      writeStore(STORAGE.accent, next);
    }

    applyTheme(readStore(STORAGE.theme, "dark"));
    applyAccent(readStore(STORAGE.accent, "amber"));

    const setDrawerOpen = (open) => {
      if (!drawer || !toggleBtn) return;
      drawer.hidden = !open;
      toggleBtn.setAttribute("aria-expanded", String(open));
    };

    toggleBtn?.addEventListener("click", (e) => {
      e.stopPropagation();
      setDrawerOpen(drawer.hidden);
    });
    closeBtn?.addEventListener("click", () => setDrawerOpen(false));
    document.addEventListener("click", (e) => {
      if (drawer && !drawer.hidden && !drawer.contains(e.target) && e.target !== toggleBtn) {
        setDrawerOpen(false);
      }
    });

    modeBtns.forEach((btn) => {
      btn.addEventListener("click", () => {
        applyTheme(btn.dataset.setTheme);
        showToast(`Switched to ${btn.dataset.setTheme} mode`);
      });
    });

    accentBtns.forEach((btn) => {
      btn.addEventListener("click", () => {
        applyAccent(btn.dataset.setAccent);
        showToast(`Accent updated: ${btn.dataset.setAccent}`);
      });
    });
  }

  /* ==================== 3. MOBILE MENU ==================== */
  function initMobileMenu() {
    const btn = $("#mobileMenuBtn");
    const drawer = $("#mobileDrawer");
    if (!btn || !drawer) return;

    const setOpen = (open) => {
      drawer.hidden = !open;
      btn.setAttribute("aria-expanded", String(open));
    };

    btn.addEventListener("click", () => setOpen(drawer.hidden));
    $$(".mobile-nav-link", drawer).forEach((link) => {
      link.addEventListener("click", () => setOpen(false));
    });
  }

  /* ==================== 4. ROLE TICKER ==================== */
  function initRoleTicker() {
    const el = $("#roleTicker");
    if (!el || prefersReducedMotion) return;

    const phrases = [
      "Building Secure & Scalable Cloud Solutions",
      "Amazon VPC • EC2 • ALB • Auto Scaling",
      "Amazon RDS & Private Network Connectivity",
      "Linux • Ubuntu • Git • GitHub • Networking",
    ];
    let pIndex = 0;
    let charIndex = phrases[0].length;
    let deleting = true;

    function tick() {
      const current = phrases[pIndex];
      if (!deleting) {
        charIndex += 1;
        el.textContent = current.slice(0, charIndex);
        if (charIndex === current.length) {
          deleting = true;
          window.setTimeout(tick, 1800);
          return;
        }
        window.setTimeout(tick, 44);
      } else {
        charIndex -= 1;
        el.textContent = current.slice(0, charIndex);
        if (charIndex === 0) {
          deleting = false;
          pIndex = (pIndex + 1) % phrases.length;
          window.setTimeout(tick, 280);
          return;
        }
        window.setTimeout(tick, 22);
      }
    }

    window.setTimeout(tick, 2000);
  }

  /* ==================== 5. SCROLL-SCRUBBED OBJECTIVE SPLIT ==================== */
  function prepareScrubParagraph() {
    const para = $("#scrubObjective");
    if (!para) return [];
    const text = para.textContent.trim().replace(/\s+/g, " ");
    para.textContent = "";
    const words = text.split(" ");
    const spans = words.map((word) => {
      const span = document.createElement("span");
      span.className = "scrub-word";
      span.textContent = word;
      para.appendChild(span);
      return span;
    });
    return spans;
  }

  /* ==================== 6. UNIFIED SCROLL ANIMATION ENGINE ==================== */
  function initScrollEngine() {
    const progressBar = $("#scrollProgressBar");
    const navShell = $("#navShell");
    const navLinks = $$(".nav-link");
    const navPill = $("#navActivePill");
    const parallaxEls = $$("[data-parallax]");
    const marqueeTop = $("#marqueeTop");
    const marqueeBottom = $("#marqueeBottom");
    const scrubWords = prepareScrubParagraph();
    const objectiveEl = $("#scrubObjective");
    const sections = ["objective", "skills", "projects", "journey", "terminal", "contact"]
      .map((id) => document.getElementById(id))
      .filter(Boolean);

    function positionNavPill(activeLink) {
      if (!navPill) return;
      if (!activeLink) {
        navPill.style.opacity = "0";
        return;
      }
      navPill.style.width = `${activeLink.offsetWidth}px`;
      navPill.style.transform = `translateX(${activeLink.offsetLeft}px)`;
      navPill.style.opacity = "1";
    }

    let currentProgress = 0;
    let drift = 0;
    let topHalf = 900;
    let bottomHalf = 900;

    function measureMarquees() {
      const topContent = marqueeTop?.firstElementChild;
      const bottomContent = marqueeBottom?.firstElementChild;
      if (topContent && topContent.scrollWidth > 200) topHalf = topContent.scrollWidth / 2;
      if (bottomContent && bottomContent.scrollWidth > 200) bottomHalf = bottomContent.scrollWidth / 2;
    }
    measureMarquees();
    window.addEventListener("resize", measureMarquees);

    function updateFrame() {
      const scrollY = window.scrollY;
      const docHeight = Math.max(1, document.documentElement.scrollHeight - window.innerHeight);
      const targetProgress = Math.min(1, Math.max(0, scrollY / docHeight));

      // Smooth lerp progress bar
      currentProgress += (targetProgress - currentProgress) * (prefersReducedMotion ? 1 : 0.16);
      if (progressBar) {
        progressBar.style.transform = `scaleX(${currentProgress.toFixed(4)})`;
      }

      // Dynamic Island nav shrink
      if (navShell) {
        navShell.classList.toggle("is-scrolled", scrollY > 40);
      }

      // Scroll-spy for morphing pill
      const midView = scrollY + window.innerHeight * 0.34;
      let activeId = "";
      for (const sec of sections) {
        if (midView >= sec.offsetTop) activeId = sec.id;
      }
      let activeLink = null;
      navLinks.forEach((link) => {
        const isMatch = link.dataset.section === activeId;
        link.classList.toggle("is-active", isMatch);
        if (isMatch) activeLink = link;
      });
      positionNavPill(activeLink);

      // Parallax elements & kinetic marquees
      if (!prefersReducedMotion) {
        parallaxEls.forEach((el) => {
          const factor = parseFloat(el.dataset.parallax || "0");
          const yOffset = scrollY * factor;
          el.style.transform = `translate3d(0, ${yOffset.toFixed(1)}px, 0)`;
        });

        drift += 0.45;
        const shiftTop = -((scrollY * 0.28 + drift) % topHalf);
        const shiftBottom = -bottomHalf + ((scrollY * 0.24 + drift * 0.85) % bottomHalf);
        if (marqueeTop) marqueeTop.style.transform = `translate3d(${shiftTop.toFixed(1)}px, 0, 0)`;
        if (marqueeBottom) marqueeBottom.style.transform = `translate3d(${shiftBottom.toFixed(1)}px, 0, 0)`;
      }

      // Word-by-word scrub reveal on Career Objective
      if (objectiveEl && scrubWords.length > 0) {
        if (prefersReducedMotion) {
          scrubWords.forEach((w) => w.classList.add("is-lit"));
        } else {
          const rect = objectiveEl.getBoundingClientRect();
          const vh = window.innerHeight;
          const start = vh * 0.9;
          const end = vh * 0.25;
          const ratio = Math.min(1, Math.max(0, (start - rect.top) / (start - end)));
          const litCount = Math.round(ratio * scrubWords.length);
          scrubWords.forEach((span, idx) => {
            span.classList.toggle("is-lit", idx < litCount);
          });
        }
      }

      window.requestAnimationFrame(updateFrame);
    }

    window.addEventListener("resize", () => {
      const active = navLinks.find((l) => l.classList.contains("is-active"));
      positionNavPill(active);
    });

    window.requestAnimationFrame(updateFrame);
  }

  /* ==================== 7. REVEAL OBSERVER & COUNTERS ==================== */
  function initReveals() {
    const items = $$(".reveal-up");
    if (prefersReducedMotion || !("IntersectionObserver" in window)) {
      items.forEach((el) => el.classList.add("is-visible"));
      $$("[data-count]").forEach((el) => (el.textContent = el.dataset.count));
      return;
    }

    const revealObserver = new IntersectionObserver(
      (entries, obs) => {
        entries.forEach((entry) => {
          if (!entry.isIntersecting) return;
          const delay = parseInt(entry.target.dataset.delay || "0", 10);
          window.setTimeout(() => entry.target.classList.add("is-visible"), delay);
          obs.unobserve(entry.target);
        });
      },
      { threshold: 0.08, rootMargin: "0px 0px -20px 0px" }
    );
    items.forEach((el) => revealObserver.observe(el));

    // Metric counters
    const counterObserver = new IntersectionObserver(
      (entries, obs) => {
        entries.forEach((entry) => {
          if (!entry.isIntersecting) return;
          const el = entry.target;
          const target = parseInt(el.dataset.count || "0", 10);
          const duration = 900;
          const start = performance.now();
          const step = (now) => {
            const p = Math.min(1, (now - start) / duration);
            const eased = 1 - Math.pow(1 - p, 3);
            el.textContent = String(Math.round(target * eased));
            if (p < 1) window.requestAnimationFrame(step);
          };
          window.requestAnimationFrame(step);
          obs.unobserve(el);
        });
      },
      { threshold: 0.5 }
    );
    $$("[data-count]").forEach((el) => counterObserver.observe(el));
  }

  /* ==================== 8. HERO NETWORK CONSTELLATION CANVAS ==================== */
  function initHeroCanvas() {
    const canvas = $("#heroCanvas");
    if (!canvas || prefersReducedMotion) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    let width = 0;
    let height = 0;
    const mouse = { x: -9999, y: -9999 };
    const nodes = [];
    const NODE_COUNT = window.innerWidth < 768 ? 24 : 44;

    function resize() {
      const rect = canvas.parentElement.getBoundingClientRect();
      width = rect.width;
      height = rect.height;
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = width * dpr;
      canvas.height = height * dpr;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    }

    resize();
    window.addEventListener("resize", resize);

    for (let i = 0; i < NODE_COUNT; i += 1) {
      nodes.push({
        x: Math.random() * width,
        y: Math.random() * height,
        vx: (Math.random() - 0.5) * 0.42,
        vy: (Math.random() - 0.5) * 0.42,
        r: Math.random() * 1.9 + 1.1,
      });
    }

    window.addEventListener("mousemove", (e) => {
      const rect = canvas.getBoundingClientRect();
      mouse.x = e.clientX - rect.left;
      mouse.y = e.clientY - rect.top;
    });

    function draw() {
      ctx.clearRect(0, 0, width, height);
      const styles = getComputedStyle(document.documentElement);
      const isLight = document.documentElement.getAttribute("data-theme") === "light";
      const accent = styles.getPropertyValue("--accent-2").trim() || "#38bdf8";
      const amber = styles.getPropertyValue("--accent-1").trim() || "#ff9900";

      for (let i = 0; i < nodes.length; i += 1) {
        const n = nodes[i];
        n.x += n.vx;
        n.y += n.vy;
        if (n.x < 0 || n.x > width) n.vx *= -1;
        if (n.y < 0 || n.y > height) n.vy *= -1;

        for (let j = i + 1; j < nodes.length; j += 1) {
          const m = nodes[j];
          const dx = n.x - m.x;
          const dy = n.y - m.y;
          const dist = Math.hypot(dx, dy);
          if (dist < 140) {
            ctx.beginPath();
            ctx.moveTo(n.x, n.y);
            ctx.lineTo(m.x, m.y);
            ctx.strokeStyle = isLight ? `rgba(15, 23, 42, ${0.12 * (1 - dist / 140)})` : `rgba(56, 189, 248, ${0.2 * (1 - dist / 140)})`;
            ctx.lineWidth = 1;
            ctx.stroke();
          }
        }

        const mdx = n.x - mouse.x;
        const mdy = n.y - mouse.y;
        const mDist = Math.hypot(mdx, mdy);
        if (mDist < 180) {
          ctx.beginPath();
          ctx.moveTo(n.x, n.y);
          ctx.lineTo(mouse.x, mouse.y);
          ctx.strokeStyle = `rgba(255, 153, 0, ${0.32 * (1 - mDist / 180)})`;
          ctx.lineWidth = 1;
          ctx.stroke();
        }

        ctx.beginPath();
        ctx.arc(n.x, n.y, n.r, 0, Math.PI * 2);
        ctx.fillStyle = i % 3 === 0 ? amber : accent;
        ctx.fill();
      }
      window.requestAnimationFrame(draw);
    }

    draw();
  }

  /* ==================== 9. CURSOR, MAGNETIC BUTTONS, TILT & SPOTLIGHT ==================== */
  function initPointerFX() {
    if (!isFinePointer || prefersReducedMotion) return;

    document.body.classList.add("has-custom-cursor");
    const dot = $("#cursorDot");
    const ring = $("#cursorRing");
    let mx = window.innerWidth / 2;
    let my = window.innerHeight / 2;
    let rx = mx;
    let ry = my;

    window.addEventListener("mousemove", (e) => {
      mx = e.clientX;
      my = e.clientY;
      if (dot) dot.style.transform = `translate3d(${mx}px, ${my}px, 0) translate(-50%, -50%)`;
    });

    const loop = () => {
      rx += (mx - rx) * 0.16;
      ry += (my - ry) * 0.16;
      if (ring) ring.style.transform = `translate3d(${rx}px, ${ry}px, 0) translate(-50%, -50%)`;
      window.requestAnimationFrame(loop);
    };
    window.requestAnimationFrame(loop);

    $$("a, button, input, .portrait-card").forEach((el) => {
      el.addEventListener("mouseenter", () => ring?.classList.add("is-hover"));
      el.addEventListener("mouseleave", () => ring?.classList.remove("is-hover"));
    });

    // Magnetic buttons
    $$(".magnetic").forEach((el) => {
      el.addEventListener("mousemove", (e) => {
        const rect = el.getBoundingClientRect();
        const x = (e.clientX - rect.left - rect.width / 2) * 0.22;
        const y = (e.clientY - rect.top - rect.height / 2) * 0.22;
        el.style.transform = `translate3d(${x.toFixed(1)}px, ${y.toFixed(1)}px, 0)`;
      });
      el.addEventListener("mouseleave", () => {
        el.style.transform = "";
      });
    });

    // Spotlight border glow on cards
    $$(".spotlight-card").forEach((card) => {
      card.addEventListener("mousemove", (e) => {
        const rect = card.getBoundingClientRect();
        card.style.setProperty("--mx", `${e.clientX - rect.left}px`);
        card.style.setProperty("--my", `${e.clientY - rect.top}px`);
      });
    });

    // 3D Tilt on Portrait Card
    const tiltCard = $("#portraitDropZone");
    if (tiltCard) {
      tiltCard.addEventListener("mousemove", (e) => {
        const rect = tiltCard.getBoundingClientRect();
        const px = (e.clientX - rect.left) / rect.width;
        const py = (e.clientY - rect.top) / rect.height;
        const rotY = (px - 0.5) * 14;
        const rotX = (0.5 - py) * 12;
        tiltCard.style.transform = `rotateX(${rotX.toFixed(2)}deg) rotateY(${rotY.toFixed(2)}deg)`;
        tiltCard.style.setProperty("--px", `${px * 100}%`);
        tiltCard.style.setProperty("--py", `${py * 100}%`);
      });
      tiltCard.addEventListener("mouseleave", () => {
        tiltCard.style.transform = "";
      });
    }
  }

  /* ==================== 10. SKILLS FILTER TABS WITH MORPHING PILL ==================== */
  function initSkillsFilter() {
    const tabs = $$(".filter-tab");
    const pill = $("#skillsFilterPill");
    const cards = $$(".skill-card");
    if (!tabs.length || !pill) return;

    function movePill(tab) {
      pill.style.width = `${tab.offsetWidth}px`;
      pill.style.transform = `translateX(${tab.offsetLeft}px)`;
    }

    const activeInitial = tabs.find((t) => t.classList.contains("is-active")) || tabs[0];
    window.requestAnimationFrame(() => movePill(activeInitial));
    window.addEventListener("resize", () => {
      const curr = tabs.find((t) => t.classList.contains("is-active"));
      if (curr) movePill(curr);
    });

    tabs.forEach((tab) => {
      tab.addEventListener("click", () => {
        const filter = tab.dataset.filter;
        tabs.forEach((t) => {
          const isMatch = t === tab;
          t.classList.toggle("is-active", isMatch);
          t.setAttribute("aria-selected", String(isMatch));
        });
        movePill(tab);

        cards.forEach((card) => {
          const match = filter === "all" || card.dataset.category === filter;
          card.classList.toggle("is-hidden", !match);
          if (match) {
            card.classList.remove("is-visible");
            window.requestAnimationFrame(() => card.classList.add("is-visible"));
          }
        });
      });
    });
  }

  /* ==================== 11. INTERACTIVE AWS ARCHITECTURE DIAGRAMS ==================== */
  function initProjectDiagrams() {
    const captions = {
      vpc: "Focus: Custom VPC isolating public ingress (IGW & ALB) from private web application workloads.",
      igw: "Focus: Internet Gateway & Route Tables directing incoming public traffic safely inside the VPC.",
      ec2: "Focus: EC2 instances deployed to host the scalable web application.",
      alb: "Focus: Application Load Balancer evenly distributing incoming user traffic across healthy instances.",
      asg: "Focus: Auto Scaling Group automatically adjusting EC2 instance capacity based on demand.",
      sg: "Focus: Security Groups acting as stateful virtual firewalls controlling network access.",
      rds: "Focus: Managed Amazon RDS database instance provisioned inside an isolated VPC.",
      vpc2: "Focus: Isolated VPC boundary ensuring database resources stay off the public internet.",
      "ec2-conn": "Focus: Verified private connectivity between the EC2 application server and Amazon RDS.",
      sg2: "Focus: Strict Security Group rule allowing database access exclusively from the EC2 Security Group.",
      private: "Focus: Private database subnet practice ensuring resilient & secure database management.",
      vlans: "Focus: VLAN 10 (Sales) and VLAN 20 (Engineering) isolate traffic into separate Layer 2 broadcast domains.",
      pcs: "Focus: Switch access ports (Fa0/1–Fa0/4) connect PC-1/PC-2 to VLAN 10 and PC-3/PC-4 to VLAN 20.",
      trunk: "Focus: IEEE 802.1Q trunk link (G0/1) carries tagged frames for both VLAN 10 and VLAN 20 to the router.",
      router: "Focus: Router-on-a-Stick sub-interfaces (g0/0.10 & g0/0.20) serve as the default gateways for each VLAN.",
      "inter-vlan": "Focus: Inter-VLAN packets route from VLAN 10 up to R1 and back down into VLAN 20 securely.",
    };

    function wireProject(listSel, diagramId, captionId) {
      const list = $(listSel);
      const diagram = $(diagramId);
      const caption = $(captionId);
      if (!list || !diagram) return;
      const items = $$(".step-item", list);
      const layers = $$(".arch-layer", diagram);

      function focusStep(item) {
        const target = item.dataset.target;
        items.forEach((i) => i.classList.toggle("is-active", i === item));
        layers.forEach((layer) => {
          layer.classList.toggle("is-focused", layer.dataset.layer === target);
        });
        if (caption && captions[target]) {
          caption.textContent = captions[target];
        }
      }

      items.forEach((item) => {
        item.addEventListener("click", () => focusStep(item));
        item.addEventListener("mouseenter", () => focusStep(item));
      });
    }

    wireProject('.step-list[data-project="p1"]', "#diagramP1", "#p1Caption");
    wireProject('.step-list[data-project="p2"]', "#diagramP2", "#p2Caption");
    wireProject('.step-list[data-project="p3"]', "#diagramP3", "#p3Caption");

    // Traffic Spike Simulation (Project 1)
    const spikeBtn = $("#toggleSpikeBtn");
    const spikeLabel = $("#spikeBtnLabel");
    const spikeStatus = $("#spikeStatus");
    const diagramP1 = $("#diagramP1");
    let spiking = false;
    spikeBtn?.addEventListener("click", () => {
      spiking = !spiking;
      diagramP1?.classList.toggle("is-spiking", spiking);
      spikeBtn.setAttribute("aria-pressed", String(spiking));
      if (spikeLabel) spikeLabel.textContent = spiking ? "Normalize Traffic" : "Simulate Traffic Spike";
      if (spikeStatus) {
        spikeStatus.textContent = spiking
          ? "Active EC2: 4 instances • Auto Scaled Out (Demo)"
          : "Active EC2: 2 instances • Normal Load";
      }
      showToast(spiking ? "Traffic spike simulated: Auto Scaling added EC2 #3 & #4" : "Load normalized: Scaled back to 2 EC2 instances");
    });

    // Security Group Block Demo (Project 2)
    const ruleBtn = $("#toggleRuleBtn");
    const ruleLabel = $("#ruleBtnLabel");
    const ruleStatus = $("#ruleStatus");
    const diagramP2 = $("#diagramP2");
    let testingBlock = false;
    ruleBtn?.addEventListener("click", () => {
      testingBlock = !testingBlock;
      diagramP2?.classList.toggle("is-testing-block", testingBlock);
      ruleBtn.setAttribute("aria-pressed", String(testingBlock));
      if (ruleLabel) ruleLabel.textContent = testingBlock ? "Hide Blocked Attempt" : "Test Unauthorized Public Access";
      if (ruleStatus) {
        ruleStatus.textContent = testingBlock
          ? "Mode: Direct Public Access Blocked by DB SG (Demo)"
          : "Mode: Authorized EC2 → RDS Traffic";
      }
      showToast(testingBlock ? "Security Group blocked unauthorized public DB access" : "Showing authorized EC2 → RDS path");
    });

    // Inter-VLAN Routing Toggle Demo (Project 3)
    const vlanBtn = $("#toggleVlanBtn");
    const vlanLabel = $("#vlanBtnLabel");
    const vlanStatus = $("#vlanStatus");
    const vlanLiveLabel = $("#vlanLiveLabel");
    const diagramP3 = $("#diagramP3");
    let routingEnabled = true;
    vlanBtn?.addEventListener("click", () => {
      routingEnabled = !routingEnabled;
      diagramP3?.classList.toggle("is-isolated", !routingEnabled);
      vlanBtn.setAttribute("aria-pressed", String(routingEnabled));
      if (vlanLabel) {
        vlanLabel.textContent = routingEnabled ? "Disable Inter-VLAN Routing" : "Enable Inter-VLAN Routing";
      }
      if (vlanStatus) {
        vlanStatus.textContent = routingEnabled
          ? "Mode: Inter-VLAN Active (Router-on-a-Stick)"
          : "Mode: L2 Only • VLAN 10 & 20 Isolated (Demo)";
      }
      if (vlanLiveLabel) {
        vlanLiveLabel.textContent = "";
        const dot = document.createElement("span");
        dot.className = routingEnabled ? "live-dot" : "live-dot danger";
        vlanLiveLabel.appendChild(dot);
        vlanLiveLabel.appendChild(document.createTextNode(routingEnabled ? "Inter-VLAN Active" : "L2 Isolated"));
      }
      showToast(
        routingEnabled
          ? "Inter-VLAN routing enabled via Router-on-a-Stick (R1)"
          : "Inter-VLAN routing disabled: VLAN 10 & VLAN 20 isolated at Layer 2"
      );
    });
  }

  /* ==================== 12. INTERACTIVE LINUX / AWS TERMINAL ==================== */
  function initTerminal() {
    const out = $("#terminalOutput");
    const form = $("#terminalForm");
    const input = $("#terminalInput");
    const clearBtn = $("#termClearBtn");
    if (!out || !form || !input) return;

    const RESPONSES = {
      help: [
        "Available commands:",
        "  whoami       — profile summary",
        "  skills       — AWS, OS, tools & networking",
        "  projects     — hands-on AWS cloud projects",
        "  education    — academic background",
        "  strengths    — personal strengths",
        "  contact      — email & phone",
        "  declaration  — resume declaration",
        "  clear        — clear terminal output",
      ].join("\n"),
      whoami: "Shashi Rana — Fresher | Aspiring AWS Cloud Engineer\nCurrently pursuing Bachelor of Computer Applications (BCA).\nInterested in building secure and scalable cloud solutions.",
      skills: [
        "[AWS]              Amazon VPC, EC2, Auto Scaling, Elastic Load Balancing (ALB), Amazon RDS, IAM",
        "[Operating Systems] Linux, Ubuntu",
        "[Tools & Networking] Git, GitHub, Computer Networking",
      ].join("\n"),
      projects: [
        "1. Highly Available and Scalable Web Application on AWS",
        "   Tech: Amazon VPC, EC2, Application Load Balancer, Auto Scaling",
        "   • Custom VPC (public & private subnets), IGW, route tables, EC2, ALB, Auto Scaling, Security Groups",
        "",
        "2. Database Deployment Using Amazon RDS",
        "   Tech: Amazon RDS, VPC, EC2, Security Groups",
        "   • RDS inside VPC, EC2-to-RDS connectivity, Security Group restriction, private network practice",
        "",
        "3. VLAN Segmentation & Inter-VLAN Routing",
        "   Tech: VLAN (802.1Q), Layer 2 Switch, Trunk Port, Router-on-a-Stick, PCs",
        "   • VLAN 10 (Sales) & VLAN 20 (Engineering), access ports, 802.1Q trunk, sub-interface routing",
      ].join("\n"),
      education: "Bachelor of Computer Applications (BCA) — Pursuing\nExperience: Fresher",
      strengths: "• Quick learner\n• Problem-solving\n• Teamwork\n• Adaptability",
      contact: "Phone: 8092957242\nEmail: Shashisaxena9931@gmail.com",
      declaration: "I hereby declare that the information provided above is true and correct to the best of my knowledge.",
    };

    function appendEntry(cmd, text, variant = "") {
      const entry = document.createElement("div");
      entry.className = "term-entry";

      if (cmd !== null) {
        const lineCmd = document.createElement("div");
        lineCmd.className = "term-line-cmd";
        lineCmd.textContent = `shashi@aws:~$ ${cmd}`;
        entry.appendChild(lineCmd);
      }

      const lineOut = document.createElement("div");
      lineOut.className = `term-line-out ${variant}`.trim();
      lineOut.textContent = text;
      entry.appendChild(lineOut);

      out.appendChild(entry);
      out.scrollTop = out.scrollHeight;
    }

    function runCommand(raw) {
      const cmd = raw.trim().toLowerCase();
      if (!cmd) return;
      if (cmd === "clear") {
        out.textContent = "";
        return;
      }
      if (Object.prototype.hasOwnProperty.call(RESPONSES, cmd)) {
        appendEntry(cmd, RESPONSES[cmd], cmd === "whoami" ? "highlight" : "");
      } else {
        appendEntry(cmd, `bash: ${cmd}: command not found. Type 'help' to see available commands.`, "error");
      }
    }

    // Boot greeting
    appendEntry(
      "whoami",
      RESPONSES.whoami + "\n\nTip: Click any command chip above or type 'help'.",
      "highlight"
    );

    form.addEventListener("submit", (e) => {
      e.preventDefault();
      runCommand(input.value);
      input.value = "";
    });

    $$(".cmd-chip").forEach((chip) => {
      chip.addEventListener("click", () => {
        runCommand(chip.dataset.cmd || "");
      });
    });

    clearBtn?.addEventListener("click", () => {
      out.textContent = "";
      appendEntry(null, "Terminal cleared. Type 'help' for commands.");
    });
  }

  /* ==================== 13. COPY TO CLIPBOARD & PRINT ==================== */
  function initUtilities() {
    $$("[data-copy]").forEach((btn) => {
      btn.addEventListener("click", async () => {
        const value = btn.dataset.copy || "";
        try {
          if (navigator.clipboard && window.isSecureContext) {
            await navigator.clipboard.writeText(value);
          } else {
            const ta = document.createElement("textarea");
            ta.value = value;
            ta.style.position = "fixed";
            ta.style.opacity = "0";
            document.body.appendChild(ta);
            ta.select();
            document.execCommand("copy");
            ta.remove();
          }
          showToast(`Copied: ${value}`);
        } catch {
          showToast(`Select & copy manually: ${value}`);
        }
      });
    });

    $("#printResumeBtn")?.addEventListener("click", () => window.print());
    const yearEl = $("#yearNow");
    if (yearEl) yearEl.textContent = String(new Date().getFullYear());
  }

  /* ==================== BOOT ALL MODULES ==================== */
  document.addEventListener("DOMContentLoaded", () => {
    initPreloader();
    initTheme();
    initMobileMenu();
    initRoleTicker();
    initScrollEngine();
    initReveals();
    initHeroCanvas();
    initPointerFX();
    initSkillsFilter();
    initProjectDiagrams();
    initTerminal();
    initUtilities();
  });
})();
