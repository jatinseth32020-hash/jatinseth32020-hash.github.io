(() => {
  const D = window.PORTFOLIO_DATA;
  if (!D) return;

  const $ = (sel) => document.querySelector(sel);
  const esc = (s) =>
    String(s ?? "")
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;");

  // =========================================================================
  // THEME TOGGLE
  // =========================================================================
  const root = document.documentElement;
  const savedTheme = localStorage.getItem("jatin-theme");
  if (savedTheme) root.setAttribute("data-theme", savedTheme);

  const updateThemeIcon = () => {
    const isDark = root.getAttribute("data-theme") === "dark";
    $("#themeIcon").textContent = isDark ? "☀" : "◐";
  };
  updateThemeIcon();

  $("#themeToggle").addEventListener("click", () => {
    const next = root.getAttribute("data-theme") === "dark" ? "light" : "dark";
    root.setAttribute("data-theme", next);
    localStorage.setItem("jatin-theme", next);
    updateThemeIcon();
  });

  // =========================================================================
  // TOAST HELPER
  // =========================================================================
  let toastTimer;
  const showToast = (msg) => {
    const t = $("#toast");
    t.textContent = msg;
    t.classList.add("show");
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => t.classList.remove("show"), 2200);
  };

  $("#copyEmailBtn").addEventListener("click", async () => {
    try {
      await navigator.clipboard.writeText(D.profile.email);
      showToast("Copied jatinseth32020@gmail.com");
    } catch {
      showToast(D.profile.email);
    }
  });

  // =========================================================================
  // HERO SECTION
  // =========================================================================
  $("#heroAbout").textContent = D.profile.about;
  $("#heroStats").innerHTML = D.profile.stats
    .map(
      (s) => `
      <div class="stat-card">
        <div class="stat-val">${esc(s.value)}</div>
        <div class="stat-label">${esc(s.label)}</div>
        <div class="stat-sub">${esc(s.sub)}</div>
      </div>`
    )
    .join("");

  document.querySelectorAll(".hero-thumb").forEach((btn) => {
    btn.addEventListener("click", () => {
      document.querySelectorAll(".hero-thumb").forEach((b) => b.classList.remove("active"));
      btn.classList.add("active");
      const img = $("#heroCoverImg");
      img.style.opacity = "0.25";
      setTimeout(() => {
        img.src = btn.dataset.src;
        $("#heroCaptionTitle").textContent = btn.dataset.title;
        $("#heroCaptionSub").textContent = btn.dataset.sub;
        document.querySelector(".portrait-caption-bar .mono").textContent = btn.dataset.idx;
        img.style.opacity = "1";
      }, 150);
    });
  });

  // =========================================================================
  // SECTION 01: PRODUCED REELS (12 VIDEOS)
  // =========================================================================
  const reelCats = ["All", ...new Set(D.reels.map((r) => r.category))];
  let activeReelCat = "All";

  const renderReelFilters = () => {
    $("#reelFilters").innerHTML = reelCats
      .map((c) => {
        const cnt = c === "All" ? D.reels.length : D.reels.filter((r) => r.category === c).length;
        return `<button class="pill ${c === activeReelCat ? "active" : ""}" data-cat="${esc(c)}" type="button">${esc(c)} (${cnt})</button>`;
      })
      .join("");
    $("#reelFilters").querySelectorAll(".pill").forEach((b) => {
      b.addEventListener("click", () => {
        activeReelCat = b.dataset.cat;
        renderReelFilters();
        renderReels();
      });
    });
  };

  const renderReels = () => {
    const items = activeReelCat === "All" ? D.reels : D.reels.filter((r) => r.category === activeReelCat);
    $("#reelsGrid").innerHTML = items
      .map(
        (r) => `
      <article class="reel-card" data-slug="${esc(r.slug)}" tabindex="0" role="button" aria-label="Play ${esc(r.title)}">
        <div class="reel-media">
          <img src="${esc(r.poster)}" alt="${esc(r.title)}" loading="lazy" />
          <div class="reel-top-badges">
            <span class="tag-glass ${r.damScriptId ? "tag-dam" : ""}">${esc(r.damScriptId ? "DAM · " + r.assetId : r.assetId)}</span>
            <span class="tag-glass">${esc(r.duration)}</span>
          </div>
          <div class="play-orb" aria-hidden="true">
            <svg width="20" height="20" viewBox="0 0 24 24" fill="currentColor"><polygon points="6,4 20,12 6,20"></polygon></svg>
          </div>
          <div class="reel-bottom-meta">
            <div class="reel-campaign-label">${esc(r.campaign)}</div>
            <h3 class="reel-media-title">${esc(r.title)}</h3>
          </div>
        </div>
        <div class="reel-body">
          <div class="reel-role">${esc(r.role)}</div>
          <p class="reel-summary">${esc(r.summary)}</p>
        </div>
      </article>`
      )
      .join("");

    $("#reelsGrid").querySelectorAll(".reel-card").forEach((card) => {
      const open = () => openTheater(card.dataset.slug);
      card.addEventListener("click", open);
      card.addEventListener("keydown", (e) => {
        if (e.key === "Enter" || e.key === " ") {
          e.preventDefault();
          open();
        }
      });
    });
  };

  // Theater Modal
  const theaterBackdrop = $("#theaterBackdrop");
  const theaterVideo = $("#theaterVideo");

  const openTheater = (slug) => {
    const r = D.reels.find((x) => x.slug === slug);
    if (!r) return;
    theaterVideo.poster = r.poster;
    theaterVideo.src = r.video;
    theaterVideo.currentTime = 0;
    $("#theaterMeta").textContent = `${r.assetId} · ${r.campaign} · ${r.date}`;
    $("#theaterTitle").textContent = r.title;
    $("#theaterRole").textContent = r.role;
    $("#theaterSummary").textContent = r.summary;
    $("#theaterKvs").innerHTML = `
      <div class="meta-kv"><span>Product / Subject</span><strong>${esc(r.product)}</strong></div>
      <div class="meta-kv"><span>Category</span><strong>${esc(r.category)}</strong></div>
      <div class="meta-kv"><span>Duration</span><strong>${esc(r.duration)} (9:16 Vertical)</strong></div>
      <div class="meta-kv"><span>Asset Reference</span><strong>${esc(r.assetId)}</strong></div>
    `;
    $("#theaterDriveLink").href = r.driveUrl;

    const damBtn = $("#theaterViewScriptBtn");
    const damBlock = $("#theaterDamBlock");
    if (r.damScriptId) {
      const s = D.scripts.find((x) => x.id === r.damScriptId);
      if (s) {
        damBlock.style.display = "block";
        damBlock.innerHTML = `
          <div class="script-block">
            <div class="script-block-label">Verified DAM Script Hook (${esc(s.id)})</div>
            <div style="font-size:0.86rem;color:var(--ink)">${esc(s.hook)}</div>
          </div>`;
        damBtn.style.display = "inline-flex";
        damBtn.onclick = () => {
          closeTheater();
          openScriptDrawer(s.id);
        };
      }
    } else {
      damBlock.style.display = "none";
      damBtn.style.display = "none";
    }

    theaterBackdrop.classList.add("open");
    document.body.style.overflow = "hidden";
    theaterVideo.play().catch(() => {});
  };

  const closeTheater = () => {
    theaterVideo.pause();
    theaterVideo.removeAttribute("src");
    theaterVideo.load();
    theaterBackdrop.classList.remove("open");
    document.body.style.overflow = "";
  };

  $("#closeTheaterBtn").addEventListener("click", closeTheater);
  theaterBackdrop.addEventListener("click", (e) => {
    if (e.target === theaterBackdrop) closeTheater();
  });

  // =========================================================================
  // SECTION 02: MASTER PLANNING CONCEPTS (21)
  // =========================================================================
  const conceptGroups = [
    { key: "All", label: "All Concepts", filter: () => true },
    { key: "CCL001", label: "CCL001 · Color Launch", filter: (c) => c.parent === "CCL001" },
    { key: "CPL012", label: "CPL012 · Product Launch", filter: (c) => c.parent === "CPL012" },
    { key: "NNC", label: "NNC076–078 · Standalone Briefs", filter: (c) => c.parentType === "BRIEF" },
  ];
  let activeConceptGroup = "All";

  const renderConceptFilters = () => {
    $("#conceptFilters").innerHTML = conceptGroups
      .map((g) => {
        const cnt = D.concepts.filter(g.filter).length;
        return `<button class="pill ${g.key === activeConceptGroup ? "active" : ""}" data-key="${g.key}" type="button">${esc(g.label)} (${cnt})</button>`;
      })
      .join("");
    $("#conceptFilters").querySelectorAll(".pill").forEach((b) => {
      b.addEventListener("click", () => {
        activeConceptGroup = b.dataset.key;
        renderConceptFilters();
        renderConcepts();
      });
    });
  };

  const renderConcepts = () => {
    const grp = conceptGroups.find((g) => g.key === activeConceptGroup) || conceptGroups[0];
    const items = D.concepts.filter(grp.filter);
    $("#conceptsGrid").innerHTML = items
      .map(
        (c) => `
      <article class="concept-card" data-cid="${esc(c.id)}" tabindex="0" role="button">
        <div class="concept-head">
          <span class="badge badge-accent">${esc(c.id)}</span>
          <span class="badge badge-green">${esc(c.approval)}</span>
        </div>
        <h3 class="concept-idea">${esc(c.oneIdea)}</h3>
        <div class="concept-hook"><strong>Hook:</strong> ${esc(c.hooks)}</div>
        <div class="concept-foot">
          <span>${esc(c.parent)} · ${esc(c.product || c.focusType)}</span>
          <span class="mono" style="color:var(--accent)">${c.linkedAssets.length} video${c.linkedAssets.length === 1 ? "" : "s"} →</span>
        </div>
      </article>`
      )
      .join("");

    $("#conceptsGrid").querySelectorAll(".concept-card").forEach((el) => {
      const open = () => openConceptDrawer(el.dataset.cid);
      el.addEventListener("click", open);
      el.addEventListener("keydown", (e) => {
        if (e.key === "Enter" || e.key === " ") {
          e.preventDefault();
          open();
        }
      });
    });
  };

  // =========================================================================
  // SECTION 03: COMPLETE DAM SCRIPT VAULT (143 SCRIPTS)
  // =========================================================================
  const groupCounts = {};
  D.scripts.forEach((s) => {
    groupCounts[s.group] = (groupCounts[s.group] || 0) + 1;
  });
  const sortedGroups = Object.entries(groupCounts).sort((a, b) => b[1] - a[1]);
  $("#filterGroup").innerHTML =
    `<option value="all">All Campaigns &amp; Briefs (${D.scripts.length})</option>` +
    sortedGroups.map(([g, n]) => `<option value="${esc(g)}">${esc(g)} (${n})</option>`).join("");

  const toneCounts = {};
  D.scripts.forEach((s) => {
    if (s.tone) toneCounts[s.tone] = (toneCounts[s.tone] || 0) + 1;
  });
  $("#filterTone").innerHTML =
    `<option value="all">All Tones</option>` +
    Object.entries(toneCounts)
      .sort((a, b) => b[1] - a[1])
      .map(([t, n]) => `<option value="${esc(t)}">${esc(t)} (${n})</option>`)
      .join("");

  let visibleLimit = 18;
  const getFilteredScripts = () => {
    const q = ($("#scriptSearch").value || "").trim().toLowerCase();
    const grp = $("#filterGroup").value;
    const src = $("#filterSource").value;
    const st = $("#filterStatus").value;
    const tone = $("#filterTone").value;

    return D.scripts.filter((s) => {
      if (grp !== "all" && s.group !== grp) return false;
      if (src !== "all" && s.source !== src) return false;
      if (st !== "all" && s.status !== st) return false;
      if (tone !== "all" && s.tone !== tone) return false;
      if (q) {
        const hay = `${s.id} ${s.group} ${s.conceptId} ${s.product} ${s.brief} ${s.hook} ${s.videoHook} ${s.body} ${s.cta} ${s.format}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
  };

  const renderScripts = () => {
    const list = getFilteredScripts();
    const hasFilters =
      $("#scriptSearch").value ||
      $("#filterGroup").value !== "all" ||
      $("#filterSource").value !== "all" ||
      $("#filterStatus").value !== "all" ||
      $("#filterTone").value !== "all";
    $("#resetFiltersBtn").style.display = hasFilters ? "inline" : "none";

    const shown = list.slice(0, visibleLimit);
    $("#scriptCountLabel").textContent = `Showing ${shown.length} of ${list.length} matching scripts (${D.scripts.length} total planned by Jatin Seth on DAM)`;

    if (!shown.length) {
      $("#scriptsList").innerHTML = `<div class="script-block" style="grid-column:1/-1;text-align:center;color:var(--ink-muted)">No scripts match the active filters. Try clearing your search.</div>`;
      $("#scriptsPagination").innerHTML = "";
      return;
    }

    $("#scriptsList").innerHTML = shown
      .map(
        (s) => `
      <article class="script-card" data-sid="${esc(s.id)}" tabindex="0" role="button">
        <div class="script-top">
          <span class="script-id">${esc(s.id)}</span>
          <div style="display:flex;gap:5px;align-items:center">
            <span class="badge ${s.source === "Master Concept" ? "badge-accent" : ""}">${esc(s.conceptId || s.group)}</span>
            <span class="badge ${s.status === "Active" ? "badge-green" : ""}">${esc(s.status)}</span>
          </div>
        </div>
        <div class="script-brief">${esc(s.brief || s.product || s.id)}</div>
        <p class="script-excerpt"><strong>Hook:</strong> ${esc(s.videoHook || s.hook)} — ${esc(s.body)}</p>
        <div class="script-tags">
          ${s.product ? `<span class="chip">${esc(s.product.slice(0, 32))}</span>` : ""}
          ${s.format ? `<span class="chip">${esc(s.format)}</span>` : ""}
          ${s.tone ? `<span class="chip">${esc(s.tone)}</span>` : ""}
          ${s.date ? `<span class="chip">${esc(s.date)}</span>` : ""}
        </div>
      </article>`
      )
      .join("");

    $("#scriptsList").querySelectorAll(".script-card").forEach((el) => {
      const open = () => openScriptDrawer(el.dataset.sid);
      el.addEventListener("click", open);
      el.addEventListener("keydown", (e) => {
        if (e.key === "Enter" || e.key === " ") {
          e.preventDefault();
          open();
        }
      });
    });

    if (list.length > shown.length) {
      $("#scriptsPagination").innerHTML = `
        <button class="btn-secondary btn-sm" id="loadMoreBtn" type="button">Load 24 More (${list.length - shown.length} remaining)</button>
        <button class="btn-primary btn-sm" id="showAllBtn" type="button">Show All ${list.length}</button>
      `;
      $("#loadMoreBtn").addEventListener("click", () => {
        visibleLimit += 24;
        renderScripts();
      });
      $("#showAllBtn").addEventListener("click", () => {
        visibleLimit = list.length;
        renderScripts();
      });
    } else if (list.length > 18) {
      $("#scriptsPagination").innerHTML = `<button class="btn-secondary btn-sm" id="collapseScriptsBtn" type="button">Collapse to Top 18</button>`;
      $("#collapseScriptsBtn").addEventListener("click", () => {
        visibleLimit = 18;
        renderScripts();
        $("#scripts").scrollIntoView({ behavior: "smooth" });
      });
    } else {
      $("#scriptsPagination").innerHTML = "";
    }
  };

  ["scriptSearch", "filterGroup", "filterSource", "filterStatus", "filterTone"].forEach((id) => {
    $("#" + id).addEventListener("input", () => {
      visibleLimit = 18;
      renderScripts();
    });
    $("#" + id).addEventListener("change", () => {
      visibleLimit = 18;
      renderScripts();
    });
  });

  $("#resetFiltersBtn").addEventListener("click", () => {
    $("#scriptSearch").value = "";
    $("#filterGroup").value = "all";
    $("#filterSource").value = "all";
    $("#filterStatus").value = "all";
    $("#filterTone").value = "all";
    visibleLimit = 18;
    renderScripts();
  });

  // =========================================================================
  // DRAWER READER (SCRIPTS & MASTER CONCEPTS)
  // =========================================================================
  const drawerBackdrop = $("#drawerBackdrop");
  const openDrawer = () => {
    drawerBackdrop.classList.add("open");
    document.body.style.overflow = "hidden";
  };
  const closeDrawer = () => {
    drawerBackdrop.classList.remove("open");
    document.body.style.overflow = "";
  };
  $("#closeDrawerBtn").addEventListener("click", closeDrawer);
  drawerBackdrop.addEventListener("click", (e) => {
    if (e.target === drawerBackdrop) closeDrawer();
  });

  const openScriptDrawer = (assetId) => {
    const s = D.scripts.find((x) => x.id === assetId);
    if (!s) return;
    $("#drawerKicker").textContent = `${s.id} · ${s.group} · ${s.source} · ${s.approval}`;
    $("#drawerTitle").textContent = s.brief || s.product || s.id;

    $("#drawerBody").innerHTML = `
      <div class="meta-kv-grid">
        <div class="meta-kv"><span>Products in Focus</span><strong>${esc(s.product || "—")}</strong></div>
        <div class="meta-kv"><span>Status &amp; Approval</span><strong>${esc(s.status)} · ${esc(s.approval)}</strong></div>
        <div class="meta-kv"><span>Visual Format &amp; Tone</span><strong>${esc(s.format || "—")} · ${esc(s.tone || "—")}</strong></div>
        <div class="meta-kv"><span>Duration &amp; Aspect</span><strong>${esc(s.duration || "—")} · ${esc(s.aspect || "9:16")}</strong></div>
        <div class="meta-kv"><span>Planning Date</span><strong>${esc(s.date || "—")}</strong></div>
        <div class="meta-kv"><span>Nomenclature</span><strong style="font-family:var(--mono);font-size:0.74rem">${esc(s.nomen || "—")}</strong></div>
      </div>

      ${s.objective ? `<div class="script-block"><div class="script-block-label">Strategic Objective / One Idea</div><div class="script-body-pre">${esc(s.objective)}</div></div>` : ""}

      <div class="script-block">
        <div class="script-block-label">Hook</div>
        ${s.videoHook && s.videoHook !== s.hook ? `<p style="margin-bottom:8px"><strong>Video Hook:</strong> ${esc(s.videoHook)}</p>` : ""}
        <div class="script-body-pre">${esc(s.hook)}</div>
      </div>

      <div class="script-block" style="border-left:3px solid var(--accent)">
        <div class="script-block-label">Full Script Body</div>
        <div class="script-body-pre">${esc(s.body)}</div>
      </div>

      <div class="meta-kv-grid">
        <div class="meta-kv"><span>Call To Action (CTA)</span><strong>${esc(s.cta || "—")}</strong></div>
        <div class="meta-kv"><span>Transitions / B-Roll</span><strong>${esc(s.transitions || "—")}</strong></div>
        <div class="meta-kv"><span>Styling / Outfit</span><strong>${esc(s.styling || "—")}</strong></div>
        <div class="meta-kv"><span>Caption</span><strong>${esc(s.caption || "—")}</strong></div>
        <div class="meta-kv"><span>Target Audience</span><strong>${esc(s.audience || "—")}</strong></div>
        <div class="meta-kv"><span>Camera &amp; Framing</span><strong>${esc([s.camera, s.framing].filter(Boolean).join(" · ") || "—")}</strong></div>
      </div>

      <div style="display:flex;flex-wrap:wrap;gap:10px;padding-top:6px">
        ${s.docUrl ? `<a class="btn-primary btn-sm" href="${esc(s.docUrl)}" target="_blank" rel="noopener">Open Google Doc Script ↗</a>` : ""}
        ${s.refUrl ? `<a class="btn-secondary btn-sm" href="${esc(s.refUrl)}" target="_blank" rel="noopener">Reference Video ↗</a>` : ""}
        ${s.conceptId ? `<button class="btn-secondary btn-sm" id="jumpConceptBtn" type="button">View Parent Concept (${esc(s.conceptId)}) →</button>` : ""}
      </div>
    `;

    const jumpBtn = $("#jumpConceptBtn");
    if (jumpBtn) jumpBtn.addEventListener("click", () => openConceptDrawer(s.conceptId));
    openDrawer();
  };

  const openConceptDrawer = (cid) => {
    const c = D.concepts.find((x) => x.id === cid);
    if (!c) return;
    $("#drawerKicker").textContent = `MASTER CONCEPT · ${c.id} · ${c.parent} (${c.parentType})`;
    $("#drawerTitle").textContent = `${c.id} — ${c.product || c.focusType}`;

    $("#drawerBody").innerHTML = `
      <div class="meta-kv-grid">
        <div class="meta-kv"><span>Approval &amp; Approver</span><strong>${esc(c.approval)} · ${esc(c.approver)}</strong></div>
        <div class="meta-kv"><span>Linked Videos</span><strong>${c.linkedAssets.length} planned assets</strong></div>
        <div class="meta-kv"><span>Focus &amp; Effort</span><strong>${esc(c.focusType)} · ${esc(c.effort)}</strong></div>
        <div class="meta-kv"><span>Location &amp; Shoot Time</span><strong>${esc(c.location || "—")} ${c.shootTime ? "· " + esc(c.shootTime) : ""}</strong></div>
      </div>

      <div class="script-block"><div class="script-block-label">One Idea</div><div class="script-body-pre">${esc(c.oneIdea)}</div></div>
      <div class="script-block"><div class="script-block-label">Why Should Viewers Care?</div><div class="script-body-pre">${esc(c.whyCare)}</div></div>
      <div class="script-block"><div class="script-block-label">What We Are Communicating</div><div class="script-body-pre">${esc(c.communicating)}</div></div>
      <div class="script-block"><div class="script-block-label">What Change Should Happen?</div><div class="script-body-pre">${esc(c.whatChange)}</div></div>
      <div class="script-block"><div class="script-block-label">Concept Hooks</div><div class="script-body-pre">${esc(c.hooks)}</div></div>
      <div class="script-block" style="border-left:3px solid var(--accent)"><div class="script-block-label">Master Body Script</div><div class="script-body-pre">${esc(c.body)}</div></div>

      <div class="meta-kv-grid">
        <div class="meta-kv"><span>Transitions / B-Rolls</span><strong>${esc(c.transitions || "—")}</strong></div>
        <div class="meta-kv"><span>Target Audience</span><strong>${esc(c.audience || "—")}</strong></div>
        ${c.styling ? `<div class="meta-kv"><span>Styling / Outfit</span><strong>${esc(c.styling)}</strong></div>` : ""}
        ${c.props ? `<div class="meta-kv"><span>Props Information</span><strong>${esc(c.props)}</strong></div>` : ""}
      </div>

      <div class="script-block">
        <div class="script-block-label">Linked Asset Scripts (${c.linkedAssets.length}) — Click to Read</div>
        <div class="chip-row" style="padding-top:2px">
          ${c.linkedAssets.map((aid) => `<button class="pill" style="padding:4px 10px;font-family:var(--mono);font-size:0.72rem" data-jump-aid="${esc(aid)}" type="button">${esc(aid)}</button>`).join("")}
        </div>
      </div>

      <div style="display:flex;gap:10px">
        ${c.docUrl ? `<a class="btn-primary btn-sm" href="${esc(c.docUrl)}" target="_blank" rel="noopener">Open Concept Google Doc ↗</a>` : ""}
      </div>
    `;

    $("#drawerBody").querySelectorAll("[data-jump-aid]").forEach((btn) => {
      btn.addEventListener("click", () => openScriptDrawer(btn.dataset.jumpAid));
    });
    openDrawer();
  };

  // =========================================================================
  // SECTION 04: EDITORIAL LOOKBOOK & LIGHTBOX (26 PHOTOS)
  // =========================================================================
  const photoSeries = ["All", ...new Set(D.photos.map((p) => p.series))];
  let activePhotoSeries = "All";
  let currentPhotos = D.photos;
  let lightboxIdx = 0;

  const renderPhotoFilters = () => {
    $("#photoFilters").innerHTML = photoSeries
      .map((s) => {
        const cnt = s === "All" ? D.photos.length : D.photos.filter((p) => p.series === s).length;
        return `<button class="pill ${s === activePhotoSeries ? "active" : ""}" data-series="${esc(s)}" type="button">${esc(s)} (${cnt})</button>`;
      })
      .join("");
    $("#photoFilters").querySelectorAll(".pill").forEach((b) => {
      b.addEventListener("click", () => {
        activePhotoSeries = b.dataset.series;
        renderPhotoFilters();
        renderPhotos();
      });
    });
  };

  const renderPhotos = () => {
    currentPhotos = activePhotoSeries === "All" ? D.photos : D.photos.filter((p) => p.series === activePhotoSeries);
    $("#lookbookGrid").innerHTML = currentPhotos
      .map(
        (p, i) => `
      <figure class="lookbook-item" data-idx="${i}" tabindex="0" role="button" aria-label="View ${esc(p.title)}">
        <img src="${esc(p.src)}" alt="${esc(p.title)}" loading="lazy" />
        <figcaption class="lookbook-overlay">
          <span>${esc(p.series)}</span>
          <strong>${esc(p.title)}</strong>
        </figcaption>
      </figure>`
      )
      .join("");

    $("#lookbookGrid").querySelectorAll(".lookbook-item").forEach((el) => {
      const open = () => openLightbox(Number(el.dataset.idx));
      el.addEventListener("click", open);
      el.addEventListener("keydown", (e) => {
        if (e.key === "Enter" || e.key === " ") {
          e.preventDefault();
          open();
        }
      });
    });
  };

  const lightboxBackdrop = $("#lightboxBackdrop");
  const updateLightbox = () => {
    const p = currentPhotos[lightboxIdx];
    if (!p) return;
    $("#lightboxImg").src = p.src;
    $("#lightboxImg").alt = p.title;
    $("#lightboxTitle").textContent = `${p.title} (${lightboxIdx + 1}/${currentPhotos.length})`;
    $("#lightboxCaption").textContent = `${p.series} — ${p.caption}`;
  };
  const openLightbox = (i) => {
    lightboxIdx = i;
    updateLightbox();
    lightboxBackdrop.classList.add("open");
    document.body.style.overflow = "hidden";
  };
  const closeLightbox = () => {
    lightboxBackdrop.classList.remove("open");
    document.body.style.overflow = "";
  };
  $("#closeLightbox").addEventListener("click", closeLightbox);
  $("#lightboxPrev").addEventListener("click", () => {
    lightboxIdx = (lightboxIdx - 1 + currentPhotos.length) % currentPhotos.length;
    updateLightbox();
  });
  $("#lightboxNext").addEventListener("click", () => {
    lightboxIdx = (lightboxIdx + 1) % currentPhotos.length;
    updateLightbox();
  });
  lightboxBackdrop.addEventListener("click", (e) => {
    if (e.target === lightboxBackdrop) closeLightbox();
  });

  // =========================================================================
  // SECTION 05: CAPABILITIES, EXPERIENCE & EDUCATION
  // =========================================================================
  $("#capGrid").innerHTML = D.capabilities
    .map(
      (c) => `
    <div class="cap-card">
      <div class="cap-num">${esc(c.num)}</div>
      <h3>${esc(c.title)}</h3>
      <p>${esc(c.desc)}</p>
      <div class="chip-row">${c.skills.map((s) => `<span class="chip">${esc(s)}</span>`).join("")}</div>
    </div>`
    )
    .join("");

  $("#expTimeline").innerHTML = D.experience
    .map(
      (e, i) => `
    <article class="exp-card ${i === 0 ? "featured-exp" : ""}">
      <div class="exp-top">
        <div>
          <h3 class="exp-company">${esc(e.company)}</h3>
          <div class="exp-role">${esc(e.role)}</div>
        </div>
        <div style="text-align:right">
          <div class="exp-period">${esc(e.period)}</div>
          <div style="font-size:0.74rem;color:var(--ink-muted)">${esc(e.location)}</div>
        </div>
      </div>
      <p class="exp-summary">${esc(e.summary)}</p>
      <ul class="exp-bullets">
        ${e.highlights.map((h) => `<li>${esc(h)}</li>`).join("")}
      </ul>
      <div class="chip-row">${e.tags.map((t) => `<span class="chip">${esc(t)}</span>`).join("")}</div>
    </article>`
    )
    .join("");

  $("#eduStack").innerHTML =
    D.education
      .map(
        (ed) => `
      <div class="edu-card">
        <div class="mono" style="color:var(--accent);margin-bottom:5px">${esc(ed.period)}</div>
        <div class="edu-degree">${esc(ed.degree)}</div>
        <div class="edu-inst">${esc(ed.institution)}</div>
        <div class="edu-detail">${esc(ed.detail)}</div>
      </div>`
      )
      .join("") +
    `<div class="edu-card">
      <div class="mono" style="color:var(--accent);margin-bottom:6px">Languages &amp; Core Tools</div>
      <div class="chip-row" style="padding-top:2px">
        ${D.languages.map((l) => `<span class="badge badge-accent">${esc(l)}</span>`).join("")}
        <span class="chip">Saadaa DAM</span>
        <span class="chip">Canva</span>
        <span class="chip">VN Editor</span>
        <span class="chip">WordPress</span>
        <span class="chip">MS Office / Excel</span>
        <span class="chip">Meta Ads Library</span>
      </div>
    </div>`;

  // =========================================================================
  // COMMAND PALETTE (⌘K) & KEYBOARD SHORTCUTS
  // =========================================================================
  const cmdBackdrop = $("#cmdBackdrop");
  const cmdInput = $("#cmdInput");
  const cmdResults = $("#cmdResults");

  const renderCmd = (q = "") => {
    const term = q.trim().toLowerCase();
    const hits = [];

    D.reels.forEach((r) => {
      if (!term || `${r.title} ${r.assetId} ${r.campaign} ${r.product}`.toLowerCase().includes(term)) {
        hits.push({ kind: "REEL", title: r.title, sub: `${r.assetId} · ${r.campaign}`, action: () => openTheater(r.slug) });
      }
    });
    D.concepts.forEach((c) => {
      if (!term || `${c.id} ${c.parent} ${c.oneIdea} ${c.product}`.toLowerCase().includes(term)) {
        hits.push({ kind: "CONCEPT", title: `${c.id} — ${c.oneIdea.slice(0, 72)}`, sub: `${c.parent} · ${c.linkedAssets.length} videos`, action: () => openConceptDrawer(c.id) });
      }
    });
    D.scripts.forEach((s) => {
      if (!term || `${s.id} ${s.group} ${s.brief} ${s.hook} ${s.product} ${s.body}`.toLowerCase().includes(term)) {
        hits.push({ kind: "SCRIPT", title: `${s.id} — ${s.brief || s.product}`, sub: `${s.group} · ${s.format || s.tone}`, action: () => openScriptDrawer(s.id) });
      }
    });

    const top = hits.slice(0, 24);
    if (!top.length) {
      cmdResults.innerHTML = `<div style="padding:20px;text-align:center;color:var(--ink-muted);font-size:0.86rem">No matching reels, concepts, or scripts.</div>`;
      return;
    }

    cmdResults.innerHTML = top
      .map(
        (h, i) => `
      <button class="cmd-item" data-cmd-idx="${i}" type="button">
        <div style="min-width:0">
          <div style="font-size:0.86rem;font-weight:600;white-space:nowrap;overflow:hidden;text-overflow:ellipsis">${esc(h.title)}</div>
          <div style="font-size:0.75rem;color:var(--ink-muted)">${esc(h.sub)}</div>
        </div>
        <span class="badge ${h.kind === "REEL" ? "badge-accent" : h.kind === "CONCEPT" ? "badge-gold" : ""}">${h.kind}</span>
      </button>`
      )
      .join("");

    cmdResults.querySelectorAll(".cmd-item").forEach((b) => {
      b.addEventListener("click", () => {
        closeCmd();
        top[Number(b.dataset.cmdIdx)].action();
      });
    });
  };

  const openCmd = () => {
    cmdBackdrop.classList.add("open");
    document.body.style.overflow = "hidden";
    cmdInput.value = "";
    renderCmd("");
    setTimeout(() => cmdInput.focus(), 40);
  };
  const closeCmd = () => {
    cmdBackdrop.classList.remove("open");
    document.body.style.overflow = "";
  };

  $("#openCmdBtn").addEventListener("click", openCmd);
  $("#closeCmdBtn").addEventListener("click", closeCmd);
  cmdBackdrop.addEventListener("click", (e) => {
    if (e.target === cmdBackdrop) closeCmd();
  });
  cmdInput.addEventListener("input", () => renderCmd(cmdInput.value));

  document.addEventListener("keydown", (e) => {
    if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
      e.preventDefault();
      if (cmdBackdrop.classList.contains("open")) closeCmd();
      else openCmd();
    } else if (e.key === "Escape") {
      if (cmdBackdrop.classList.contains("open")) closeCmd();
      if (theaterBackdrop.classList.contains("open")) closeTheater();
      if (drawerBackdrop.classList.contains("open")) closeDrawer();
      if (lightboxBackdrop.classList.contains("open")) closeLightbox();
    } else if (lightboxBackdrop.classList.contains("open")) {
      if (e.key === "ArrowLeft") $("#lightboxPrev").click();
      if (e.key === "ArrowRight") $("#lightboxNext").click();
    }
  });

  // Initial renders
  renderReelFilters();
  renderReels();
  renderConceptFilters();
  renderConcepts();
  renderScripts();
  renderPhotoFilters();
  renderPhotos();
})();
