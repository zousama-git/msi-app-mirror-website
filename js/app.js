/**
 * MSI App Mirror Website Configuration
 * Update feedbackUrl when your Google Form or contact email is ready.
 */
const SITE_CONFIG = {
  githubRepo: "zousama-git/msi-app-mirror",
  fallbackVersion: "v0.8.0",
  fallbackDownloadUrl: "https://github.com/zousama-git/msi-app-mirror/releases/latest",
  releasesPageUrl: "https://github.com/zousama-git/msi-app-mirror/releases",
  feedbackUrl: "", // e.g. "https://forms.gle/your-form-id" or "mailto:you@example.com"
};

(function initMsiMirrorSite() {
  const $ = (id) => document.getElementById(id);

  function showToast(msg, durationMs = 4200) {
    const toast = $("siteToast");
    if (!toast) return;
    toast.textContent = msg;
    toast.classList.remove("hidden");
    clearTimeout(showToast._timer);
    showToast._timer = setTimeout(() => toast.classList.add("hidden"), durationMs);
  }

  // 1. Mobile navigation toggle
  const navBurger = $("navBurger");
  const navLinks = $("navLinks");
  if (navBurger && navLinks) {
    navBurger.addEventListener("click", () => {
      const open = navLinks.classList.toggle("open");
      navBurger.setAttribute("aria-expanded", String(open));
    });
    navLinks.querySelectorAll("a").forEach((link) => {
      link.addEventListener("click", () => {
        navLinks.classList.remove("open");
        navBurger.setAttribute("aria-expanded", "false");
      });
    });
  }

  // 2. Interactive showcase media tabs
  const mediaTabs = document.querySelectorAll("[data-media-tab]");
  const mediaPanels = document.querySelectorAll("[data-media-panel]");
  const showcaseVideo = $("showcaseVideo");

  mediaTabs.forEach((tab) => {
    tab.addEventListener("click", () => {
      const target = tab.getAttribute("data-media-tab");
      mediaTabs.forEach((t) => {
        const active = t === tab;
        t.classList.toggle("active", active);
        t.setAttribute("aria-selected", String(active));
      });
      mediaPanels.forEach((panel) => {
        const active = panel.getAttribute("data-media-panel") === target;
        panel.classList.toggle("active", active);
      });
      if (showcaseVideo && target !== "gameplay" && !showcaseVideo.paused) {
        showcaseVideo.pause();
      }
    });
  });

  // 3. Automatic placeholder fallback if any media file is missing/removed
  document.querySelectorAll(".media-slot").forEach((slot) => {
    const placeholder = slot.querySelector(".media-placeholder");
    const img = slot.querySelector("img");
    const video = slot.querySelector("video");

    const revealPlaceholder = () => {
      if (img) img.classList.add("hidden");
      if (video) video.classList.add("hidden");
      if (placeholder) placeholder.classList.remove("hidden");
    };

    if (img) {
      img.addEventListener("error", revealPlaceholder);
      if (img.complete && img.naturalWidth === 0) {
        revealPlaceholder();
      }
    }
    if (video) {
      const source = video.querySelector("source");
      if (source) {
        source.addEventListener("error", revealPlaceholder);
      }
      video.addEventListener("error", revealPlaceholder);
    }
  });

  // 4. Screenshot Lightbox
  const lightbox = $("lightbox");
  const lightboxImg = $("lightboxImg");
  const lightboxClose = $("lightboxClose");

  function openLightbox(src, alt) {
    if (!lightbox || !lightboxImg || !src) return;
    lightboxImg.src = src;
    lightboxImg.alt = alt || "MSI App Mirror screenshot";
    lightbox.classList.remove("hidden");
  }

  function closeLightbox() {
    if (!lightbox || !lightboxImg) return;
    lightbox.classList.add("hidden");
    lightboxImg.src = "";
  }

  document.querySelectorAll(".zoomable-img").forEach((img) => {
    img.addEventListener("click", () => openLightbox(img.src, img.alt));
  });

  document.querySelectorAll("[data-zoom-src]").forEach((btn) => {
    btn.addEventListener("click", () => {
      openLightbox(btn.getAttribute("data-zoom-src"), "MSI App Mirror preview");
    });
  });

  if (lightboxClose) lightboxClose.addEventListener("click", closeLightbox);
  if (lightbox) {
    lightbox.addEventListener("click", (e) => {
      if (e.target === lightbox) closeLightbox();
    });
  }
  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape") closeLightbox();
  });

  // 5. Beta Feedback CTA
  const feedbackBtn = $("feedbackCtaBtn");
  const feedbackHint = $("feedbackStatusHint");
  if (feedbackBtn) {
    if (SITE_CONFIG.feedbackUrl) {
      feedbackBtn.href = SITE_CONFIG.feedbackUrl;
      if (!SITE_CONFIG.feedbackUrl.startsWith("mailto:")) {
        feedbackBtn.target = "_blank";
        feedbackBtn.rel = "noopener noreferrer";
      }
      if (feedbackHint) {
        feedbackHint.textContent = "Opens the official beta feedback form";
      }
    } else {
      feedbackBtn.addEventListener("click", (e) => {
        e.preventDefault();
        showToast("Feedback link placeholder: set SITE_CONFIG.feedbackUrl in js/app.js when ready.");
      });
    }
  }

  // 6. GitHub Releases Auto-Resolver (.exe installer priority)
  function formatBytesToMb(bytes) {
    if (!bytes || bytes <= 0) return "";
    return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
  }

  function applyReleaseData(release) {
    if (!release || !release.tag_name) return;
    const versionTag = release.tag_name;
    const assets = Array.isArray(release.assets) ? release.assets : [];

    // Prefer Windows .exe installer, then .msi, then .zip, else release page
    const exeAsset =
      assets.find((a) => /\.exe$/i.test(a.name)) ||
      assets.find((a) => /\.msi$/i.test(a.name)) ||
      assets.find((a) => /\.zip$/i.test(a.name));

    const downloadUrl = exeAsset ? exeAsset.browser_download_url : (release.html_url || SITE_CONFIG.fallbackDownloadUrl);
    const sizeText = exeAsset ? formatBytesToMb(exeAsset.size) : "";
    const dateStr = release.published_at
      ? new Date(release.published_at).toLocaleDateString(undefined, { year: "numeric", month: "short", day: "numeric" })
      : "";

    document.querySelectorAll("[data-download-cta]").forEach((el) => {
      el.href = downloadUrl;
    });
    document.querySelectorAll("[data-version-badge]").forEach((el) => {
      el.textContent = release.prerelease ? `${versionTag} BETA` : versionTag;
    });
    document.querySelectorAll("[data-version-text]").forEach((el) => {
      el.textContent = versionTag;
    });

    const heroStatus = $("heroReleaseStatus");
    if (heroStatus) {
      heroStatus.textContent = `${versionTag} ${release.prerelease ? "Testing" : "Latest"} Build Available \u2022 Windows 10 / 11 (x64)`;
    }

    const heroTitle = $("heroDownloadTitle");
    const heroMeta = $("heroDownloadMeta");
    if (heroTitle && exeAsset) {
      heroTitle.textContent = `Download ${exeAsset.name}`;
    }
    if (heroMeta) {
      const parts = [versionTag, "Windows 10/11 x64"];
      if (sizeText) parts.push(sizeText);
      heroMeta.textContent = parts.join(" \u2022 ");
    }

    const releaseDateText = $("releaseDateText");
    if (releaseDateText && dateStr) {
      releaseDateText.textContent = `Published ${dateStr}`;
    }
  }

  async function resolveLatestRelease() {
    const baseApi = `https://api.github.com/repos/${SITE_CONFIG.githubRepo}`;
    try {
      let res = await fetch(`${baseApi}/releases/latest`, {
        headers: { Accept: "application/vnd.github+json" },
      });
      if (res.ok) {
        applyReleaseData(await res.json());
        return;
      }
      // If latest isn't published (e.g. only prerelease exists), check /releases
      res = await fetch(`${baseApi}/releases?per_page=1`, {
        headers: { Accept: "application/vnd.github+json" },
      });
      if (res.ok) {
        const list = await res.json();
        if (Array.isArray(list) && list.length > 0) {
          applyReleaseData(list[0]);
        }
      }
    } catch {
      // Offline or rate-limited: graceful fallback links already wired to /releases/latest
    }
  }

  resolveLatestRelease();
})();
