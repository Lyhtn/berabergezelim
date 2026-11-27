(() => {
  "use strict";

  const clamp = (v, min, max) => Math.min(Math.max(v, min), max);
  const lerp = (a, b, f) => a + (b - a) * f;
  const invLerp = (a, b, v) => clamp((v - a) / (b - a), 0, 1);
  const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const supportsHover = window.matchMedia("(hover: hover) and (pointer: fine)").matches;

  const NAV_ITEMS = [
    { href: "index.html", label: "Anasayfa", code: "01" },
    { href: "nasilgiderim.html", label: "Nasıl Giderim", code: "02" },
    { href: "termal-turizm.html", label: "Termal Turizm", code: "03" },
    { href: "hakkinda.html", label: "Hakkında", code: "04" },
    { href: "iletisim.html", label: "İletişim", code: "05" },
  ];

  const PAGE_HERO_IMAGES = {
    "nasilgiderim.html": "img/seyirtepesi.jpg",
    "hakkinda.html": "img/kentmuzesi.jpg",
    "iletisim.html": "img/kaleici.jpg",
    "termal-turizm.html": "img/pamukkale_new.jpg",
    "pamukkale.html": "img/pamukkale_new.jpg",
    "laodikya.html": "img/laodikya.jpg",
    "tripolis.html": "img/tripolis.jpg",
    "akhan-kervansarayi.html": "img/akhan.jpg",
    "hierapolis-muzesi.html": "img/hierapolis-muzesi.jpg",
    "tabae-antik-kenti.html": "img/tabae.jpg",
    "isikli-golu.html": "img/isikli-golu.jpg",
    "denizli-kayak-merkezi.html": "img/kayak-merkezi.jpg",
    "honaz-dagi.html": "img/honaz-dagi.jpg",
    "lavanta-bahceleri.html": "img/lavanta-bahceleri.jpg",
    "kefe-yaylasi.html": "img/kefe-yaylasi.jpg",
    "incegiz-kanyonu.html": "img/incegiz-kanyonu.jpg",
    "acipayamkanyonu.html": "img/acipayamkanyonu.jpg",
    "atatürk.html": "img/ataturk_photo.jpg",
    "babadaglı.html": "img/babadaglılarcarsısı.jpeg",
    "camlik.html": "img/camlik.jpg",
    "denizli-horozcam-heykeli.html": "img/denizlihorozcamheykel.jpg",
    "gunayselalesi.html": "img/gunayselalesi.webp",
    "kaklikmagrası.html": "img/kaklikmagrası.jpg",
    "kaleici.html": "img/kaleici.jpg",
    "kartal-golu.html": "img/kartal-golu.jpg",
    "keleglan-magrasi.html": "img/keleglan-magrasi.jpg",
    "kentmuzesi.html": "img/kentmuzesi.jpg",
    "sakizciler-selalesi.html": "img/sakizciler-selalesi.jpg",
    "seyirtepesi.html": "img/seyirtepesi.jpg",
    "suleymanligolu.html": "img/suleymanligolu.jpg",
    "teleferik.html": "img/teleferik.jpeg",
    "topuklu-yaylasi.html": "img/topuklu-yaylasi.jpg",
    "karahayit-kirmizisu.html": "img/karahayit-kirmizisu.jpg",
    "attouda-hisarkoy.html": "img/attouda.jpg",
    "colossae-antik-kenti.html": "img/colossae.jpg",
    "cardak-kervansarayi.html": "img/cardak-han.jpg",
    "apollon-lairbenos.html": "img/apollon-lairbenos.jpg",
    "homa-selalesi.html": "img/homa-selalesi.jpg",
    "kisik-kanyonu.html": "img/kisik-kanyonu.jpg",
    "sakli-gol-dagdere.html": "img/sakli-gol.jpg",
    "buldan-tarihi-evleri.html": "img/buldan-evleri.jpg",
    "cameli-yaylacik-parasut.html": "img/yamac-parasutu.jpg",
  };

  const getCurrentFile = () => {
    try {
      const raw = decodeURIComponent(window.location.pathname.split("/").pop() || "index.html");
      return raw.toLowerCase() || "index.html";
    } catch {
      return "index.html";
    }
  };

  const currentFile = getCurrentFile();
  const isPortalHome = Boolean(document.getElementById("portal"));

  /* --------------------------------------------------------------------------
     0. Global Sinematik Çerçeve (Chrome) & Alt Sayfa Yükseltme
     -------------------------------------------------------------------------- */
  const ensureGlobalChrome = () => {
    if (!isPortalHome) {
      document.body.classList.add("gr-subpage");
    }

    if (supportsHover && !reducedMotion) {
      document.body.classList.add("gr-has-cursor");
    }

    // 1. Preloader
    if (!document.getElementById("preloader")) {
      const pre = document.createElement("div");
      pre.className = "preloader";
      pre.id = "preloader";
      pre.setAttribute("aria-hidden", "true");
      pre.innerHTML = `
        <div class="preloader-inner">
          <span class="preloader-wordmark">DENİZLİ'Yİ GEZİYORUZ</span>
          <div class="preloader-bar"><div class="preloader-progress" id="preloaderProgress"></div></div>
          <span class="preloader-caption">37.7765° K · 29.0864° D — DENİZLİ ROTA ARŞİVİ</span>
        </div>
      `;
      document.body.prepend(pre);
    }

    // 2. Page Transition Curtain
    if (!document.getElementById("pageTransition")) {
      const pt = document.createElement("div");
      pt.className = "page-transition";
      pt.id = "pageTransition";
      pt.setAttribute("aria-hidden", "true");
      document.body.appendChild(pt);
    }

    // 3. Reticle Cursor
    if (!document.getElementById("cursorReticle")) {
      const cur = document.createElement("div");
      cur.className = "cursor-reticle";
      cur.id = "cursorReticle";
      cur.setAttribute("aria-hidden", "true");
      cur.innerHTML = `<span class="cursor-dot"></span><span class="cursor-label" id="cursorLabel"></span>`;
      document.body.appendChild(cur);
    }

    // 4. 4-Corner HUD Frame
    if (!document.getElementById("hudFrame")) {
      const hud = document.createElement("div");
      hud.className = "hud-frame";
      hud.id = "hudFrame";
      hud.setAttribute("data-theme", "dark");
      hud.setAttribute("aria-hidden", "true");
      hud.innerHTML = `
        <span class="hud-corner hud-tl"></span>
        <span class="hud-corner hud-tr"></span>
        <span class="hud-corner hud-bl"></span>
        <span class="hud-corner hud-br"></span>
        <div class="hud-telemetry">
          <span id="hudSectionCode">00 / GİRİŞ</span>
          <span class="hud-divider"></span>
          <span id="hudScrollPct">00%</span>
        </div>
        <div class="hud-coords"><span>DENİZLİ'Yİ GEZİYORUZ · 37.77°K 29.08°D</span></div>
      `;
      document.body.appendChild(hud);
    }

    // 5. Adaptive Glass Site Header & Mobile Drawer
    if (!document.getElementById("siteHeader")) {
      const navHtml = NAV_ITEMS.map((item) => {
        const isCurr = currentFile === item.href.toLowerCase();
        return `<a href="${item.href}" class="${isCurr ? "is-current" : ""}" data-cursor="GİT">${item.label}</a>`;
      }).join("");

      const drawerHtml = NAV_ITEMS.map(
        (item) => `<a href="${item.href}">${item.label}<span>${item.code}</span></a>`
      ).join("");

      const header = document.createElement("header");
      header.className = "site-header";
      header.id = "siteHeader";
      header.setAttribute("data-theme", "dark");
      header.innerHTML = `
        <a href="index.html" class="brand-mark" data-cursor="ANA SAHNE">
          <span class="brand-mark-dot" aria-hidden="true"></span>
          <span>DENİZLİ'Yİ GEZİYORUZ</span>
        </a>
        <nav class="main-nav" aria-label="Ana gezinme">
          ${navHtml}
        </nav>
        <div class="header-actions">
          <button type="button" class="trip-header-btn" id="tripHeaderBtn" aria-label="Rotam gezi planını aç" data-cursor="ROTAM">
            <i class="fa-regular fa-bookmark" aria-hidden="true"></i>
            <span>Rotam</span>
            <span class="trip-count-badge" id="tripCountBadge">0</span>
          </button>
          <a href="nasilgiderim.html" class="cta-pill header-cta-desktop" data-cursor="ROTA">Rotaları Keşfet →</a>
          <button type="button" class="menu-burger" id="menuBurger" aria-label="Menüyü aç" aria-expanded="false" aria-controls="mobileDrawer" data-cursor="MENÜ">
            <span></span><span></span>
          </button>
        </div>
      `;

      const drawer = document.createElement("div");
      drawer.className = "mobile-drawer";
      drawer.id = "mobileDrawer";
      drawer.setAttribute("aria-hidden", "true");
      drawer.innerHTML = drawerHtml;

      document.body.prepend(drawer);
      document.body.prepend(header);
    }

    // 6. Alt Sayfa Legacy Hero -> Sinematik .route-hero Dönüşümü
    if (!isPortalHome) {
      const legacyHeader = document.querySelector("header.has-hero");
      if (legacyHeader && !legacyHeader.classList.contains("route-hero")) {
        const h1 = legacyHeader.querySelector("h1")?.textContent?.trim() || document.title;
        const subtitle = legacyHeader.querySelector("p")?.textContent?.trim() || "Denizli keşif, kültür ve ulaşım rehberi.";
        const mainImg = document.querySelector("main img.responsive-img, main .destination img, main .card img");
        const fallbackImg = PAGE_HERO_IMAGES[currentFile] || mainImg?.getAttribute("src") || "img/pamukkale_new.jpg";
        const pageCode = h1.toUpperCase().slice(0, 22);

        const heroEl = document.createElement("section");
        heroEl.className = "route-hero";
        heroEl.setAttribute("data-hud-theme", "dark");
        heroEl.setAttribute("data-hud-label", `00 / ${pageCode}`);
        heroEl.innerHTML = `
          <img class="route-hero-bg" src="${fallbackImg}" alt="${h1}" />
          <div class="route-hero-scrim" aria-hidden="true"></div>
          <div class="route-hero-inner">
            <span class="micro-eyebrow">DENİZLİ ARŞİVİ · ROTA DOSYASI</span>
            <h1>${h1}</h1>
            <p>${subtitle}</p>
            <div class="route-hero-meta">
              <span class="route-pill-tag">37.7765° K · 29.0864° D</span>
              <span class="route-pill-tag">DENİZLİ'Yİ GEZİYORUZ</span>
            </div>
          </div>
        `;
        legacyHeader.replaceWith(heroEl);
      } else if (!legacyHeader && !document.querySelector(".route-hero")) {
        document.body.classList.add("gr-no-hero");
      }

      // Main bölümlerini HUD temalarıyla işaretle
      const mainEl = document.querySelector("main");
      if (mainEl) {
        const sections = Array.from(mainEl.querySelectorAll(":scope > section"));
        if (sections.length > 0) {
          sections.forEach((sec, idx) => {
            if (!sec.hasAttribute("data-hud-theme")) {
              sec.setAttribute("data-hud-theme", "dark");
            }
            if (!sec.hasAttribute("data-hud-label")) {
              const heading = sec.querySelector("h2, h1")?.textContent?.trim() || `BÖLÜM ${idx + 1}`;
              const num = String(idx + 1).padStart(2, "0");
              sec.setAttribute("data-hud-label", `${num} / ${heading.toUpperCase().slice(0, 22)}`);
            }
          });
        } else if (!mainEl.hasAttribute("data-hud-theme")) {
          mainEl.setAttribute("data-hud-theme", "dark");
          mainEl.setAttribute("data-hud-label", "01 / DETAY");
        }

        // Alt sayfa öğelerine kademeli reveal-up ekle
        const revealTargets = mainEl.querySelectorAll(
          ".destination, .card, .roadmap-item, .stat-card, .mini-pill, .timeline-item, .swot-card, .accordion, .map-wrap, .table-wrap"
        );
        revealTargets.forEach((el, idx) => {
          if (!el.classList.contains("reveal-up")) {
            el.classList.add("reveal-up");
            el.style.transitionDelay = `${(idx % 4) * 70}ms`;
          }
          if (!el.hasAttribute("data-cursor") && (el.classList.contains("card") || el.classList.contains("destination"))) {
            el.setAttribute("data-cursor", "İNCELE");
          }
        });
      }
    }

    // 7. Anıtsal Footer Yükseltmesi
    const existingFooter = document.querySelector("footer");
    if (existingFooter && !existingFooter.classList.contains("site-footer")) {
      const footerLinks = NAV_ITEMS.map((i) => `<a href="${i.href}" data-cursor="GİT">${i.label}</a>`).join("");
      const monumental = document.createElement("footer");
      monumental.className = "site-footer";
      monumental.setAttribute("data-hud-theme", "dark");
      monumental.setAttribute("data-hud-label", "ARŞİV / SON");
      monumental.innerHTML = `
        <div class="gr-container">
          <div class="footer-top-bar">
            <span class="footer-meta">© 2026 DENİZLİ'Yİ GEZİYORUZ · DENİZLİ KEŞİF & KÜLTÜR PORTALİ</span>
            <div class="footer-links">${footerLinks}</div>
          </div>
        </div>
        <div class="footer-monumental" aria-hidden="true">
          <span>DENİZLİ'Yİ GEZİYORUZ</span>
        </div>
      `;
      existingFooter.replaceWith(monumental);
    }
  };

  ensureGlobalChrome();

  /* --------------------------------------------------------------------------
     1. Mobil Menü Çekmecesi
     -------------------------------------------------------------------------- */
  const menuBurger = document.getElementById("menuBurger");
  const mobileDrawer = document.getElementById("mobileDrawer");
  const closeMobileDrawer = () => {
    if (!menuBurger || !mobileDrawer) return;
    mobileDrawer.classList.remove("is-open");
    mobileDrawer.setAttribute("aria-hidden", "true");
    menuBurger.setAttribute("aria-expanded", "false");
    document.body.style.overflowY = "";
  };

  if (menuBurger && mobileDrawer) {
    menuBurger.addEventListener("click", () => {
      const willOpen = !mobileDrawer.classList.contains("is-open");
      mobileDrawer.classList.toggle("is-open", willOpen);
      mobileDrawer.setAttribute("aria-hidden", String(!willOpen));
      menuBurger.setAttribute("aria-expanded", String(willOpen));
      document.body.style.overflowY = willOpen ? "hidden" : "";
    });

    mobileDrawer.addEventListener("click", (e) => {
      if (e.target.closest("a")) closeMobileDrawer();
    });

    window.addEventListener("keydown", (e) => {
      if (e.key === "Escape") closeMobileDrawer();
    });

    window.addEventListener("resize", () => {
      if (window.innerWidth > 1080) closeMobileDrawer();
    });
  }

  /* --------------------------------------------------------------------------
     2. Açılış Perdesi (Curtain Preloader)
     -------------------------------------------------------------------------- */
  const preloader = document.getElementById("preloader");
  const preloaderProgress = document.getElementById("preloaderProgress");
  const finishPreloader = () => {
    document.body.classList.remove("is-loading");
    if (preloader) preloader.classList.add("is-done");
  };

  if (preloader) {
    if (reducedMotion) {
      finishPreloader();
    } else {
      document.body.classList.add("is-loading");
      let pct = 0;
      const step = () => {
        pct = Math.min(100, pct + Math.random() * 28 + 26);
        if (preloaderProgress) preloaderProgress.style.width = `${pct.toFixed(0)}%`;
        if (pct < 100) {
          requestAnimationFrame(step);
        } else {
          setTimeout(finishPreloader, 90);
        }
      };
      requestAnimationFrame(step);
    }
  }

  /* --------------------------------------------------------------------------
     3. Sayfa Geçiş Perdesi (Internal .html links)
     -------------------------------------------------------------------------- */
  const pageTransition = document.getElementById("pageTransition");
  if (pageTransition && !reducedMotion) {
    document.addEventListener("click", (e) => {
      const link = e.target.closest?.("a[href]");
      if (!link) return;
      if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || e.button !== 0) return;
      if (link.target === "_blank" || link.getAttribute("aria-disabled") === "true") return;

      const href = link.getAttribute("href") || "";
      if (!href || href.startsWith("#") || href.startsWith("mailto:") || href.startsWith("tel:") || href.startsWith("http")) {
        return;
      }

      e.preventDefault();
      pageTransition.classList.add("active");
      setTimeout(() => {
        window.location.href = href;
      }, 520);
    });
  }

  /* --------------------------------------------------------------------------
     4. Özel Dairesel Reticle İmleç
     -------------------------------------------------------------------------- */
  const cursorEl = document.getElementById("cursorReticle");
  const cursorLabel = document.getElementById("cursorLabel");
  const pointer = { x: window.innerWidth / 2, y: window.innerHeight / 2 };
  const cursorPos = { x: pointer.x, y: pointer.y };

  if (supportsHover && cursorEl && !reducedMotion) {
    window.addEventListener("mousemove", (e) => {
      pointer.x = e.clientX;
      pointer.y = e.clientY;
      cursorEl.classList.add("is-visible");
    });

    document.addEventListener("mouseleave", () => {
      cursorEl.classList.remove("is-visible");
    });

    const interactiveSel = "[data-cursor], a, button, .card, .day-index-row, .lightbox-img, #chatbot-trigger";
    document.addEventListener("mouseover", (e) => {
      const t = e.target.closest?.(interactiveSel);
      if (t) {
        cursorEl.classList.add("is-expanded");
        if (cursorLabel) {
          cursorLabel.textContent =
            t.getAttribute("data-cursor") ||
            (t.matches(".card, .card *")
              ? "KEŞFET"
              : t.matches(".lightbox-img")
              ? "BÜYÜT"
              : t.matches("#chatbot-trigger")
              ? "ASİSTAN"
              : t.matches("button")
              ? "SEÇ"
              : "İNCELE");
        }
      }
    });

    document.addEventListener("mouseout", (e) => {
      const t = e.target.closest?.(interactiveSel);
      if (t && (!e.relatedTarget || !t.contains(e.relatedTarget))) {
        cursorEl.classList.remove("is-expanded");
        if (cursorLabel) cursorLabel.textContent = "";
      }
    });
  }

  /* --------------------------------------------------------------------------
     5. Manifesto Kelime Bölme
     -------------------------------------------------------------------------- */
  const manifestoEl = document.getElementById("manifestoText");
  let manifestoWords = [];
  if (manifestoEl) {
    manifestoEl.innerHTML = manifestoEl.textContent
      .trim()
      .split(/\s+/)
      .map((w) => `<span class="manifesto-word${reducedMotion ? " is-lit" : ""}">${w}</span>`)
      .join(" ");
    manifestoWords = Array.from(manifestoEl.querySelectorAll(".manifesto-word"));
  }

  /* --------------------------------------------------------------------------
     6. Hover-Önizlemeli Editoryal İndeks (SOLCO Tarzı)
     -------------------------------------------------------------------------- */
  const indexRows = Array.from(document.querySelectorAll(".day-index-row[data-preview-img]"));
  const previewCard = document.getElementById("previewCard");
  const previewImg = document.getElementById("previewImg");
  const previewCode = document.getElementById("previewCode");
  const previewDesc = document.getElementById("previewDesc");
  const previewLink = document.getElementById("previewLink");
  let swapTimer = null;

  if (indexRows.length && previewCard && previewImg) {
    const activateRow = (row) => {
      indexRows.forEach((r) => r.classList.toggle("is-active", r === row));
      const nextSrc = row.getAttribute("data-preview-img");
      const nextCode = row.getAttribute("data-preview-code") || "";
      const nextDesc = row.getAttribute("data-preview-desc") || "";
      const nextHref = row.getAttribute("data-preview-href") || "#";

      if (previewImg.getAttribute("src") === nextSrc) return;
      clearTimeout(swapTimer);
      previewCard.classList.add("is-swapping");
      swapTimer = setTimeout(() => {
        if (nextSrc) previewImg.src = nextSrc;
        previewImg.alt = row.querySelector(".day-idx-title")?.textContent?.trim() || "";
        if (previewCode) previewCode.textContent = nextCode;
        if (previewDesc) previewDesc.textContent = nextDesc;
        if (previewLink) previewLink.href = nextHref;
        previewCard.classList.remove("is-swapping");
      }, reducedMotion ? 0 : 150);
    };

    indexRows.forEach((row) => {
      row.addEventListener("mouseenter", () => activateRow(row));
      row.addEventListener("focus", () => activateRow(row));
      row.addEventListener("click", () => {
        const href = row.getAttribute("data-preview-href");
        if (href && href !== "#") {
          if (pageTransition && !reducedMotion) {
            pageTransition.classList.add("active");
            setTimeout(() => {
              window.location.href = href;
            }, 520);
          } else {
            window.location.href = href;
          }
        }
      });
      row.addEventListener("keydown", (e) => {
        if (e.key === "Enter" || e.key === " ") {
          e.preventDefault();
          row.click();
        }
      });
    });
  }

  /* --------------------------------------------------------------------------
     7. Reveal Observer (.reveal-up)
     -------------------------------------------------------------------------- */
  const revealEls = document.querySelectorAll(".reveal-up");
  if ("IntersectionObserver" in window && !reducedMotion) {
    const io = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add("is-revealed");
            io.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.04, rootMargin: "0px 0px -10px 0px" }
    );
    revealEls.forEach((el) => io.observe(el));
  } else {
    revealEls.forEach((el) => el.classList.add("is-revealed"));
  }

  /* --------------------------------------------------------------------------
     8. 3 Aşamalı Portal + Dinamik HUD + Outline Marquee + Paralaks + rAF Motoru
     -------------------------------------------------------------------------- */
  const portalSection = document.getElementById("portal");
  const layer1 = document.getElementById("layerSkyline");
  const introWrap = document.getElementById("heroIntroContent");
  const layer2 = document.getElementById("layerTower");
  const zoomRig = document.getElementById("towerZoomRig");
  const copy2 = document.getElementById("copyTower");
  const layer3 = document.getElementById("layerInterior");
  const aperture = document.getElementById("interiorAperture");
  const parallaxImg = document.getElementById("interiorParallaxImg");
  const copy3 = document.getElementById("copyInterior");
  const specsHud = document.getElementById("interiorSpecsHud");
  const stepBtns = Array.from(document.querySelectorAll("[data-portal-step]"));

  const siteHeader = document.getElementById("siteHeader");
  const hudFrame = document.getElementById("hudFrame");
  const hudCode = document.getElementById("hudSectionCode");
  const hudPct = document.getElementById("hudScrollPct");
  const bgMarquee = document.getElementById("bgMarqueeTrack");
  const parallaxItems = Array.from(document.querySelectorAll("[data-parallax]"));
  const themedSections = Array.from(document.querySelectorAll("[data-hud-theme]"));
  const subHeroImg = document.querySelector(".route-hero > img.route-hero-bg");

  let targetP = 0;
  let currentP = 0;

  stepBtns.forEach((btn) => {
    btn.addEventListener("click", () => {
      if (!portalSection) return;
      const ratio = parseFloat(btn.getAttribute("data-portal-step") || "0");
      const maxScroll = portalSection.offsetHeight - window.innerHeight;
      window.scrollTo({
        top: portalSection.offsetTop + maxScroll * ratio,
        behavior: reducedMotion ? "auto" : "smooth",
      });
    });
  });

  const updatePortal = (p) => {
    if (!portalSection) return;

    // Katman 1: Açılış Ufku
    const out1 = invLerp(0.02, 0.34, p);
    if (layer1) {
      layer1.style.opacity = String(1 - out1);
      layer1.style.transform = `scale(${(1 + out1 * 0.14).toFixed(4)})`;
      layer1.style.pointerEvents = out1 > 0.9 ? "none" : "auto";
    }
    if (introWrap) {
      introWrap.style.transform = `translate3d(0, ${(-out1 * 55).toFixed(1)}px, 0)`;
    }

    // Katman 2: Derin Yakınlaşma (1.04x -> 2.16x)
    const in2 = invLerp(0.16, 0.36, p);
    const zoom2 = invLerp(0.44, 0.84, p);
    const out2 = invLerp(0.56, 0.7, p);
    if (layer2) layer2.style.opacity = String(in2);
    if (zoomRig) zoomRig.style.transform = `scale(${(1.04 + zoom2 * 1.12).toFixed(4)})`;
    if (copy2) {
      const op = clamp(invLerp(0.28, 0.42, p) * (1 - out2), 0, 1);
      copy2.style.opacity = String(op);
      copy2.style.transform = `translate3d(0, ${((1 - op) * 26).toFixed(1)}px, 0)`;
    }

    // Katman 3: Diyafram Clip-Path Açılışı + Fare Paralaksı + Telemetri
    const open3 = invLerp(0.56, 0.86, p);
    const rev3 = invLerp(0.54, 0.66, p);
    const copyIn3 = invLerp(0.78, 0.93, p);
    if (layer3) {
      layer3.style.opacity = String(rev3);
      layer3.classList.toggle("is-interactive", open3 > 0.85);
    }
    if (aperture) {
      const iy = (1 - open3) * 30;
      const ix = (1 - open3) * 36;
      const rad = (1 - open3) * 14;
      aperture.style.clipPath = `inset(${iy.toFixed(2)}% ${ix.toFixed(2)}% ${iy.toFixed(2)}% ${ix.toFixed(2)}% round ${rad.toFixed(1)}px)`;
    }
    if (copy3) {
      copy3.style.opacity = String(copyIn3);
      copy3.style.transform = `translate3d(0, ${((1 - copyIn3) * 26).toFixed(1)}px, 0)`;
    }
    if (specsHud) {
      specsHud.style.opacity = String(copyIn3);
      specsHud.style.transform = `translate3d(${((1 - copyIn3) * 22).toFixed(1)}px, 0, 0)`;
    }
    if (parallaxImg && supportsHover && !reducedMotion && open3 > 0.6) {
      const nx = (pointer.x / window.innerWidth - 0.5) * 2;
      const ny = (pointer.y / window.innerHeight - 0.5) * 2;
      parallaxImg.style.transform = `scale(1.08) translate3d(${(-nx * 14).toFixed(1)}px, ${(-ny * 10).toFixed(1)}px, 0)`;
    }

    const activeIdx = p >= 0.72 ? 2 : p >= 0.28 ? 1 : 0;
    stepBtns.forEach((b, i) => b.classList.toggle("is-active", i === activeIdx));
  };

  const onScroll = () => {
    const sy = window.scrollY;
    const docH = document.documentElement.scrollHeight - window.innerHeight;
    const ratio = docH > 0 ? clamp(sy / docH, 0, 1) : 0;

    if (siteHeader) siteHeader.classList.toggle("is-scrolled", sy > 40);
    if (hudPct) hudPct.textContent = `${String(Math.round(ratio * 100)).padStart(2, "0")}%`;

    // Aktif Bölüm HUD & Header Tema Probu (header üst kenar + HUD %32 viewport)
    const headerProbe = 72;
    const hudProbe = window.innerHeight * 0.32;
    let activeHeaderSec = themedSections[0];
    let activeHudSec = themedSections[0];

    for (const sec of themedSections) {
      const top = sec.getBoundingClientRect().top;
      if (top <= headerProbe) activeHeaderSec = sec;
      if (top <= hudProbe) activeHudSec = sec;
    }

    const atBottom = docH > 0 && sy >= docH - 60;
    const lastSec = themedSections[themedSections.length - 1];
    if (atBottom && lastSec) {
      activeHudSec = lastSec;
    }

    if (activeHeaderSec && siteHeader) {
      const headerTheme = activeHeaderSec.getAttribute("data-hud-theme") || "dark";
      siteHeader.setAttribute("data-theme", headerTheme);
    }

    if (activeHudSec) {
      const hudTheme = activeHudSec.getAttribute("data-hud-theme") || "dark";
      const label = activeHudSec.getAttribute("data-hud-label") || "00 / ANA SAHNE";
      if (hudFrame) {
        hudFrame.setAttribute("data-theme", hudTheme);
        hudFrame.classList.toggle("is-footer", activeHudSec.tagName === "FOOTER" || ratio > 0.94 || atBottom);
      }
      if (hudCode) hudCode.textContent = label;
    }

    // Portal İlerlemesi
    if (portalSection) {
      const rect = portalSection.getBoundingClientRect();
      const scrollable = portalSection.offsetHeight - window.innerHeight;
      targetP = scrollable > 0 ? clamp(-rect.top / scrollable, 0, 1) : 0;
    }

    // Manifesto Aydınlanması
    if (manifestoEl && manifestoWords.length && !reducedMotion) {
      const rect = manifestoEl.getBoundingClientRect();
      const prog = invLerp(window.innerHeight * 0.88, window.innerHeight * 0.2, rect.top);
      const lit = Math.floor(prog * manifestoWords.length);
      manifestoWords.forEach((w, i) => w.classList.toggle("is-lit", i <= lit));
    }

    // Yatay Outline Marquee
    if (bgMarquee && !reducedMotion) {
      const parentRect = bgMarquee.parentElement.getBoundingClientRect();
      bgMarquee.style.transform = `translate3d(${(parentRect.top * 0.25).toFixed(1)}px, -50%, 0)`;
    }

    // Çerçeve İçi Dikey Görsel Paralaksı
    if (!reducedMotion) {
      parallaxItems.forEach((img) => {
        const speed = parseFloat(img.getAttribute("data-parallax") || "0.08");
        const rect = img.parentElement.getBoundingClientRect();
        const delta = rect.top + rect.height / 2 - window.innerHeight / 2;
        const shift = clamp(delta * speed, -28, 28);
        img.style.transform = `translate3d(0, calc(-12% + ${shift.toFixed(1)}px), 0)`;
      });
    }

    // Alt Sayfa Hero Scroll-Zoom
    if (subHeroImg && !reducedMotion) {
      const s = 1.06 + clamp(sy / 900, 0, 0.16);
      subHeroImg.style.transform = `scale(${s.toFixed(4)})`;
    }
  };

  let rafId = 0;
  const tick = () => {
    if (supportsHover && cursorEl && !reducedMotion) {
      cursorPos.x = lerp(cursorPos.x, pointer.x, 0.16);
      cursorPos.y = lerp(cursorPos.y, pointer.y, 0.16);
      cursorEl.style.transform = `translate3d(${cursorPos.x.toFixed(1)}px, ${cursorPos.y.toFixed(1)}px, 0) translate(-50%, -50%)`;
    }
    if (portalSection) {
      currentP = reducedMotion ? targetP : lerp(currentP, targetP, 0.11);
      updatePortal(currentP);
    }
    rafId = requestAnimationFrame(tick);
  };

  window.addEventListener("scroll", onScroll, { passive: true });
  window.addEventListener("scrollend", onScroll, { passive: true });
  window.addEventListener("resize", onScroll);
  window.addEventListener("load", onScroll);
  onScroll();
  rafId = requestAnimationFrame(tick);

  window.addEventListener("pagehide", () => {
    if (rafId) cancelAnimationFrame(rafId);
  });

  // Rota İstihbaratı, Hızlı Bilgi Kartları, Otobüs Rozetleri, Rotam Planlayıcı, Hava Durumu & GPS Motorunu yükle
  if (!window.BERABER_GEZELIM_INTEL && !document.querySelector('script[src*="route-intel.js"]')) {
    const intelScript = document.createElement("script");
    intelScript.src = "js/route-intel.js";
    intelScript.defer = true;
    document.body.appendChild(intelScript);
  }

  // Eski Service Worker önbelleklerini temizle (Cloudflare CDN her zaman en güncel sayfayı sunsun)
  if ("serviceWorker" in navigator) {
    window.addEventListener("load", () => {
      navigator.serviceWorker.getRegistrations().then((regs) => {
        regs.forEach((r) => r.unregister().catch(() => {}));
      }).catch(() => {});
      if ("caches" in window) {
        caches.keys().then((keys) => {
          keys.forEach((k) => caches.delete(k).catch(() => {}));
        }).catch(() => {});
      }
    });
  }
})();
