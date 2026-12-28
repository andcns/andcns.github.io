(function () {
  // Cloudflare Web Analytics
  if (!document.querySelector('script[data-cf-beacon]')) {
    const analytics = document.createElement('script');
    analytics.type = 'module';
    analytics.src = 'https://static.cloudflareinsights.com/beacon.min.js';
    analytics.dataset.cfBeacon = '{"token":"64a1c27a9a174abaadc57737e68e8820"}';
    document.head.appendChild(analytics);
  }
  const content = window.PORTFOLIO_CONTENT;
  const selectedGrid = document.querySelector("#selected-grid");
  const otherGrid = document.querySelector("#other-grid");
  const dialog = document.querySelector("#project-dialog");
  const closeButton = document.querySelector(".dialog-close");
  const dialogScroll = document.querySelector(".dialog-scroll");
  const menuButton = document.querySelector(".menu-toggle");
  const nav = document.querySelector("#site-nav");
  const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
  const assetPrefix = document.body.dataset.assetPrefix || ".";
  let closeTimer;

  function resolveImagePath(path) {
    return path.startsWith("./") ? `${assetPrefix}${path.slice(1)}` : path;
  }

  function zoomableMedia(path, title, className = "") {
    const imagePath = resolveImagePath(path);
    return `
      <button class="zoomable-image ${className}" type="button" data-zoom-src="${imagePath}" data-zoom-caption="${title}" aria-label="Enlarge ${title} image">
        <img src="${imagePath}" alt="${title}" loading="lazy" decoding="async" fetchpriority="low" />
        <span class="zoom-hint" aria-hidden="true">
          <svg viewBox="0 0 24 24" focusable="false">
            <circle cx="10.5" cy="10.5" r="6.5"></circle>
            <path d="M15.5 15.5 20 20"></path>
            <path d="M10.5 7.5v6M7.5 10.5h6"></path>
          </svg>
          <span>Zoom</span>
        </span>
      </button>`;
  }

  function projectMedia(project, className, zoomable = false) {
    if (project.image) {
      const imagePath = resolveImagePath(project.image);
      if (zoomable) return zoomableMedia(project.image, `${project.title} project preview`, className);
      return `<img src="${imagePath}" alt="${project.title} project preview" loading="lazy" decoding="async" />`;
    }

    return `
      <span class="pending-media ${className || ""}" aria-label="${project.imagePending}">
        <span class="pending-orbit"></span>
        <span class="technical-label">${project.imagePending}</span>
      </span>`;
  }

  function selectedCard(project, index) {
    const featuredClass = project.featured ? " selected-card-featured" : "";
    const wipClass = project.wip ? " is-wip" : "";
    const cardNumber = String(index + 1).padStart(2, "0");
    const ariaLabel = project.wip ? `${project.title} — case study in progress` : `Open ${project.title} case study`;
    const actionText = project.wip ? "Case study in progress" : "View case study ↗";
    const inner = `
        <span class="card-media">${projectMedia(project)}</span>
        <span class="card-shade"></span>
        <span class="card-number">${cardNumber}</span>
        <span class="card-copy">
          <span class="technical-label">${project.label}</span>
          <strong>${project.title}</strong>
          <span class="card-role">${project.role}</span>
        </span>
        <span class="card-open" aria-hidden="true">${actionText}</span>`;

    if (project.wip) {
      return `<button class="selected-card${featuredClass}${wipClass}" type="button" disabled aria-disabled="true" aria-label="${ariaLabel}">${inner}</button>`;
    }

    return `<a class="selected-card${featuredClass}" href="${assetPrefix}/projects/${project.slug}/" data-project="${project.slug}" aria-label="${ariaLabel}" style="color:inherit;text-decoration:none">${inner}</a>`;
  }

  function otherCard(project) {
    const images = project.images || (project.image ? [project.image] : []);
    const gallery = images
      .map((image, index) => zoomableMedia(image, `${project.title} — image ${index + 1}`))
      .join("");

    return `
      <article class="other-card">
        <div class="other-gallery">${gallery}</div>
        <div class="other-copy">
          <p class="technical-label">${project.label}</p>
          <h3>${project.title}</h3>
          <p>${project.contribution}</p>
        </div>
      </article>`;
  }

  function openProject(slug, updateHistory = true) {
    if (!content || !dialog || !dialogScroll) return;
    const project = content.selectedWork.find((item) => item.slug === slug);
    if (!project || project.wip) return;

    const host = dialog.querySelector(".dialog-content > .dialog-placeholder, .dialog-content > [class*=\"case-study-host\"]");
    if (host) { host.className = "dialog-placeholder"; host.replaceChildren(); }
    document.querySelector("#dialog-hero").innerHTML = projectMedia(project, "dialog-pending", true);
    document.querySelector("#dialog-label").textContent = project.label;
    document.querySelector("#dialog-title").textContent = project.title;
    document.querySelector("#dialog-summary").textContent = project.summary;
    document.querySelector("#dialog-meta").innerHTML = `
      <div><dt>Role</dt><dd>${project.role}</dd></div>
      <div><dt>Tools</dt><dd>${project.tools}</dd></div>
      <div><dt>Outcome</dt><dd>${project.outcome}</dd></div>`;

    window.clearTimeout(closeTimer);
    dialog.classList.remove("is-visible");
    dialogScroll.scrollTop = 0;

    if (!dialog.open) dialog.showModal();
    document.body.classList.add("dialog-open");

    requestAnimationFrame(() => {
      dialogScroll.scrollTop = 0;
      dialog.classList.add("is-visible");
    });

    if (updateHistory) {
      const url = new URL(window.location.href);
      url.searchParams.set("project", slug);
      history.pushState({ project: slug }, "", url);
    }
  }

  function closeProject(updateHistory = true) {
    if (!dialog || !dialogScroll || !dialog.open) return;

    dialog.classList.remove("is-visible");
    window.clearTimeout(closeTimer);
    closeTimer = window.setTimeout(() => {
      if (dialog.open) dialog.close();
      document.body.classList.remove("dialog-open");
      dialogScroll.scrollTop = 0;
      // Release detached media and iframes instead of retaining the previous case study.
      dialog.querySelectorAll("video").forEach(video => video.pause());
      document.querySelector("#dialog-hero")?.replaceChildren();
      const host = dialog.querySelector(".dialog-content > .dialog-placeholder, .dialog-content > [class*=\"case-study-host\"]");
      if (host) { host.className = "dialog-placeholder"; host.replaceChildren(); }
    }, reducedMotion.matches ? 0 : 500);

    if (updateHistory) {
      const url = new URL(window.location.href);
      url.searchParams.delete("project");
      if (history.state && history.state.project) history.back();
      else history.replaceState({}, "", url);
    }
  }

  if (selectedGrid && content) {
    if (!selectedGrid.children.length) selectedGrid.innerHTML = content.selectedWork.map(selectedCard).join("");
    selectedGrid.addEventListener("click", (event) => {
      const card = event.target.closest("[data-project]");
      if (card && dialog && typeof dialog.showModal === "function" && !event.defaultPrevented && event.button === 0 && !event.ctrlKey && !event.metaKey && !event.shiftKey && !event.altKey) {
        event.preventDefault();
        openProject(card.dataset.project);
      }
    });
  }

  if (otherGrid && content) otherGrid.innerHTML = content.otherWork.map(otherCard).join("");

  if (dialog && closeButton) {
    closeButton.addEventListener("click", () => closeProject());
    dialog.addEventListener("click", (event) => { if (event.target === dialog) closeProject(); });
    dialog.addEventListener("cancel", (event) => { event.preventDefault(); closeProject(); });
    window.addEventListener("popstate", () => {
      const project = new URL(window.location.href).searchParams.get("project");
      project ? openProject(project, false) : closeProject(false);
    });
    const requestedProject = new URL(window.location.href).searchParams.get("project");
    if (requestedProject && typeof dialog.showModal === "function") openProject(requestedProject, false);
  }

  if (menuButton && nav) {
    menuButton.closest(".site-header")?.classList.add("nav-enhanced");
    menuButton.addEventListener("click", () => {
      const open = menuButton.getAttribute("aria-expanded") === "true";
      menuButton.setAttribute("aria-expanded", String(!open));
      nav.classList.toggle("site-nav-open", !open);
    });
    document.addEventListener("keydown", (event) => {
      if (event.key === "Escape" && menuButton.getAttribute("aria-expanded") === "true") {
        menuButton.setAttribute("aria-expanded", "false");
        nav.classList.remove("site-nav-open");
        menuButton.focus();
      }
    });
    nav.addEventListener("click", () => {
      menuButton.setAttribute("aria-expanded", "false");
      nav.classList.remove("site-nav-open");
    });
  }

  // Native video sources must be available as soon as the user presses Play.
  // No preloading of large files; give a direct link if a browser cannot decode or load a clip.
  document.addEventListener("error", event => {
    const video = event.target instanceof HTMLVideoElement ? event.target :
      event.target instanceof HTMLSourceElement ? event.target.closest("video") : null;
    if (!video || !video.isConnected || video.dataset.fallbackShown) return;
    const source = video.currentSrc || video.getAttribute("src") || video.querySelector("source")?.getAttribute("src");
    if (!source) return;
    video.dataset.fallbackShown = "true";
    const link = document.createElement("a");
    link.className = "media-fallback";
    link.href = source;
    link.target = "_blank";
    link.rel = "noopener";
    link.textContent = "Video unavailable in this player — open the MP4 directly ↗";
    if (video.parentElement?.id === "dialog-hero") {
      link.style.position = "absolute"; link.style.bottom = "8px"; link.style.left = "8px";
      link.style.background = "#090b10"; link.style.zIndex = "3";
    }
    video.after(link);
  }, true);
  document.addEventListener("visibilitychange", () => {
    if (document.hidden) document.querySelectorAll("video").forEach(video => video.pause());
  });

  // Lightweight pages (About / Current Project) do not need a dialog/lightbox tree.
  // Only initialise the lightbox when zoomable media is actually present.
  // Project galleries are injected after this script runs. Keep delegated image viewing available.


  const zoomIcon = '<svg viewBox="0 0 24 24" focusable="false" aria-hidden="true"><circle cx="10.5" cy="10.5" r="6.5"></circle><path d="M15.5 15.5 20 20"></path></svg>';
  function refreshZoomIcons() {
    document.querySelectorAll(".zoom-hint").forEach(hint => {
      if (hint.dataset.iconOnly === "true") return;
      hint.dataset.iconOnly = "true";
      hint.innerHTML = zoomIcon;
      hint.setAttribute("aria-hidden", "true");
    });
  }
  if (!dialog && !document.querySelector("[data-zoom-src]")) return;
  refreshZoomIcons();
  if (dialog) new MutationObserver(refreshZoomIcons).observe(dialog, { childList: true, subtree: true });
  const lightbox = document.createElement("dialog");
  lightbox.className = "image-lightbox";
  lightbox.setAttribute("aria-label", "Expanded project image");
  lightbox.innerHTML = `
    <button class="lightbox-close" type="button" aria-label="Close expanded image">Close <span aria-hidden="true">×</span></button>
    <figure class="lightbox-figure">
      <img alt="" decoding="async" />
      <figcaption></figcaption>
    </figure>`;
  document.body.append(lightbox);

  const lightboxImage = lightbox.querySelector("img");
  const lightboxCaption = lightbox.querySelector("figcaption");
  const lightboxClose = lightbox.querySelector(".lightbox-close");
  let lightboxTimer;

  function openLightbox(source, caption) {
    window.clearTimeout(lightboxTimer);
    lightboxImage.src = source;
    lightboxImage.alt = caption;
    lightboxCaption.textContent = caption;
    if (!lightbox.open) lightbox.showModal();
    document.body.classList.add("lightbox-open");
    requestAnimationFrame(() => lightbox.classList.add("is-visible"));
  }

  function closeLightbox() {
    if (!lightbox.open) return;
    lightbox.classList.remove("is-visible");
    window.clearTimeout(lightboxTimer);
    lightboxTimer = window.setTimeout(() => {
      lightbox.close();
      lightboxImage.removeAttribute("src");
      document.body.classList.remove("lightbox-open");
    }, reducedMotion.matches ? 0 : 260);
  }

  document.addEventListener("click", (event) => {
    const zoomTarget = event.target.closest("[data-zoom-src]");
    if (zoomTarget && typeof lightbox.showModal !== "function") { window.location.assign(zoomTarget.dataset.zoomSrc); return; }
    if (zoomTarget) { event.preventDefault(); openLightbox(zoomTarget.dataset.zoomSrc, zoomTarget.dataset.zoomCaption || "Expanded project image"); }
  });
  lightboxClose.addEventListener("click", closeLightbox);
  lightbox.addEventListener("click", (event) => { if (event.target === lightbox) closeLightbox(); });
  lightbox.addEventListener("cancel", (event) => { event.preventDefault(); closeLightbox(); });
})();