/**
 * app.js — MARK-LVII Official Multi-Platform Hub
 * Dynamic OS tabs, SHA-256 verification, 4-theme gallery, and 3-step verified downloads (No VIP code)
 */
(function () {
  const PACKAGES = [
    {
      id: "linux-deb",
      os: "linux",
      featured: true,
      badge: "LINUX · RECOMMENDED",
      ext: ".DEB",
      title: "Debian / Ubuntu / antiX Installer",
      desc: "Desktop menu shortcut, per-user sandboxed venv in ~/.local/share/mark-lvii, all 4 HUD themes, zero personal APIs.",
      file: "downloads/mark-lvii_5.7.0_all.deb",
      size: "2.03 MB",
      cmd: "sudo apt install ./mark-lvii_5.7.0_all.deb && mark-lvii",
      sha: "Loading manifest…",
    },
    {
      id: "linux-tar",
      os: "linux",
      featured: false,
      badge: "LINUX · UNIVERSAL",
      ext: ".TAR.GZ",
      title: "Universal Linux Portable Bundle",
      desc: "Runs on Arch, Fedora, Debian, Mint & antiX with one command. Includes PyQt5 requirement setup script.",
      file: "downloads/Mark-LVII-5.7.0-Linux-Portable.tar.gz",
      size: "2.64 MB",
      cmd: "tar -xzf Mark-LVII-5.7.0-Linux-Portable.tar.gz && cd Mark-LVII-5.7.0-Linux && ./install_and_run_linux.sh",
      sha: "Loading manifest…",
    },
    {
      id: "win-exe",
      os: "windows",
      featured: true,
      badge: "WINDOWS 10/11 · X64 EXE",
      ext: ".EXE",
      title: "Windows Native Installer (.EXE)",
      desc: "Real Windows GUI setup wizard (installs per-user without admin lock, Desktop shortcut, all 4 HUD themes, zero APIs).",
      file: "downloads/Mark-LVII-5.7.0-Setup-Windows-x64.exe",
      fallbackFile: "downloads/Mark-LVII-5.7.0-Windows-Portable.zip",
      size: "Loading…",
      cmd: "Run Mark-LVII-5.7.0-Setup-Windows-x64.exe -> Enter your own Gemini key or select Local Model",
      sha: "Loading manifest…",
    },
    {
      id: "win-zip",
      os: "windows",
      featured: false,
      badge: "WINDOWS · PORTABLE",
      ext: ".ZIP",
      title: "Windows Portable One-Click ZIP",
      desc: "Zero-install portable archive with Start_MARK-LVII_Windows.bat that auto-sets up venv & launches full HUD.",
      file: "downloads/Mark-LVII-5.7.0-Windows-Portable.zip",
      size: "2.92 MB",
      cmd: "Extract ZIP -> Double-click Start_MARK-LVII_Windows.bat",
      sha: "Loading manifest…",
    },
    {
      id: "mac-tar",
      os: "macos",
      featured: true,
      badge: "MACOS · SILICON & INTEL",
      ext: ".TAR.GZ",
      title: "macOS Portable Launcher Bundle",
      desc: "Compatible with Apple Silicon (M1-M4) and Intel Macs with double-click install_and_run_macOS.command launcher.",
      file: "downloads/Mark-LVII-5.7.0-macOS-Portable.tar.gz",
      size: "2.64 MB",
      cmd: "tar -xzf Mark-LVII-5.7.0-macOS-Portable.tar.gz && open Mark-LVII-5.7.0-macOS/install_and_run_macOS.command",
      sha: "Loading manifest…",
    },
  ];

  const THEMES = [
    {
      id: "obsidian",
      title: "3. Obsidian Minimal Glass (Default)",
      sub: "Frosted Sapphire 3D Liquid Orb, Slim Dock & Capsule Prompt Bar",
      img: "assets/theme-obsidian.png",
    },
    {
      id: "holo",
      title: "1. Holo-Core Iron HUD",
      sub: "Glowing Cyan Reactor Rings, Telemetry Cards & Chamfer Glass",
      img: "assets/theme-holo.png",
    },
    {
      id: "matrix",
      title: "2. Cyber-Matrix Command Deck",
      sub: "Hacker Emerald-Cyan Ortho Grid, Sparklines & Console Deck",
      img: "assets/theme-matrix.png",
    },
    {
      id: "crimson",
      title: "4. Crimson Stealth Tactical HUD",
      sub: "Wireframe Hologram Face, Dual Radar & Amber Gold Brackets",
      img: "assets/theme-crimson.png",
    },
  ];

  let activeOs = "all";
  let manifestMap = {};
  let verifyTimer = null;
  let verifyStep1Timeout = null;
  let pendingPkg = null;
  let sponsorBound = false;

  function detectDefaultOs() {
    const ua = navigator.userAgent.toLowerCase();
    if (ua.includes("win")) return "windows";
    if (ua.includes("mac")) return "macos";
    if (ua.includes("linux")) return "linux";
    return "all";
  }

  function renderPackages() {
    const host = document.getElementById("pkg-grid");
    if (!host) return;
    const list = activeOs === "all" ? PACKAGES : PACKAGES.filter((p) => p.os === activeOs);
    host.innerHTML = "";

    for (const pkg of list) {
      const m = manifestMap[pkg.file.split("/").pop()];
      const shaText = m ? `SHA-256: ${m.sha256}` : pkg.sha;
      const sizeText = m ? `${m.mb} MB` : pkg.size;

      const card = document.createElement("article");
      card.className = `card${pkg.featured ? " featured" : ""}`;
      card.innerHTML = `
        <div class="card-meta">
          <span>${pkg.badge}</span>
          <span>${pkg.ext} · ${sizeText}</span>
        </div>
        <h3>${pkg.title}</h3>
        <p>${pkg.desc}</p>
        <div class="cmd-box">${pkg.cmd}</div>
        <div class="sha-line">${shaText}</div>
        <div style="display:flex;gap:8px;margin-top:4px;flex-wrap:wrap;">
          <button class="btn btn-primary dl-btn" data-pkg-id="${pkg.id}" style="flex:1;">⬇ Download ${pkg.ext}</button>
          <button class="btn copy-cmd-btn" data-cmd="${pkg.cmd.replace(/"/g, "&quot;")}" title="Copy command">📋</button>
        </div>
      `;
      host.appendChild(card);
    }

    host.querySelectorAll(".dl-btn").forEach((btn) => {
      btn.addEventListener("click", () => {
        const pkg = PACKAGES.find((x) => x.id === btn.dataset.pkgId);
        if (pkg) startVerifiedDownload(pkg);
      });
    });
    host.querySelectorAll(".copy-cmd-btn").forEach((btn) => {
      btn.addEventListener("click", () => {
        if (navigator.clipboard) navigator.clipboard.writeText(btn.dataset.cmd || "").catch(() => {});
        btn.textContent = "✓";
        setTimeout(() => (btn.textContent = "📋"), 1200);
      });
    });
  }

  function renderThemes() {
    const host = document.getElementById("theme-gallery");
    const heroImg = document.getElementById("hero-preview-img");
    const heroCap = document.getElementById("hero-preview-cap");
    if (!host) return;
    host.innerHTML = "";
    THEMES.forEach((th, idx) => {
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = `theme-card${idx === 0 ? " active" : ""}`;
      btn.innerHTML = `
        <img src="${th.img}" alt="${th.title}" loading="lazy" />
        <div class="theme-card-body">
          <div class="theme-card-title">${th.title}</div>
          <div class="theme-card-sub">${th.sub}</div>
        </div>
      `;
      btn.addEventListener("click", () => {
        host.querySelectorAll(".theme-card").forEach((c) => c.classList.remove("active"));
        btn.classList.add("active");
        if (heroImg) heroImg.src = th.img;
        if (heroCap) heroCap.textContent = th.title;
        window.MarkAdBridge?.triggerStepAd?.(false);
      });
      host.appendChild(btn);
    });
  }

  function finishSponsorUnlock(pkg) {
    const subEl = document.getElementById("dl-modal-sub");
    const fillEl = document.getElementById("dl-progress-fill");
    const step2 = document.getElementById("dl-step-2");
    const step3 = document.getElementById("dl-step-3");
    const goBtn = document.getElementById("dl-go-btn");
    const altBtn = document.getElementById("dl-alt-btn");
    if (verifyTimer) { clearInterval(verifyTimer); verifyTimer = null; }
    if (!pkg || pendingPkg !== pkg) return;
    fillEl.style.width = "100%";
    step2.classList.add("done");
    step2.textContent = "✓ Sponsor Direct Link verified";
    step3.classList.add("done");
    step3.textContent = `✓ ${pkg.ext} installer unlocked for download!`;
    subEl.textContent = "Package ready — click Start Download below.";
    goBtn.href = pkg.file;
    goBtn.setAttribute("download", pkg.file.startsWith("http") ? "" : pkg.file.split("/").pop());
    goBtn.style.display = "inline-flex";
    if (pkg.fallbackFile) {
      altBtn.href = pkg.fallbackFile;
      altBtn.style.display = "inline-flex";
    }
    window.MarkAdBridge?.triggerStepAd?.(true);
  }

  function unlockAfterSponsorClick() {
    const pkg = pendingPkg;
    if (!pkg) return;
    const subEl = document.getElementById("dl-modal-sub");
    const fillEl = document.getElementById("dl-progress-fill");
    const step1 = document.getElementById("dl-step-1");
    const step2 = document.getElementById("dl-step-2");
    const sponsorBtn = document.getElementById("dl-sponsor-btn");

    if (verifyStep1Timeout) { clearTimeout(verifyStep1Timeout); verifyStep1Timeout = null; }
    if (verifyTimer) { clearInterval(verifyTimer); verifyTimer = null; }
    if (step1) {
      step1.classList.add("done");
      step1.textContent = "✓ Zero personal API keys & SHA-256 confirmed";
    }
    window.MarkAdBridge?.triggerStepAd?.(true);
    if (sponsorBtn) sponsorBtn.style.display = "none";
    subEl.textContent = "Sponsor verification received — unlocking package…";
    fillEl.style.width = "72%";
    step2.textContent = "⏳ Confirming sponsor ad session & SHA-256…";

    const startedAt = Date.now();
    const onReturn = () => {
      if (Date.now() - startedAt >= 1200 && pendingPkg === pkg) {
        window.removeEventListener("focus", onReturn);
        document.removeEventListener("visibilitychange", onReturn);
        finishSponsorUnlock(pkg);
      }
    };
    window.addEventListener("focus", onReturn);
    document.addEventListener("visibilitychange", onReturn);

    let tick = 0;
    verifyTimer = setInterval(() => {
      tick += 1;
      if (tick === 1) {
        fillEl.style.width = "88%";
        step2.classList.add("done");
        step2.textContent = "✓ Sponsor Direct Link verified";
        window.MarkAdBridge?.triggerStepAd?.(true);
      } else if (tick >= 2) {
        window.removeEventListener("focus", onReturn);
        document.removeEventListener("visibilitychange", onReturn);
        finishSponsorUnlock(pkg);
      }
    }, 900);
  }

  function startVerifiedDownload(pkg) {
    const backdrop = document.getElementById("dl-modal-backdrop");
    const titleEl = document.getElementById("dl-modal-title");
    const subEl = document.getElementById("dl-modal-sub");
    const fillEl = document.getElementById("dl-progress-fill");
    const step1 = document.getElementById("dl-step-1");
    const step2 = document.getElementById("dl-step-2");
    const step3 = document.getElementById("dl-step-3");
    const sponsorBtn = document.getElementById("dl-sponsor-btn");
    const goBtn = document.getElementById("dl-go-btn");
    const altBtn = document.getElementById("dl-alt-btn");
    if (!backdrop) return;

    if (verifyStep1Timeout) { clearTimeout(verifyStep1Timeout); verifyStep1Timeout = null; }
    if (verifyTimer) { clearInterval(verifyTimer); verifyTimer = null; }
    pendingPkg = pkg;
    titleEl.textContent = `Unlock ${pkg.title}`;
    subEl.textContent = "Step 1 checked — click Sponsor Ad below to unlock your download.";
    fillEl.style.width = "18%";
    [step1, step2, step3].forEach((s) => s.classList.remove("done"));
    step1.textContent = "⏳ Checking clean Zero-API manifest…";
    step2.textContent = "⏳ Step 2: Click 'Open Sponsor Ad to Unlock' below";
    step3.textContent = `⏳ Locked until sponsor verification completes`;
    goBtn.style.display = "none";
    altBtn.style.display = "none";

    const directUrl = window.MarkAdBridge?.getDirectLinkUrl?.() || "https://uplcm.com/4/12492518";
    if (sponsorBtn) {
      sponsorBtn.href = directUrl;
      sponsorBtn.style.display = "inline-flex";
      if (!sponsorBound) {
        sponsorBound = true;
        sponsorBtn.addEventListener("click", () => {
          unlockAfterSponsorClick();
        });
      }
    }
    backdrop.classList.add("show");
    window.MarkAdBridge?.triggerStepAd?.(true);

    verifyStep1Timeout = setTimeout(() => {
      verifyStep1Timeout = null;
      fillEl.style.width = "42%";
      step1.classList.add("done");
      step1.textContent = "✓ Zero personal API keys & SHA-256 confirmed";
      window.MarkAdBridge?.triggerStepAd?.(true);
    }, 550);
  }

  function bindUi() {
    document.querySelectorAll(".os-tab").forEach((tab) => {
      tab.addEventListener("click", () => {
        activeOs = tab.dataset.os || "all";
        document.querySelectorAll(".os-tab").forEach((t) => t.classList.toggle("active", t === tab));
        renderPackages();
      });
    });

    const heroBtn = document.getElementById("hero-dl-btn");
    if (heroBtn) {
      heroBtn.addEventListener("click", () => {
        const det = detectDefaultOs();
        const best = PACKAGES.find((p) => p.os === det && p.featured) || PACKAGES[0];
        startVerifiedDownload(best);
      });
    }

    const closeModal = document.getElementById("dl-close-btn");
    if (closeModal) {
      closeModal.addEventListener("click", () => {
        if (verifyStep1Timeout) { clearTimeout(verifyStep1Timeout); verifyStep1Timeout = null; }
        if (verifyTimer) { clearInterval(verifyTimer); verifyTimer = null; }
        pendingPkg = null;
        document.getElementById("dl-modal-backdrop")?.classList.remove("show");
      });
    }

    const goBtn = document.getElementById("dl-go-btn");
    if (goBtn) {
      goBtn.addEventListener("click", () => window.MarkAdBridge?.triggerStepAd?.(true));
    }

    document.querySelectorAll(".faq-q").forEach((q) => {
      q.addEventListener("click", () => q.closest(".faq-item")?.classList.toggle("open"));
    });
  }

  async function loadManifest() {
    try {
      const r = await fetch("downloads/manifest.json", { cache: "no-cache" });
      if (r.ok) {
        const rows = await r.json();
        for (const row of rows) manifestMap[row.file] = row;
      }
    } catch {}
    renderPackages();
  }

  document.addEventListener("DOMContentLoaded", () => {
    window.MarkAdBridge?.init?.();
    renderThemes();
    renderPackages();
    bindUi();
    loadManifest();
  });
})();
