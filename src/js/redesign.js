(() => {
  const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const listenForMediaChange = (mediaQuery, listener) => {
    if (typeof mediaQuery.addEventListener === 'function') {
      mediaQuery.addEventListener('change', listener);
    } else if (typeof mediaQuery.addListener === 'function') {
      mediaQuery.addListener(listener);
    }
  };

  // Loading: a raposa termina de ser desenhada, os olhos se recolhem e o contorno da cabeça
  // cresce como um portal até sair da tela, revelando o site por dentro.
  const LOADER_MAX_WAIT = 4000;
  const LOADER_HOLD_MS = 100;
  const PORTAL_PRESS_MS = 240;
  const PORTAL_ZOOM_MS = 760;
  const PORTAL_STEPS = 60;

  // Metade direita do contorno no viewBox 120x120 (x a partir do centro), igual ao SVG do logo.
  const FOX_OUTER = [[14.1, 31.3], [43.8, 2], [43.8, 56.2], [49.2, 67], [11.6, 104.2], [7.2, 113], [0, 118.2]];
  const FOX_INNER = [[17.2, 38.8], [35.9, 20.4], [35.9, 58], [39.9, 65.7], [5.9, 99.3], [4.2, 106.8], [0, 106.8]];
  const FOX_CENTER_Y = 64;
  const FOX_INNER_RADIUS = 24;

  const wait = (ms) => new Promise((resolve) => { window.setTimeout(resolve, ms); });
  const mirrorHalf = (half) => [...half, ...half.slice(0, -1).reverse().map(([x, y]) => [-x, y])];

  function whenHeroImageReady() {
    const image = document.querySelector('.hero-portrait__image');
    if (!image || typeof image.decode !== 'function') return Promise.resolve();
    return image.decode().catch(() => {});
  }

  // Animar enquanto a página ainda está montando engasga: espera alguns quadros seguidos sem
  // travar (com limite, para nunca segurar o visitante).
  function whenFramesSettle() {
    const settled = new Promise((resolve) => {
      let previous = performance.now();
      let smoothFrames = 0;
      const check = (now) => {
        smoothFrames = now - previous < 45 ? smoothFrames + 1 : 0;
        previous = now;
        if (smoothFrames >= 4) resolve();
        else window.requestAnimationFrame(check);
      };
      window.requestAnimationFrame(check);
    });
    return Promise.race([settled, wait(700)]);
  }

  function playPortal(loader) {
    const mark = loader.querySelector('.loader__mark');
    const box = mark.getBoundingClientRect();
    const unit = box.width / 120;
    const originX = box.left + (60 * unit);
    const originY = box.top + (FOX_CENTER_Y * unit);
    const { clientWidth, clientHeight } = loader;
    const farthest = Math.hypot(
      Math.max(originX, clientWidth - originX),
      Math.max(originY, clientHeight - originY)
    );
    const endScale = (farthest * 1.1) / (FOX_INNER_RADIUS * unit);
    const pressScale = 0.92;

    const inner = mirrorHalf(FOX_INNER);
    const outer = mirrorHalf(FOX_OUTER);
    // O traço engrossa mais devagar que a abertura, senão viraria um clarão na tela.
    const contour = (scale, offset) => inner.map(([x, y], index) => {
      const weight = (scale <= 1 ? scale : scale ** 0.55) * offset;
      const px = originX + (((x * scale) + ((outer[index][0] - x) * weight)) * unit);
      const py = originY + ((((y - FOX_CENTER_Y) * scale) + ((outer[index][1] - y) * weight)) * unit);
      return `${px.toFixed(1)}px ${py.toFixed(1)}px`;
    });
    const loop = (points) => [...points, points[0]].join(', ');
    const screen = `0px 0px, ${clientWidth}px 0px, ${clientWidth}px ${clientHeight}px, 0px ${clientHeight}px, 0px 0px`;

    const pressAt = (t) => 1 - ((1 - pressScale) * (1 - ((1 - t) ** 3)));
    const zoomAt = (t) => pressScale * Math.exp(Math.log(endScale / pressScale) * (t ** 1.5));
    const sample = (scaleAt, toFrame) => Array.from({ length: PORTAL_STEPS + 1 }, (_, index) => (
      toFrame(scaleAt(index / PORTAL_STEPS))
    ));
    const ring = (scale) => ({ clipPath: `polygon(evenodd, ${loop(contour(scale, 1))}, ${loop(contour(scale, 0))})` });
    const hole = (scale) => ({ clipPath: `polygon(evenodd, ${screen}, ${loop(contour(scale, 0.5))})` });

    const portal = loader.querySelector('.loader__portal');
    const press = { duration: PORTAL_PRESS_MS, fill: 'forwards' };
    const zoom = { duration: PORTAL_ZOOM_MS, delay: PORTAL_PRESS_MS, fill: 'forwards' };

    portal.animate(sample(pressAt, ring), press);
    portal.animate(sample(zoomAt, ring), zoom);
    loader.querySelector('.loader__cover').animate(sample(zoomAt, hole), zoom);
    mark.animate(sample(pressAt, (scale) => ({ transform: `scale(${scale})` })), press);
    loader.querySelectorAll('.fox-pen--eyes').forEach((pen) => {
      pen.animate([{ strokeDashoffset: 0 }, { strokeDashoffset: -1.02 }], {
        duration: PORTAL_PRESS_MS, easing: 'cubic-bezier(0.5, 0, 0.75, 0)', fill: 'forwards'
      });
    });
  }

  async function finishLoading() {
    const loader = document.querySelector('.loading-screen');

    if (!loader) {
      document.body.classList.add('is-ready');
      return;
    }

    const canAnimate = !prefersReducedMotion && typeof loader.animate === 'function'
      && typeof loader.getAnimations === 'function';
    const drawLogo = async () => {
      await whenFramesSettle();
      loader.classList.add('is-drawing');
      // O hero entra por trás da capa, para o portal abrir sobre a página já nítida.
      document.body.classList.add('is-ready');
      const strokes = loader.getAnimations({ subtree: true })
        .filter((animation) => animation.animationName === 'fox-draw');
      await Promise.allSettled(strokes.map((animation) => animation.finished));
      await wait(LOADER_HOLD_MS);
      loader.classList.add('is-waiting');
    };
    const intro = canAnimate ? drawLogo() : Promise.resolve();

    await Promise.race([Promise.all([intro, whenHeroImageReady()]), wait(LOADER_MAX_WAIT)]);
    if (canAnimate) await whenFramesSettle();

    loader.classList.remove('is-waiting');
    loader.classList.add('is-leaving');
    document.body.classList.add('is-ready');
    try {
      if (canAnimate) playPortal(loader);
    } catch (error) {
      loader.remove();
    }

    await wait(canAnimate ? PORTAL_PRESS_MS + PORTAL_ZOOM_MS : 240);
    loader.remove();
  }

  function initProjectFilters() {
    const sidebar = document.querySelector('.projects-redesign__sidebar');
    const buttons = [...document.querySelectorAll('.project-filter')];
    const cards = [...document.querySelectorAll('.project-card[data-category]')];
    const grid = document.querySelector('[data-project-grid]');
    const label = document.querySelector('[data-project-label]');
    const count = document.querySelector('[data-project-count]');
    const lens = document.querySelector('[data-filter-lens]');
    const expandWrap = document.querySelector('[data-project-expand-wrap]');
    const expandButton = document.querySelector('[data-project-expand]');
    const moreCount = document.querySelector('[data-project-more-count]');
    const moreSuffix = document.querySelector('[data-project-expand-suffix]');

    if (!sidebar || !buttons.length || !cards.length || !grid) return;

    const labels = {
      pt: { featured: 'Destaques', web: 'Web', mobile: 'Mobile', games: 'Jogos', experiment: 'Experimentos' },
      en: { featured: 'Featured', web: 'Web', mobile: 'Mobile', games: 'Games', experiment: 'Experiments' }
    };
    const filterOrder = buttons.map((button) => button.dataset.filter);
    const expandedFilters = new Set();
    let currentFilter = filterOrder[0];

    const activeButton = () => buttons.find((button) => button.dataset.filter === currentFilter);

    // A lente é uma cópia clara dos botões, posicionada em cima deles. Só o recorte se
    // move, então a cor do texto muda exatamente na borda do marcador.
    const lensItems = buttons.map(() => document.createElement('span'));
    lens?.replaceChildren(...lensItems);

    const syncLens = () => {
      if (!lens) return;
      lens.style.width = `${sidebar.scrollWidth}px`;
      buttons.forEach((button, index) => {
        const item = lensItems[index];
        const styles = window.getComputedStyle(button);
        if (item.innerHTML !== button.innerHTML) item.innerHTML = button.innerHTML;
        Object.assign(item.style, {
          left: `${button.offsetLeft}px`,
          top: `${button.offsetTop}px`,
          width: `${button.offsetWidth}px`,
          height: `${button.offsetHeight}px`,
          paddingInline: styles.paddingInlineStart,
          gap: styles.columnGap,
          fontSize: styles.fontSize
        });
      });
      window.SiteMotion?.glide(lens, activeButton(), { radius: 999, instant: true });
    };

    const updateButtons = () => {
      buttons.forEach((button) => {
        const isActive = button.dataset.filter === currentFilter;
        button.classList.toggle('is-active', isActive);
        button.setAttribute('aria-pressed', String(isActive));
      });
    };

    const renderFilter = (direction = 0) => {
      const matchingCards = cards.filter((card) => card.dataset.category.split(' ').includes(currentFilter));
      const visibleLimit = currentFilter === 'featured' ? 6 : 4;
      const visibleCards = expandedFilters.has(currentFilter) ? matchingCards : matchingCards.slice(0, visibleLimit);
      const language = document.documentElement.dataset.language === 'en' ? 'en' : 'pt';
      const motion = direction ? window.SiteMotion : null;

      if (motion) {
        motion.rearrange(grid, cards, visibleCards, { direction });
        if (label) motion.swapText(label, labels[language][currentFilter], direction);
        if (count) motion.swapText(count, String(matchingCards.length), direction);
      } else {
        cards.forEach((card) => { card.hidden = !visibleCards.includes(card); });
        [[label, labels[language][currentFilter]], [count, String(matchingCards.length)]].forEach(([element, text]) => {
          if (!element) return;
          element.dataset.motionText = text;
          element.textContent = text;
        });
      }

      const remaining = matchingCards.length - visibleCards.length;
      if (moreCount) moreCount.textContent = String(remaining);
      if (moreSuffix) {
        const [one, many] = language === 'en' ? ['more project', 'more projects'] : ['projeto', 'projetos'];
        moreSuffix.textContent = remaining === 1 ? one : many;
      }
      if (expandWrap) expandWrap.hidden = remaining === 0;
    };

    const selectFilter = (filter) => {
      if (filter === currentFilter || !labels.pt[filter]) return;
      const direction = filterOrder.indexOf(filter) > filterOrder.indexOf(currentFilter) ? 1 : -1;
      currentFilter = filter;

      updateButtons();
      renderFilter(direction);

      const button = activeButton();
      if (lens) window.SiteMotion?.glide(lens, button, { radius: 999 });
      // No celular a lista rola de lado: o filtro escolhido vai para o centro.
      sidebar.scrollTo({
        left: button.offsetLeft - ((sidebar.clientWidth - button.offsetWidth) / 2),
        behavior: prefersReducedMotion ? 'auto' : 'smooth'
      });
    };

    buttons.forEach((button) => {
      button.addEventListener('click', () => selectFilter(button.dataset.filter));
    });

    expandButton?.addEventListener('click', () => {
      expandedFilters.add(currentFilter);
      renderFilter(1);
    });

    document.addEventListener('site-language-change', () => {
      renderFilter();
      syncLens();
    });

    updateButtons();
    renderFilter();
    syncLens();
    window.addEventListener('resize', syncLens, { passive: true });
    document.fonts?.ready?.then(syncLens);

    // Pré-carrega as imagens dos projetos das outras categorias quando a seção
    // se aproxima, para não aparecerem em branco ao trocar de aba.
    preloadImagesNear(document.getElementById('projetos'));
  }

  // Imagens com loading="lazy" dentro de carrosséis, abas e cards escondidos só baixam
  // quando aparecem, e ficavam em branco por um instante. Quando a seção chega perto
  // da tela, todas as imagens dela passam a carregar de uma vez.
  function preloadImagesNear(section) {
    if (!section) return;
    const load = () => section.querySelectorAll('img[loading="lazy"]').forEach((img) => {
      img.loading = 'eager';
    });
    if (!('IntersectionObserver' in window)) {
      load();
      return;
    }
    const observer = new IntersectionObserver((entries) => {
      if (!entries.some((entry) => entry.isIntersecting)) return;
      observer.disconnect();
      load();
    }, { rootMargin: '900px 0px' });
    observer.observe(section);
  }

  function initProjectLightbox() {
    // Cartões de projeto e o certificado de Cambridge abrem no mesmo pop-up.
    const triggers = [...document.querySelectorAll('.project-card__visual, .formation-feature__document')];

    if (!triggers.length) return;

    const lightbox = document.createElement('dialog');
    lightbox.className = 'project-lightbox';
    lightbox.id = 'project-lightbox';
    lightbox.setAttribute('aria-modal', 'true');
    lightbox.setAttribute('aria-labelledby', 'project-lightbox-title');
    lightbox.innerHTML = `
      <div class="project-lightbox__surface">
        <button class="project-lightbox__close" type="button" data-project-lightbox-close>
          <i class="fa-solid fa-xmark" aria-hidden="true"></i>
        </button>
        <div class="project-lightbox__layout">
          <figure class="project-lightbox__media">
            <img class="project-lightbox__image" src="" alt="" />
            <div class="project-lightbox__gallery" data-project-lightbox-gallery hidden>
              <button class="project-lightbox__gallery-button project-lightbox__gallery-button--previous" type="button" data-project-gallery-previous>
                <i class="fa-solid fa-chevron-left" aria-hidden="true"></i>
              </button>
              <div class="project-lightbox__gallery-pagination" data-project-gallery-pagination></div>
              <span class="visually-hidden" aria-live="polite" aria-atomic="true" data-project-gallery-status></span>
              <button class="project-lightbox__gallery-button project-lightbox__gallery-button--next" type="button" data-project-gallery-next>
                <i class="fa-solid fa-chevron-right" aria-hidden="true"></i>
              </button>
            </div>
          </figure>
          <section class="project-lightbox__panel">
            <div class="project-lightbox__copy">
              <span class="project-lightbox__eyebrow"></span>
              <h2 class="project-lightbox__title" id="project-lightbox-title"></h2>
              <p class="project-lightbox__description"></p>
            </div>
            <div class="project-lightbox__actions">
              <a data-project-lightbox-source target="_blank" rel="noopener noreferrer">
                <i class="fa-brands fa-github" aria-hidden="true"></i><span></span>
              </a>
              <a data-project-lightbox-site target="_blank" rel="noopener noreferrer">
                <span></span><i class="fa-solid fa-arrow-up-right-from-square" aria-hidden="true"></i>
              </a>
            </div>
          </section>
        </div>
      </div>
    `;
    document.body.appendChild(lightbox);

    const lightboxImage = lightbox.querySelector('.project-lightbox__image');
    const lightboxEyebrow = lightbox.querySelector('.project-lightbox__eyebrow');
    const lightboxTitle = lightbox.querySelector('.project-lightbox__title');
    const lightboxDescription = lightbox.querySelector('.project-lightbox__description');
    const closeButton = lightbox.querySelector('[data-project-lightbox-close]');
    const sourceLink = lightbox.querySelector('[data-project-lightbox-source]');
    const siteLink = lightbox.querySelector('[data-project-lightbox-site]');
    const galleryControls = lightbox.querySelector('[data-project-lightbox-gallery]');
    const galleryPagination = lightbox.querySelector('[data-project-gallery-pagination]');
    const galleryStatus = lightbox.querySelector('[data-project-gallery-status]');
    const previousImageButton = lightbox.querySelector('[data-project-gallery-previous]');
    const nextImageButton = lightbox.querySelector('[data-project-gallery-next]');
    let lastTrigger = null;
    let galleryImages = [];
    let galleryAlts = [];
    let galleryIndex = 0;

    const copy = () => {
      const isEnglish = document.documentElement.dataset.language === 'en';
      return {
        enlarge: isEnglish ? 'Enlarge image' : 'Ampliar imagem',
        enlargeDocument: isEnglish ? 'Enlarge certificate' : 'Ampliar certificado',
        close: isEnglish ? 'Close image' : 'Fechar imagem',
        previous: isEnglish ? 'Previous image' : 'Imagem anterior',
        next: isEnglish ? 'Next image' : 'Próxima imagem',
        gallery: isEnglish ? 'Project images' : 'Imagens do projeto',
        goTo: isEnglish ? 'Go to image' : 'Ir para a imagem',
        of: isEnglish ? 'of' : 'de',
        source: isEnglish ? 'Source' : 'Código',
        project: isEnglish ? 'Live project' : 'Ver projeto',
        eyebrow: isEnglish ? 'Selected project' : 'Projeto selecionado'
      };
    };

    const renderGalleryPagination = () => {
      const labels = copy();
      galleryPagination.setAttribute('role', 'group');
      galleryPagination.setAttribute('aria-label', labels.gallery);
      galleryPagination.replaceChildren(
        ...galleryImages.map((_, index) => {
          const indicator = document.createElement('button');
          indicator.className = 'project-lightbox__gallery-indicator';
          indicator.type = 'button';
          indicator.dataset.projectGalleryIndex = String(index);
          indicator.setAttribute('aria-label', `${labels.goTo} ${index + 1} ${labels.of} ${galleryImages.length}`);
          return indicator;
        })
      );
    };

    // A foto antiga sai para um lado enquanto a nova entra pelo outro.
    const slideGalleryImage = (direction) => {
      const motion = window.SiteMotion;
      if (!direction || !motion?.enabled) return;
      const shift = `${direction * 7}%`;
      const leaving = lightboxImage.cloneNode();
      leaving.setAttribute('aria-hidden', 'true');
      leaving.classList.add('is-leaving');
      lightboxImage.after(leaving);
      leaving.animate([{ opacity: 1, translate: '0' }, { opacity: 0, translate: `${direction * -7}%` }], motion.spring(0.42, 0))
        .finished.finally(() => leaving.remove());
      motion.play(lightboxImage, [{ opacity: 0, translate: shift }, { opacity: 1, translate: '0' }], { seconds: 0.42, bounce: 0 });
    };

    const renderGalleryImage = (index, direction = 0) => {
      if (!galleryImages.length) return;

      galleryIndex = (index + galleryImages.length) % galleryImages.length;
      slideGalleryImage(direction);
      lightboxImage.src = galleryImages[galleryIndex];
      lightboxImage.alt = galleryAlts[galleryIndex] || galleryAlts[0] || '';
      galleryStatus.textContent = `${galleryIndex + 1} ${copy().of} ${galleryImages.length}`;
      galleryPagination.querySelectorAll('[data-project-gallery-index]').forEach((indicator, indicatorIndex) => {
        const isActive = indicatorIndex === galleryIndex;
        indicator.classList.toggle('is-active', isActive);
        if (isActive) indicator.setAttribute('aria-current', 'true');
        else indicator.removeAttribute('aria-current');
      });
      galleryControls.hidden = galleryImages.length < 2;
    };

    const populateDocument = (trigger) => {
      const feature = trigger.closest('.formation-feature');
      const image = trigger.querySelector('.formation-feature__image');
      const link = feature.querySelector('.formation-feature__link');

      galleryImages = [new URL(image.getAttribute('src'), document.baseURI).href];
      galleryAlts = [image.alt];
      renderGalleryPagination();
      renderGalleryImage(0);
      lightboxEyebrow.textContent = feature.querySelector('.formation-feature__label').textContent.trim();
      lightboxTitle.textContent = feature.querySelector('h4').textContent.trim();
      lightboxDescription.textContent = feature.querySelector('.formation-feature__text').textContent.replace(/\s+/g, ' ').trim();
      siteLink.href = link.href;
      siteLink.hidden = false;
      siteLink.querySelector('span').textContent = link.textContent.trim();
      sourceLink.removeAttribute('href');
      sourceLink.hidden = true;
      return true;
    };

    const populateLightbox = (trigger) => {
      const isDocument = Boolean(trigger?.matches('.formation-feature__document'));
      lightbox.classList.toggle('is-document', isDocument);
      if (isDocument) return populateDocument(trigger);

      const sourceImage = trigger?.querySelector('.project-image');
      const card = trigger?.closest('.project-card');
      if (!sourceImage || !card) return false;

      const configuredSources = (trigger.dataset.projectImages || '')
        .split('|')
        .map((source) => source.trim())
        .filter(Boolean);
      const configuredAlts = (trigger.dataset.projectImageAlts || '')
        .split('|')
        .map((alt) => alt.trim());
      const projectTitle = card.querySelector('h3')?.textContent?.trim() || sourceImage.alt;
      const projectType = card.querySelector('.project-card__type')?.textContent?.trim();
      const projectDescription = card.querySelector('.project-card__body > p')?.textContent?.trim();
      const repositoryLink = card.querySelector('.project-card__actions a[href*="github.com"]');
      const labels = copy();

      galleryImages = (configuredSources.length ? configuredSources : [sourceImage.currentSrc || sourceImage.src])
        .map((source) => new URL(source, document.baseURI).href);
      galleryAlts = galleryImages.map((_, index) => configuredAlts[index] || sourceImage.alt);
      renderGalleryPagination();
      renderGalleryImage(0);
      lightboxTitle.textContent = projectTitle;
      lightboxDescription.textContent = projectDescription || '';
      lightboxEyebrow.textContent = projectType || labels.eyebrow;
      // Sem site publicado, o cartão aponta para o repositório e basta o botão de código.
      const siteAction = card.querySelector('.project-card__actions a[data-project-cta]');
      siteLink.href = trigger.href;
      siteLink.hidden = trigger.href === repositoryLink?.href;
      siteLink.querySelector('span').textContent = siteAction?.textContent.trim() || labels.project;

      if (repositoryLink) {
        sourceLink.href = repositoryLink.href;
        sourceLink.hidden = false;
      } else {
        sourceLink.removeAttribute('href');
        sourceLink.hidden = true;
      }

      return true;
    };

    const updateLanguage = () => {
      const labels = copy();
      closeButton.setAttribute('aria-label', labels.close);
      previousImageButton.setAttribute('aria-label', labels.previous);
      nextImageButton.setAttribute('aria-label', labels.next);
      sourceLink.querySelector('span').textContent = labels.source;
      siteLink.querySelector('span').textContent = labels.project;

      triggers.forEach((trigger) => {
        if (trigger.matches('.formation-feature__document')) {
          trigger.querySelector('.formation-feature__zoom span').textContent = labels.enlargeDocument;
          trigger.setAttribute('aria-label', `${labels.enlargeDocument}: B2 First (FCE)`);
          return;
        }
        const projectTitle = trigger.closest('.project-card')?.querySelector('h3')?.textContent?.trim() || '';
        const affordanceLabel = trigger.querySelector('.project-card__zoom span');
        if (affordanceLabel) affordanceLabel.textContent = labels.enlarge;
        trigger.setAttribute('aria-label', projectTitle ? `${labels.enlarge}: ${projectTitle}` : labels.enlarge);
      });

      if (lastTrigger && lightbox.open) populateLightbox(lastTrigger);
    };

    // O cartão clicado cresce até virar o pop-up e, ao fechar, volta para o lugar dele.
    const surface = lightbox.querySelector('.project-lightbox__surface');
    const media = lightbox.querySelector('.project-lightbox__media');
    let isClosing = false;

    const cardShape = () => {
      const card = lastTrigger?.getBoundingClientRect();
      const box = surface.getBoundingClientRect();
      const photo = media.getBoundingClientRect();
      if (!card?.width || !photo.width) return null;

      const scale = card.width / photo.width;
      const top = (photo.top - box.top) + Math.max(0, (photo.height - (card.height / scale)) / 2);
      const height = Math.min(photo.height, card.height / scale);
      const left = photo.left - box.left;
      return {
        transformOrigin: '0 0',
        transform: `translate(${card.left - box.left - (left * scale)}px, ${card.top - box.top - (top * scale)}px) scale(${scale})`,
        clipPath: `inset(${top}px ${box.width - left - photo.width}px ${box.height - top - height}px ${left}px round ${18 / scale}px)`
      };
    };
    const fullShape = { transformOrigin: '0 0', transform: 'none', clipPath: 'inset(0px 0px 0px 0px round 24px)' };

    const growLightbox = () => {
      const motion = window.SiteMotion;
      const start = motion?.enabled ? cardShape() : null;
      if (!start) return;
      lastTrigger.classList.add('is-lifted');
      motion.play(surface, [start, fullShape], { seconds: 0.46, bounce: 0.06 });
      [...lightbox.querySelectorAll('.project-lightbox__copy > *, .project-lightbox__actions a:not([hidden]), [data-project-lightbox-close]')]
        .forEach((element, index) => motion.play(element, [
          { opacity: 0, transform: 'translateY(18px)' },
          { opacity: 1, transform: 'none' }
        ], { seconds: 0.44, bounce: 0.1, delay: 150 + (index * 45) }));
    };

    const closeLightbox = () => {
      if (isClosing) return;
      const end = window.SiteMotion?.enabled && lightbox.open ? cardShape() : null;
      if (end) {
        isClosing = true;
        lightbox.classList.add('is-closing');
        surface.animate([fullShape, end], { duration: 300, easing: 'cubic-bezier(0.32, 0.72, 0, 1)', fill: 'forwards' })
          .finished.finally(() => {
            lightbox.close();
            surface.getAnimations().forEach((animation) => animation.cancel());
          });
        return;
      }

      if (typeof lightbox.close === 'function' && lightbox.open) {
        lightbox.close();
      } else {
        lightbox.removeAttribute('open');
        document.body.classList.remove('is-lightbox-open');
      }
    };

    triggers.forEach((trigger) => {
      const affordance = document.createElement('span');
      affordance.className = trigger.matches('.formation-feature__document') ? 'formation-feature__zoom' : 'project-card__zoom';
      affordance.innerHTML = '<i class="fa-solid fa-magnifying-glass-plus" aria-hidden="true"></i><span></span>';
      trigger.appendChild(affordance);
      trigger.setAttribute('aria-haspopup', 'dialog');
      trigger.setAttribute('aria-controls', lightbox.id);

      trigger.addEventListener('click', (event) => {
        if (!trigger.querySelector('.project-image, .formation-feature__image')) return;
        event.preventDefault();
        lastTrigger = trigger;
        populateLightbox(trigger);
        document.body.classList.add('is-lightbox-open');

        if (typeof lightbox.showModal === 'function') {
          lightbox.showModal();
          growLightbox();
        } else {
          lightbox.setAttribute('open', '');
        }
      });
    });

    closeButton.addEventListener('click', closeLightbox);
    previousImageButton.addEventListener('click', () => renderGalleryImage(galleryIndex - 1, -1));
    nextImageButton.addEventListener('click', () => renderGalleryImage(galleryIndex + 1, 1));
    galleryPagination.addEventListener('click', (event) => {
      const indicator = event.target.closest('[data-project-gallery-index]');
      if (!indicator) return;
      const index = Number(indicator.dataset.projectGalleryIndex);
      if (index !== galleryIndex) renderGalleryImage(index, Math.sign(index - galleryIndex));
    });
    lightbox.addEventListener('keydown', (event) => {
      if (galleryImages.length < 2) return;
      if (event.key === 'ArrowLeft') renderGalleryImage(galleryIndex - 1, -1);
      if (event.key === 'ArrowRight') renderGalleryImage(galleryIndex + 1, 1);
    });
    lightbox.addEventListener('click', (event) => {
      if (event.target === lightbox) closeLightbox();
    });
    lightbox.addEventListener('close', () => {
      isClosing = false;
      lightbox.classList.remove('is-closing');
      lastTrigger?.classList.remove('is-lifted');
      document.body.classList.remove('is-lightbox-open');
      window.requestAnimationFrame(() => lastTrigger?.focus());
    });
    lightbox.addEventListener('cancel', (event) => {
      event.preventDefault();
      closeLightbox();
    });
    document.addEventListener('site-language-change', updateLanguage);
    updateLanguage();
  }

  function initToolkitTabs() {
    const toolkit = document.querySelector('[data-toolkit]');
    if (!toolkit) return;

    const tabs = [...toolkit.querySelectorAll('[data-toolkit-tab]')];
    const panels = [...toolkit.querySelectorAll('[data-toolkit-panel]')];
    const track = toolkit.querySelector('[data-toolkit-track]');
    const viewport = toolkit.querySelector('[data-toolkit-viewport]');
    const previousButton = toolkit.querySelector('[data-toolkit-prev]');
    const nextButton = toolkit.querySelector('[data-toolkit-next]');
    const cards = [...toolkit.querySelectorAll('.toolkit-card')];

    if (!tabs.length || tabs.length !== panels.length || !track || !viewport) return;

    // Carrossel contínuo: só os grupos marcados com data-toolkit-marquee viram uma faixa
    // que passa sozinha; os demais ficam parados e centralizados. As cópias são
    // decorativas (aria-hidden, fora do Tab).
    const marquees = [];
    toolkit.querySelectorAll('[data-toolkit-panel] .toolkit-grid[data-toolkit-marquee]')
      .forEach((grid) => {
        const originals = [...grid.querySelectorAll(':scope > .toolkit-card')];
        if (originals.length < 2) return;

        const marqueeTrack = document.createElement('div');
        marqueeTrack.className = 'toolkit-marquee__track';
        const primarySet = document.createElement('div');
        primarySet.className = 'toolkit-marquee__set';
        originals.forEach((card) => primarySet.appendChild(card));
        marqueeTrack.appendChild(primarySet);
        grid.appendChild(marqueeTrack);
        grid.classList.add('toolkit-marquee');
        grid.dataset.direction = marquees.length % 2 === 1 ? 'reverse' : 'forward';
        // Ícones da faixa carregam já de início, para não "brotarem" em movimento.
        originals.forEach((card) => card.querySelectorAll('img').forEach((img) => { img.loading = 'eager'; }));
        marquees.push({
          grid,
          marqueeTrack,
          primarySet,
          originals,
          panel: grid.closest('[data-toolkit-panel]'),
          reverse: grid.dataset.direction === 'reverse',
          offset: 0,
          speed: 0,
          setWidth: 0,
          isHovered: false
        });
      });

    const makeClone = (card) => {
      const clone = card.cloneNode(true);
      clone.dataset.toolkitClone = '';
      clone.dataset.tooltip = card.querySelector('h4')?.textContent?.trim() || '';
      clone.setAttribute('aria-hidden', 'true');
      clone.tabIndex = -1;
      clone.removeAttribute('aria-label');
      return clone;
    };

    const buildMarquees = () => {
      marquees.forEach((marquee) => {
        const { grid, marqueeTrack, primarySet, originals } = marquee;
        marqueeTrack.querySelectorAll('[data-toolkit-clone]').forEach((node) => node.remove());
        marqueeTrack.querySelectorAll('.toolkit-marquee__set--copy').forEach((node) => node.remove());

        // Medidas de layout (offsetWidth), sem a escala da transição entre categorias.
        const styles = window.getComputedStyle(primarySet);
        const gap = parseFloat(styles.columnGap) || 18;
        const cardWidth = originals[0].offsetWidth || 104;
        const containerWidth = grid.clientWidth || window.innerWidth;
        const step = cardWidth + gap;
        let setWidth = originals.length * step;

        // Repete a lista inteira até uma volta cobrir toda a largura, mantendo a ordem
        // (sem ícones iguais lado a lado na emenda do loop).
        while (setWidth < containerWidth + step) {
          originals.forEach((card) => primarySet.appendChild(makeClone(card)));
          setWidth += originals.length * step;
        }

        const copySet = primarySet.cloneNode(true);
        copySet.classList.add('toolkit-marquee__set--copy');
        copySet.setAttribute('aria-hidden', 'true');
        copySet.querySelectorAll('.toolkit-card').forEach((card) => {
          card.dataset.toolkitClone = '';
          card.dataset.tooltip = card.querySelector('h4')?.textContent?.trim() || '';
          card.tabIndex = -1;
          card.removeAttribute('aria-label');
        });
        marqueeTrack.appendChild(copySet);

        // Mantém a posição relativa ao reconstruir (resize), sem pulo visível.
        const previousWidth = marquee.setWidth;
        marquee.setWidth = primarySet.offsetWidth || setWidth;
        marquee.offset = previousWidth ? (marquee.offset / previousWidth) * marquee.setWidth : 0;
        renderMarquee(marquee);
      });
    };

    // Movimento contínuo controlado por JS: velocidade constante, desacelera suave ao
    // passar o mouse / focar e volta a acelerar ao sair, sem travadas bruscas.
    const MARQUEE_SPEED = 34; // px por segundo
    let marqueeFrame = null;
    let marqueeLastTime = 0;
    let toolkitVisible = false;

    function renderMarquee(marquee) {
      if (prefersReducedMotion) {
        marquee.marqueeTrack.style.transform = '';
        return;
      }
      if (!marquee.setWidth) return;
      const x = marquee.reverse ? marquee.offset - marquee.setWidth : -marquee.offset;
      marquee.marqueeTrack.style.transform = `translate3d(${x.toFixed(2)}px, 0, 0)`;
    }

    const stepMarquees = (time) => {
      const delta = Math.min(0.05, (time - marqueeLastTime) / 1000 || 0);
      marqueeLastTime = time;
      const easing = 1 - Math.exp(-delta * 5);
      let stillMoving = false;

      marquees.forEach((marquee) => {
        const shouldRun = toolkitVisible && marquee.panel?.classList.contains('is-active') && !marquee.isHovered;
        const target = shouldRun ? 1 : 0;
        marquee.speed += (target - marquee.speed) * easing;
        if (Math.abs(target - marquee.speed) < 0.001) marquee.speed = target;
        if (marquee.speed > 0 && marquee.setWidth) {
          marquee.offset = (marquee.offset + marquee.speed * MARQUEE_SPEED * delta) % marquee.setWidth;
          renderMarquee(marquee);
        }
        if (marquee.speed > 0 || target > 0) stillMoving = true;

        // O balão com o nome acompanha o ícone enquanto a faixa ainda se move.
        if (marquee.speed > 0 && activeTooltipCard && marquee.grid.contains(activeTooltipCard)) {
          const cardRect = activeTooltipCard.getBoundingClientRect();
          const gridRect = marquee.grid.getBoundingClientRect();
          const isInside = cardRect.right > gridRect.left + 24 && cardRect.left < gridRect.right - 24;
          if (isInside) positionTooltip(activeTooltipCard);
          else hideTooltip(activeTooltipCard);
        }
      });

      marqueeFrame = stillMoving ? window.requestAnimationFrame(stepMarquees) : null;
    };

    const wakeMarquees = () => {
      if (prefersReducedMotion || marqueeFrame || !marquees.length) return;
      marqueeLastTime = performance.now();
      marqueeFrame = window.requestAnimationFrame(stepMarquees);
    };

    marquees.forEach((marquee) => {
      const setHover = (value) => {
        marquee.isHovered = value;
        wakeMarquees();
      };
      marquee.grid.addEventListener('pointerenter', (event) => {
        if (event.pointerType !== 'touch') setHover(true);
      });
      marquee.grid.addEventListener('pointerleave', () => setHover(false));
      marquee.grid.addEventListener('focusin', () => setHover(true));
      marquee.grid.addEventListener('focusout', (event) => {
        if (!marquee.grid.contains(event.relatedTarget)) setHover(false);
      });
    });

    if ('IntersectionObserver' in window) {
      new IntersectionObserver((entries) => {
        toolkitVisible = entries.some((entry) => entry.isIntersecting);
        wakeMarquees();
      }, { rootMargin: '120px 0px' }).observe(toolkit);
    } else {
      toolkitVisible = true;
    }

    document.addEventListener('visibilitychange', () => {
      if (!document.hidden) wakeMarquees();
    });

    buildMarquees();

    const tooltip = document.createElement('div');
    tooltip.className = 'toolkit-floating-tooltip';
    tooltip.setAttribute('role', 'tooltip');
    tooltip.setAttribute('aria-hidden', 'true');
    document.body.appendChild(tooltip);

    let activeTooltipCard = null;
    let tooltipFrame = null;

    const positionTooltip = (card) => {
      const cardRect = card.getBoundingClientRect();
      const tooltipRect = tooltip.getBoundingClientRect();
      const viewportGap = 12;
      const preferredTop = cardRect.top - tooltipRect.height - 12;
      const fallbackTop = cardRect.bottom + 12;
      const hasSpaceAbove = preferredTop >= viewportGap;
      const top = Math.max(
        viewportGap,
        Math.min(
          hasSpaceAbove ? preferredTop : fallbackTop,
          window.innerHeight - tooltipRect.height - viewportGap
        )
      );
      const left = Math.max(
        viewportGap,
        Math.min(
          cardRect.left + (cardRect.width - tooltipRect.width) / 2,
          window.innerWidth - tooltipRect.width - viewportGap
        )
      );

      tooltip.style.top = `${Math.round(top)}px`;
      tooltip.style.left = `${Math.round(left)}px`;
      tooltip.dataset.placement = hasSpaceAbove ? 'above' : 'below';
    };

    const showTooltip = (card) => {
      const cardTitle = card.getAttribute('aria-label') || card.dataset.tooltip;
      if (!cardTitle) return;

      activeTooltipCard = card;
      tooltip.textContent = cardTitle;
      tooltip.setAttribute('aria-hidden', 'false');
      tooltip.classList.remove('is-visible');
      if (tooltipFrame) window.cancelAnimationFrame(tooltipFrame);
      tooltipFrame = window.requestAnimationFrame(() => {
        positionTooltip(card);
        tooltip.classList.add('is-visible');
        tooltipFrame = null;
      });
    };

    const hideTooltip = (card) => {
      if (card && activeTooltipCard !== card) return;
      if (tooltipFrame) window.cancelAnimationFrame(tooltipFrame);
      tooltipFrame = null;
      activeTooltipCard = null;
      tooltip.classList.remove('is-visible');
      tooltip.setAttribute('aria-hidden', 'true');
    };

    cards.forEach((card) => {
      const cardTitle = card.querySelector('h4')?.textContent?.trim();
      if (!cardTitle) return;
      card.tabIndex = 0;
      card.setAttribute('aria-label', cardTitle);
      card.addEventListener('pointerenter', () => showTooltip(card));
      card.addEventListener('pointerleave', () => hideTooltip(card));
      card.addEventListener('focus', () => showTooltip(card));
      card.addEventListener('blur', () => hideTooltip(card));
    });

    // As cópias do carrossel também mostram o nome ao passar o mouse.
    toolkit.addEventListener('pointerover', (event) => {
      const clone = event.target.closest?.('[data-toolkit-clone]');
      if (clone && clone !== activeTooltipCard) showTooltip(clone);
    });
    toolkit.addEventListener('pointerout', (event) => {
      const clone = event.target.closest?.('[data-toolkit-clone]');
      if (clone && !clone.contains(event.relatedTarget)) hideTooltip(clone);
    });

    let activeIndex = 0;
    let resizeFrame = null;

    const updateHeight = () => {
      viewport.style.height = `${panels[activeIndex].scrollHeight}px`;
      resizeFrame = null;
    };

    const indicator = toolkit.querySelector('[data-toolkit-indicator]');

    const moveIndicator = (instant = false) => {
      const tab = tabs[activeIndex];
      if (!indicator || !tab) return;
      // O sublinhado ocupa a linha toda; só o trecho embaixo da aba fica visível.
      const { offsetLeft, offsetWidth } = tab;
      const track = indicator.offsetWidth;
      if (window.SiteMotion?.enabled) {
        window.SiteMotion.glide(indicator, tab, { radius: 1, axis: 'x', instant });
        return;
      }
      indicator.style.clipPath = `inset(0 ${track - offsetLeft - offsetWidth}px 0 ${offsetLeft}px)`;
      indicator.classList.add('is-ready');
    };

    const selectPanel = (index, moveFocus = false) => {
      hideTooltip();
      const previousIndex = activeIndex;
      activeIndex = (index + panels.length) % panels.length;

      // Na volta (Linguagens → Software e vice-versa) o trilho pula direto e a troca
      // fica só no fade, em vez de atravessar todas as categorias de trás pra frente.
      const isWrap = Math.abs(activeIndex - previousIndex) > 1;
      if (isWrap) {
        track.classList.add('is-jumping');
        track.style.transform = `translate3d(-${activeIndex * 100}%, 0, 0)`;
        void track.offsetWidth;
        track.classList.remove('is-jumping');
      } else {
        track.style.transform = `translate3d(-${activeIndex * 100}%, 0, 0)`;
      }
      toolkit.dataset.toolkitDirection = activeIndex >= previousIndex && !(isWrap && activeIndex > previousIndex)
        ? 'next'
        : 'prev';
      moveIndicator();

      tabs.forEach((tab, tabIndex) => {
        const isActive = tabIndex === activeIndex;
        tab.classList.toggle('is-active', isActive);
        tab.setAttribute('aria-selected', String(isActive));
        tab.tabIndex = isActive ? 0 : -1;
      });

      panels.forEach((panel, panelIndex) => {
        const isActive = panelIndex === activeIndex;
        panel.classList.toggle('is-active', isActive);
        panel.setAttribute('aria-hidden', String(!isActive));
        panel.querySelectorAll('.toolkit-card:not([data-toolkit-clone])').forEach((card) => {
          card.tabIndex = isActive ? 0 : -1;
        });
      });

      if (previousButton) previousButton.disabled = false;
      if (nextButton) nextButton.disabled = false;
      window.requestAnimationFrame(updateHeight);
      if (typeof wakeMarquees === 'function') wakeMarquees();

      if (moveFocus) tabs[activeIndex].focus();
    };

    tabs.forEach((tab, index) => {
      tab.addEventListener('click', () => selectPanel(index));
      tab.addEventListener('keydown', (event) => {
        if (!['ArrowLeft', 'ArrowRight'].includes(event.key)) return;
        event.preventDefault();
        selectPanel(activeIndex + (event.key === 'ArrowRight' ? 1 : -1), true);
      });
    });

    previousButton?.addEventListener('click', () => selectPanel(activeIndex - 1));
    nextButton?.addEventListener('click', () => selectPanel(activeIndex + 1));

    let lastMarqueeWidth = window.innerWidth;
    let marqueeTimer = null;

    window.addEventListener('resize', () => {
      hideTooltip();
      if (Math.abs(window.innerWidth - lastMarqueeWidth) > 40) {
        window.clearTimeout(marqueeTimer);
        marqueeTimer = window.setTimeout(() => {
          lastMarqueeWidth = window.innerWidth;
          buildMarquees();
          updateHeight();
        }, 180);
      }
      if (resizeFrame) return;
      resizeFrame = window.requestAnimationFrame(updateHeight);
    }, { passive: true });
    window.addEventListener('scroll', () => hideTooltip(), { passive: true, capture: true });

    window.addEventListener('load', () => {
      updateHeight();
      moveIndicator(true);
    }, { once: true });
    window.addEventListener('resize', () => moveIndicator(true), { passive: true });
    document.addEventListener('site-language-change', () => window.requestAnimationFrame(() => moveIndicator(true)));
    document.fonts?.ready?.then(() => moveIndicator(true));
    selectPanel(0);
  }

  /* Botão de contato: a pastilha do avião atravessa o texto. Com o mouse, acompanha a entrada
     e a saída; no toque, voa no aperto e volta sozinha depois. */
  function initContactButtons() {
    const motion = window.SiteMotion;
    if (!motion?.enabled) return;

    document.querySelectorAll('.hero-button--contact').forEach((button) => {
      const measured = new WeakMap();
      let returnTimer = 0;

      const chipAt = (isSent) => {
        const styles = getComputedStyle(button);
        const gap = parseFloat(styles.getPropertyValue('--chip-gap'));
        const far = button.offsetWidth - gap - parseFloat(styles.getPropertyValue('--chip'));
        const edge = (button.offsetHeight - parseFloat(styles.getPropertyValue('--chip'))) / 2;
        return isSent ? [edge, gap, edge, far] : [edge, far, edge, gap];
      };

      const send = (isSent) => {
        window.clearTimeout(returnTimer);
        // A troca de idioma recria o conteúdo e muda a largura: aí a pastilha recomeça do lugar certo.
        const chip = button.querySelector('.hero-contact__chip');
        if (!chip || !button.offsetWidth) return;
        const wasSent = button.classList.contains('is-sent');
        if (measured.get(chip) !== button.offsetWidth) {
          measured.set(chip, button.offsetWidth);
          motion.slide(chip, chipAt(wasSent), { radius: 999, instant: true });
        }
        if (isSent === wasSent) return;
        button.classList.toggle('is-sent', isSent);
        motion.slide(chip, chipAt(isSent), { radius: 999 });
      };

      button.addEventListener('pointerenter', (event) => { if (event.pointerType !== 'touch') send(true); });
      button.addEventListener('pointerleave', (event) => { if (event.pointerType !== 'touch') send(false); });
      button.addEventListener('pointerdown', (event) => { if (event.pointerType === 'touch') send(true); });
      ['pointerup', 'pointercancel'].forEach((type) => button.addEventListener(type, (event) => {
        if (event.pointerType !== 'touch') return;
        window.clearTimeout(returnTimer);
        returnTimer = window.setTimeout(() => send(false), type === 'pointerup' ? 700 : 0);
      }));
    });
  }

  function initHeaderControls() {
    const header = document.querySelector('.hero-header');
    const navLinks = [...document.querySelectorAll('.hero-header__nav a[href^="#"]')];
    const mobileNavLinks = [...document.querySelectorAll('.hero-mobile-menu__nav a')];
    const menuToggle = document.querySelector('[data-menu-toggle]');
    const mobileMenu = document.querySelector('[data-mobile-menu]');
    const navPill = document.querySelector('[data-nav-pill]');
    let scrollFrame = null;
    let isHeaderCompact = window.scrollY > 72;
    let currentNavLink = null;

    const isMenuOpen = () => Boolean(mobileMenu?.classList.contains('is-open'));

    const getMenuLabel = (isOpen) => {
      const isEnglish = document.documentElement.dataset.language === 'en';
      if (isEnglish) return isOpen ? 'Close menu' : 'Open menu';
      return isOpen ? 'Fechar menu' : 'Abrir menu';
    };

    const updateMenuLabel = () => {
      if (!menuToggle) return;
      menuToggle.setAttribute('aria-label', getMenuLabel(menuToggle.getAttribute('aria-expanded') === 'true'));
    };

    /* A folha abre e fecha pelo recorte: do círculo do botão até a tela, e de volta.
       A faixa corre primeiro para o lado e depois desce; ao fechar, sobe e depois recolhe. */
    const menuSheet = mobileMenu?.querySelector('.hero-mobile-menu__sheet');
    const SHEET_RADIUS = 28;
    const slideSheet = (isOpen) => {
      const motion = window.SiteMotion;
      if (!motion?.enabled || !menuSheet?.offsetWidth) return;
      const button = menuToggle.getBoundingClientRect();
      const sheet = menuSheet.getBoundingClientRect();
      const size = Math.min(button.width, button.height);
      const top = button.top + ((button.height - size) / 2) - sheet.top;
      const left = button.left + ((button.width - size) / 2) - sheet.left;
      const closed = [top, sheet.width - left - size, sheet.height - top - size, left];
      // Em cima a folha sai da tela pelo tamanho do canto, para só os cantos de baixo serem redondos.
      const open = [-SHEET_RADIUS, 0, 0, 0];

      if (isOpen && !motion.isSliding(menuSheet)) motion.slide(menuSheet, closed, { radius: SHEET_RADIUS, instant: true });
      motion.slide(menuSheet, isOpen ? open : closed, {
        radius: SHEET_RADIUS,
        leading: isOpen ? [true, true, false, true] : [false, false, true, false]
      });
    };

    const setMobileMenuOpen = (isOpen, returnFocus = false) => {
      if (isOpen !== isMenuOpen()) slideSheet(isOpen);
      menuToggle?.setAttribute('aria-expanded', String(isOpen));
      menuToggle?.setAttribute('aria-label', getMenuLabel(isOpen));
      mobileMenu?.classList.toggle('is-open', isOpen);
      document.body.classList.toggle('mobile-menu-open', isOpen);

      if (returnFocus) menuToggle?.focus();
    };

    const trackedSections = navLinks
      .map((link) => ({ link, section: document.querySelector(link.getAttribute('href')) }))
      .filter(({ section }) => Boolean(section));

    const updateHeader = () => {
      const scrollPosition = Math.max(0, window.scrollY);
      const isAtTop = scrollPosition < 24;
      const probe = Math.min(window.innerHeight * 0.34, 260);
      let active = trackedSections[0];

      if (isHeaderCompact && scrollPosition < 28) {
        isHeaderCompact = false;
      } else if (!isHeaderCompact && scrollPosition > 72) {
        isHeaderCompact = true;
      }

      document.body.classList.toggle('at-page-top', isAtTop);
      header?.classList.toggle('is-scrolled', isHeaderCompact);

      trackedSections.forEach((entry) => {
        const rect = entry.section.getBoundingClientRect();
        if (rect.top <= probe) active = entry;
      });

      // Em telas altas a última seção não chega ao topo: no fim da página, ela é a atual.
      const pageEnd = document.documentElement.scrollHeight - window.innerHeight;
      if (!isAtTop && scrollPosition >= pageEnd - 2) active = trackedSections.at(-1);

      if (active && active.link !== currentNavLink) {
        currentNavLink = active.link;
        navLinks.forEach((link) => link.classList.toggle('is-active', link === currentNavLink));
        if (navPill) window.SiteMotion?.glide(navPill, currentNavLink, { radius: 21 });
      }
      mobileNavLinks.forEach((link) => {
        const isActive = link.getAttribute('href') === active?.link.getAttribute('href');
        link.classList.toggle('is-active', isActive);
        if (isActive) {
          link.setAttribute('aria-current', 'page');
        } else {
          link.removeAttribute('aria-current');
        }
      });
      scrollFrame = null;
    };

    const requestHeaderUpdate = () => {
      if (scrollFrame) return;
      scrollFrame = window.requestAnimationFrame(updateHeader);
    };

    menuToggle?.addEventListener('click', () => {
      const willOpen = menuToggle.getAttribute('aria-expanded') !== 'true';
      setMobileMenuOpen(willOpen);
    });

    [...(mobileMenu?.querySelectorAll('a') ?? []), header?.querySelector('.hero-header__brand')].forEach((link) => {
      link?.addEventListener('click', () => {
        if (isMenuOpen()) setMobileMenuOpen(false);
      });
    });

    /* Quem navega pelo teclado e passa do último item sai do menu, sem ficar preso atrás dele. */
    mobileMenu?.addEventListener('focusout', (event) => {
      const next = event.relatedTarget;
      if (!next || !isMenuOpen() || mobileMenu.contains(next) || header?.contains(next)) return;
      setMobileMenuOpen(false);
    });

    document.addEventListener('pointerdown', (event) => {
      if (!isMenuOpen()) return;
      if (event.target !== mobileMenu && (mobileMenu.contains(event.target) || header?.contains(event.target))) return;
      setMobileMenuOpen(false);
    });

    document.addEventListener('keydown', (event) => {
      if (event.key !== 'Escape' || !isMenuOpen()) return;
      setMobileMenuOpen(false, true);
    });

    updateHeader();
    window.addEventListener('scroll', requestHeaderUpdate, { passive: true });
    window.addEventListener('resize', () => {
      requestHeaderUpdate();
      if (navPill && currentNavLink) window.SiteMotion?.glide(navPill, currentNavLink, { radius: 21, instant: true });
    }, { passive: true });
    document.addEventListener('site-language-change', updateMenuLabel);

    listenForMediaChange(window.matchMedia('(min-width: 961px)'), (event) => {
      if (!event.matches || !isMenuOpen()) return;
      setMobileMenuOpen(false);
    });

    updateMenuLabel();
  }

  function initThemeToggle() {
    const root = document.documentElement;
    const toggle = document.querySelector('[data-theme-toggle]');
    const tooltip = document.querySelector('[data-theme-tooltip]');
    const favicon = document.querySelector('#theme-favicon');
    const themeColor = document.querySelector('#theme-color');
    const systemTheme = window.matchMedia('(prefers-color-scheme: light)');

    if (!toggle) return;

    let hasSavedPreference = false;
    let targetTheme = root.dataset.theme === 'light' ? 'light' : 'dark';
    let currentShift = null;

    try {
      hasSavedPreference = Boolean(localStorage.getItem('site-theme'));
    } catch (error) {
      hasSavedPreference = false;
    }

    const applyTheme = (theme) => {
      const isLight = theme === 'light';
      const isEnglish = root.dataset.language === 'en';
      root.dataset.theme = theme;
      root.style.colorScheme = theme;
      document.body.classList.toggle('light-mode', isLight);
      toggle.setAttribute('aria-pressed', String(isLight));
      toggle.setAttribute('aria-label', isEnglish
        ? (isLight ? 'Enable dark mode' : 'Enable light mode')
        : (isLight ? 'Ativar modo escuro' : 'Ativar modo claro'));

      if (tooltip) {
        tooltip.textContent = isEnglish
          ? (isLight ? 'Dark mode' : 'Light mode')
          : (isLight ? 'Modo escuro' : 'Modo claro');
      }
      if (favicon) favicon.href = `./src/imagens/fox-favicon-${theme}.svg`;
      if (themeColor) themeColor.content = isLight ? '#f4f4f2' : '#0c0c0d';
    };

    /* A animação fica em tema.css; aqui entram só o ponto de partida e o alcance da luz. */
    const setLightPath = (theme) => {
      const rect = toggle.getBoundingClientRect();
      const width = window.innerWidth;
      const height = window.innerHeight;
      const x = Math.min(width, Math.max(0, rect.left + (rect.width / 2)));
      const y = Math.min(height, Math.max(0, rect.top + (rect.height / 2)));
      const reach = Math.hypot(Math.max(x, width - x), Math.max(y, height - y));

      root.style.setProperty('--theme-x', `${x}px`);
      root.style.setProperty('--theme-y', `${y}px`);
      root.style.setProperty('--theme-reach', `${Math.ceil(reach)}px`);
      root.style.setProperty('--theme-band', `${Math.round(Math.min(72, Math.max(36, reach * 0.045)))}px`);
      root.dataset.themeShift = theme;
    };

    const finishShift = (shift) => {
      if (shift !== currentShift) return;

      currentShift = null;
      delete root.dataset.themeShift;
      root.classList.remove('theme-transition-active', 'theme-fading');
      ['x', 'y', 'reach', 'band'].forEach((name) => root.style.removeProperty(`--theme-${name}`));
    };

    const changeTheme = (theme) => {
      if (theme === targetTheme) return;

      targetTheme = theme;

      if (prefersReducedMotion) {
        applyTheme(theme);
        return;
      }

      const shift = {};
      currentShift = shift;

      if (typeof document.startViewTransition !== 'function') {
        root.classList.add('theme-fading');
        applyTheme(theme);
        window.setTimeout(() => finishShift(shift), 360);
        return;
      }

      setLightPath(theme);

      /* Um novo clique no meio do caminho encerra esta troca e começa a seguinte. */
      const transition = document.startViewTransition(() => {
        root.classList.add('theme-transition-active');
        applyTheme(theme);
      });
      transition.ready.catch(() => {});
      transition.finished.catch(() => {}).then(() => finishShift(shift));
    };

    const toggleTheme = () => {
      const nextTheme = targetTheme === 'light' ? 'dark' : 'light';
      hasSavedPreference = true;

      try {
        localStorage.setItem('site-theme', nextTheme);
      } catch (error) {
        // O tema continua funcional mesmo quando o armazenamento está bloqueado.
      }

      changeTheme(nextTheme);
    };

    toggle.addEventListener('click', toggleTheme);

    /* Durante a troca o navegador entrega todos os cliques à raiz da página. Se caiu em
       cima do botão, vale como clique nele, para dar para voltar atrás no meio do caminho. */
    root.addEventListener('click', (event) => {
      if (!currentShift || event.target !== root) return;

      const rect = toggle.getBoundingClientRect();
      const isOverToggle = event.clientX >= rect.left && event.clientX <= rect.right
        && event.clientY >= rect.top && event.clientY <= rect.bottom;

      if (isOverToggle) toggleTheme();
    });

    listenForMediaChange(systemTheme, (event) => {
      if (hasSavedPreference) return;
      changeTheme(event.matches ? 'light' : 'dark');
    });

    document.addEventListener('site-language-change', () => {
      applyTheme(root.dataset.theme === 'light' ? 'light' : 'dark');
    });

    applyTheme(root.dataset.theme === 'light' ? 'light' : 'dark');
  }

  // Rastro do cursor: uma fita fina que segue a ponta da seta, afina até sumir e se recolhe
  // sozinha quando o mouse para. São pontos em fila, cada um indo atrás do anterior, em passos
  // de tempo fixos, então o movimento é igual em telas de 60, 120 ou 240 Hz.
  function initCursorTrail() {
    const canvas = document.querySelector('#cursor-trail');
    const supportsFinePointer = window.matchMedia('(hover: hover) and (pointer: fine)').matches;

    if (!canvas || !supportsFinePointer || prefersReducedMotion) return;

    const context = canvas.getContext('2d');
    if (!context) return;

    const POINTS = 26;
    const STEP = 1000 / 240;
    const FOLLOW = 1 - Math.exp(-STEP / 11);
    const MAX_LENGTH = 420;
    const MAX_WIDTH = 3.8;
    const MAX_PIXELS = 8300000;
    // Perto do que se clica ou se lê com atenção, o rastro sai da frente.
    const QUIET = 'a, button, input, textarea, select, label, summary, dialog, [role="button"], [role="tab"]';

    const xs = new Float32Array(POINTS);
    const ys = new Float32Array(POINTS);
    const pointer = { x: 0, y: 0 };
    const previous = { x: 0, y: 0 };
    let placed = false;
    let quiet = false;
    let presence = 0;
    let frame = null;
    let lastTime = 0;
    let remainder = 0;
    let painted = null;

    const resize = () => {
      const { innerWidth: width, innerHeight: height } = window;
      const budget = Math.sqrt(MAX_PIXELS / Math.max(1, width * height));
      const ratio = Math.min(window.devicePixelRatio || 1, 2, budget);
      canvas.width = Math.round(width * ratio);
      canvas.height = Math.round(height * ratio);
      context.setTransform(ratio, 0, 0, ratio, 0, 0);
      painted = null;
    };

    const clear = () => {
      if (painted) context.clearRect(...painted);
      painted = null;
    };

    const advance = (elapsed) => {
      remainder += elapsed;
      const steps = Math.floor(remainder / STEP);
      remainder -= steps * STEP;
      for (let step = 1; step <= steps; step += 1) {
        const progress = step / steps;
        let leadX = previous.x + ((pointer.x - previous.x) * progress);
        let leadY = previous.y + ((pointer.y - previous.y) * progress);
        for (let index = 0; index < POINTS; index += 1) {
          xs[index] += (leadX - xs[index]) * FOLLOW;
          ys[index] += (leadY - ys[index]) * FOLLOW;
          leadX = xs[index];
          leadY = ys[index];
        }
      }
      if (steps) {
        previous.x = pointer.x;
        previous.y = pointer.y;
      }
    };

    // Linha central da fita, da ponta da seta até o fim, já com a distância percorrida.
    const centerLine = () => {
      const line = [{ x: pointer.x, y: pointer.y, at: 0 }];
      for (let index = 0; index < POINTS; index += 1) {
        const last = line[line.length - 1];
        const distance = Math.hypot(xs[index] - last.x, ys[index] - last.y);
        if (distance > 0.75) line.push({ x: xs[index], y: ys[index], at: last.at + distance });
      }
      return line;
    };

    const edge = (points, move) => {
      if (move) context.moveTo(points[0].x, points[0].y);
      else context.lineTo(points[0].x, points[0].y);
      for (let index = 1; index < points.length - 1; index += 1) {
        const current = points[index];
        const next = points[index + 1];
        context.quadraticCurveTo(current.x, current.y, (current.x + next.x) / 2, (current.y + next.y) / 2);
      }
      const last = points[points.length - 1];
      context.lineTo(last.x, last.y);
    };

    const paint = () => {
      clear();
      const line = centerLine();
      const total = line[line.length - 1].at;
      if (line.length < 3 || total < 3 || presence < 0.01) return;

      // Quanto mais rápido, mais longa, mas o crescimento perde força e nunca cruza a tela.
      const length = total / (1 + (total / MAX_LENGTH));
      const width = MAX_WIDTH * presence * Math.min(1, length / 70);
      const left = [];
      const right = [];
      for (let index = 0; index < line.length; index += 1) {
        const point = line[index];
        const before = line[Math.max(0, index - 1)];
        const after = line[Math.min(line.length - 1, index + 1)];
        const span = Math.hypot(after.x - before.x, after.y - before.y) || 1;
        const position = Math.min(1, point.at / length);
        const half = (width / 2) * Math.min(1, 0.25 + (position * 9)) * ((1 - position) ** 1.15);
        const normalX = (-(after.y - before.y) / span) * half;
        const normalY = ((after.x - before.x) / span) * half;
        left.push({ x: point.x + normalX, y: point.y + normalY });
        right.push({ x: point.x - normalX, y: point.y - normalY });
        if (position === 1) break;
      }

      const ink = document.body.classList.contains('light-mode') ? '18, 18, 22' : '255, 255, 255';
      const fade = context.createRadialGradient(pointer.x, pointer.y, 0, pointer.x, pointer.y, length);
      fade.addColorStop(0, `rgba(${ink}, ${0.86 * presence})`);
      fade.addColorStop(1, `rgba(${ink}, ${0.12 * presence})`);
      context.fillStyle = fade;
      context.beginPath();
      edge(left, true);
      edge(right.reverse(), false);
      context.closePath();
      context.fill();

      const all = left.concat(right);
      const minX = Math.min(...all.map((point) => point.x)) - 3;
      const minY = Math.min(...all.map((point) => point.y)) - 3;
      painted = [
        minX,
        minY,
        Math.max(...all.map((point) => point.x)) + 3 - minX,
        Math.max(...all.map((point) => point.y)) + 3 - minY
      ];
    };

    const draw = (time) => {
      const elapsed = Math.min(64, time - lastTime);
      lastTime = time;
      const visible = placed && !quiet && !document.body.classList.contains('cursor-effect-off');
      presence += ((visible ? 1 : 0) - presence) * (1 - Math.exp(-elapsed / (visible ? 90 : 60)));
      advance(elapsed);
      paint();

      const settled = Math.hypot(pointer.x - xs[POINTS - 1], pointer.y - ys[POINTS - 1]) < 0.5;
      if (settled) {
        clear();
        frame = null;
      } else {
        frame = window.requestAnimationFrame(draw);
      }
    };

    const wake = () => {
      if (frame || document.hidden) return;
      lastTime = performance.now();
      remainder = 0;
      frame = window.requestAnimationFrame(draw);
    };

    // Ao entrar na janela, a fita nasce onde o mouse está, sem riscar a tela até lá.
    const place = () => {
      xs.fill(pointer.x);
      ys.fill(pointer.y);
      previous.x = pointer.x;
      previous.y = pointer.y;
      presence = 0;
      placed = true;
    };

    const leave = () => {
      placed = false;
      if (frame) window.cancelAnimationFrame(frame);
      frame = null;
      clear();
    };

    document.addEventListener('pointermove', (event) => {
      if (event.pointerType === 'touch') return;
      pointer.x = event.clientX;
      pointer.y = event.clientY;
      quiet = event.buttons !== 0 || Boolean(event.target.closest?.(QUIET));
      if (!placed) place();
      wake();
    }, { passive: true });

    document.documentElement.addEventListener('pointerleave', leave);
    window.addEventListener('blur', leave);
    document.addEventListener('visibilitychange', () => {
      if (document.hidden) leave();
    });
    window.addEventListener('resize', resize, { passive: true });
    resize();
  }

  function initCommunityStory() {
    const section = document.querySelector('[data-community-story]');
    const viewport = section?.querySelector('[data-community-viewport]');
    const track = section?.querySelector('[data-community-track]');
    const panels = [...(section?.querySelectorAll('[data-community-panel]') || [])];
    const pagination = section?.querySelector('[data-community-pagination]');
    const status = section?.querySelector('[data-community-status]');
    const previousButton = section?.querySelector('[data-community-prev]');
    const nextButton = section?.querySelector('[data-community-next]');

    if (!section || !viewport || !track || panels.length < 2) return;

    let frame = null;
    let slideAnimationFrame = null;
    let activeIndex = 0;
    let resizeFrame = null;
    let heightFrame = null;
    let isProgrammaticScroll = false;
    let scrollSettleTimer = null;
    let autoplayTimer = null;
    let pointerPaused = false;
    let focusPaused = false;
    let readingPaused = false;
    let keyboardMode = false;
    let paginationButtons = [];
    let sectionInView = !('IntersectionObserver' in window);

    const autoplayDelay = 5000;

    const clampIndex = (index) => Math.max(0, Math.min(panels.length - 1, index));
    const getPanelTitle = (index) => panels[index]?.querySelector('h3')?.textContent?.trim() || '';

    const updatePaginationLabels = () => {
      if (!pagination) return;

      const isEnglish = document.documentElement.dataset.language === 'en';
      const groupLabel = isEnglish ? 'Select community event' : 'Selecionar evento da comunidade';
      const goToLabel = isEnglish ? 'Go to event' : 'Ir para o evento';
      const connector = isEnglish ? 'of' : 'de';

      pagination.setAttribute('aria-label', groupLabel);
      paginationButtons.forEach((button, index) => {
        button.setAttribute('aria-label', `${goToLabel} ${index + 1} ${connector} ${panels.length}: ${getPanelTitle(index)}`);
      });
    };

    const renderPagination = () => {
      if (!pagination) return;

      const indicators = panels.map((_, index) => {
        const indicator = document.createElement('button');
        indicator.className = 'community-story__indicator';
        indicator.type = 'button';
        indicator.dataset.communityIndex = String(index);
        return indicator;
      });

      if (typeof pagination.replaceChildren === 'function') {
        pagination.replaceChildren(...indicators);
      } else {
        pagination.textContent = '';
        indicators.forEach((indicator) => pagination.appendChild(indicator));
      }
      paginationButtons = [...pagination.querySelectorAll('[data-community-index]')];
      updatePaginationLabels();
    };

    const syncViewportHeight = () => {
      if (heightFrame) window.cancelAnimationFrame(heightFrame);
      heightFrame = window.requestAnimationFrame(() => {
        heightFrame = null;
        const panelHeight = panels[activeIndex]?.offsetHeight || 0;
        if (panelHeight > 0) viewport.style.height = `${Math.ceil(panelHeight)}px`;
      });
    };

    const updateStatus = (index) => {
      const isEnglish = document.documentElement.dataset.language === 'en';
      const prefix = isEnglish ? 'Event' : 'Evento';
      const connector = isEnglish ? 'of' : 'de';
      const message = `${prefix} ${index + 1} ${connector} ${panels.length}: ${getPanelTitle(index)}`;

      if (status) status.textContent = message;
    };

    const syncAutoplayIndicatorState = () => {
      const isPaused = pointerPaused || focusPaused || readingPaused || document.hidden || !sectionInView;
      section.classList.toggle('is-community-autoplay-paused', isPaused);
    };

    const restartActiveIndicatorAnimation = () => {
      const activeIndicator = pagination?.querySelector('.community-story__indicator.is-active');
      if (!activeIndicator) return;

      activeIndicator.classList.remove('is-active');
      void activeIndicator.offsetWidth;
      activeIndicator.classList.add('is-active');
    };

    const updateNextButtonLabel = (index = activeIndex) => {
      if (!nextButton) return;

      const isEnglish = document.documentElement.dataset.language === 'en';
      const isLastPanel = index === panels.length - 1;
      const label = isLastPanel
        ? (isEnglish ? 'Return to first event' : 'Voltar ao primeiro evento')
        : (isEnglish ? 'Next event' : 'Próximo evento');

      nextButton.setAttribute('aria-label', label);
      nextButton.setAttribute('title', label);
    };

    const updatePreviousButtonLabel = (index = activeIndex) => {
      if (!previousButton) return;

      const isEnglish = document.documentElement.dataset.language === 'en';
      const isFirstPanel = index === 0;
      const label = isFirstPanel
        ? (isEnglish ? 'Go to last event' : 'Ir para o último evento')
        : (isEnglish ? 'Previous event' : 'Evento anterior');

      previousButton.setAttribute('aria-label', label);
      previousButton.setAttribute('title', label);
    };

    const stopAutoplay = () => {
      if (!autoplayTimer) return;
      window.clearTimeout(autoplayTimer);
      autoplayTimer = null;
    };

    const scheduleAutoplay = () => {
      stopAutoplay();
      syncAutoplayIndicatorState();
      if (pointerPaused || focusPaused || readingPaused || document.hidden || !sectionInView) return;

      restartActiveIndicatorAnimation();

      autoplayTimer = window.setTimeout(() => {
        autoplayTimer = null;
        const nextIndex = (activeIndex + 1) % panels.length;
        goToPanel(nextIndex);
        scheduleAutoplay();
      }, autoplayDelay);
    };

    const updateControls = (index) => {
      activeIndex = clampIndex(index);
      previousButton?.removeAttribute('disabled');
      nextButton?.removeAttribute('disabled');
      updatePreviousButtonLabel(activeIndex);
      updateNextButtonLabel(activeIndex);

      panels.forEach((panel, panelIndex) => {
        const isActive = panelIndex === activeIndex;
        panel.classList.toggle('is-active', isActive);
        if ('inert' in panel) panel.inert = !isActive;
        panel.setAttribute('aria-hidden', String(!isActive));

        if (isActive) {
          panel.setAttribute('aria-current', 'true');
        } else {
          panel.removeAttribute('aria-current');
        }
      });

      paginationButtons.forEach((button, buttonIndex) => {
        const isActive = buttonIndex === activeIndex;
        const isComplete = buttonIndex < activeIndex;
        button.classList.toggle('is-active', isActive);
        button.classList.toggle('is-complete', isComplete);
        if (isActive) button.setAttribute('aria-current', 'true');
        else button.removeAttribute('aria-current');
      });

      updateStatus(activeIndex);
      syncViewportHeight();
    };

    const syncFromScroll = () => {
      frame = null;
      const scrollRange = Math.max(1, viewport.scrollWidth - viewport.clientWidth);
      const progress = Math.max(0, Math.min(1, viewport.scrollLeft / scrollRange));
      const nextIndex = clampIndex(Math.round(progress * (panels.length - 1)));

      if (!isProgrammaticScroll && nextIndex !== activeIndex) updateControls(nextIndex);

      if (isProgrammaticScroll) return;

      if (scrollSettleTimer) window.clearTimeout(scrollSettleTimer);
      scrollSettleTimer = window.setTimeout(() => {
        const settledProgress = Math.max(0, Math.min(1, viewport.scrollLeft / scrollRange));
        const settledIndex = clampIndex(Math.round(settledProgress * (panels.length - 1)));
        if (settledIndex !== activeIndex) updateControls(settledIndex);
      }, 140);
    };

    const requestSync = () => {
      if (frame) return;
      frame = window.requestAnimationFrame(syncFromScroll);
    };

    const cancelSlideAnimation = () => {
      if (slideAnimationFrame) window.cancelAnimationFrame(slideAnimationFrame);
      slideAnimationFrame = null;
      isProgrammaticScroll = false;
      viewport.classList.remove('is-animating');
    };

    const getPanelScrollLeft = (panel) => {
      const viewportRect = viewport.getBoundingClientRect();
      const panelRect = panel.getBoundingClientRect();
      return viewport.scrollLeft + panelRect.left - viewportRect.left;
    };

    const easeInOutCubic = (progress) => (
      progress < 0.5
        ? 4 * progress * progress * progress
        : 1 - Math.pow(-2 * progress + 2, 3) / 2
    );

    const goToPanel = (index, behavior = 'smooth') => {
      const nextIndex = clampIndex(index);
      const panel = panels[nextIndex];
      if (!panel) return;

      cancelSlideAnimation();
      if (scrollSettleTimer) window.clearTimeout(scrollSettleTimer);

      const startLeft = viewport.scrollLeft;
      const targetLeft = getPanelScrollLeft(panel);
      const distance = targetLeft - startLeft;

      updateControls(nextIndex);

      if (behavior === 'auto' || Math.abs(distance) < 1) {
        viewport.scrollLeft = targetLeft;
        requestSync();
        return;
      }

      const duration = prefersReducedMotion ? 320 : 760;
      const startedAt = performance.now();
      isProgrammaticScroll = true;
      viewport.classList.add('is-animating');

      const animate = (timestamp) => {
        const elapsed = timestamp - startedAt;
        const progress = Math.min(1, elapsed / duration);
        viewport.scrollLeft = startLeft + distance * easeInOutCubic(progress);

        if (progress < 1) {
          slideAnimationFrame = window.requestAnimationFrame(animate);
          return;
        }

        viewport.scrollLeft = targetLeft;
        slideAnimationFrame = null;
        isProgrammaticScroll = false;
        viewport.classList.remove('is-animating');
        requestSync();
      };

      slideAnimationFrame = window.requestAnimationFrame(animate);
    };

    previousButton?.addEventListener('click', () => {
      goToPanel((activeIndex - 1 + panels.length) % panels.length);
      scheduleAutoplay();
    });
    nextButton?.addEventListener('click', () => {
      goToPanel((activeIndex + 1) % panels.length);
      scheduleAutoplay();
    });

    pagination?.addEventListener('click', (event) => {
      const indicator = event.target.closest('[data-community-index]');
      if (!indicator || !pagination.contains(indicator)) return;

      goToPanel(Number(indicator.dataset.communityIndex));
      scheduleAutoplay();
    });

    viewport.addEventListener('keydown', (event) => {
      const commands = {
        ArrowLeft: (activeIndex - 1 + panels.length) % panels.length,
        ArrowRight: (activeIndex + 1) % panels.length,
        Home: 0,
        End: panels.length - 1
      };

      if (!(event.key in commands)) return;
      event.preventDefault();
      goToPanel(commands[event.key]);
      scheduleAutoplay();
    });

    viewport.addEventListener('scroll', requestSync, { passive: true });
    viewport.addEventListener('pointerdown', () => {
      pointerPaused = true;
      cancelSlideAnimation();
      stopAutoplay();
      syncAutoplayIndicatorState();
    }, { passive: true });

    // O slide não troca enquanto a pessoa lê o pop-up de um nome.
    document.addEventListener('site-insight-change', (event) => {
      readingPaused = event.detail.open;
      scheduleAutoplay();
    });

    const resumeAfterPointer = () => {
      if (!pointerPaused) return;
      pointerPaused = false;
      scheduleAutoplay();
    };

    window.addEventListener('pointerup', resumeAfterPointer, { passive: true });
    viewport.addEventListener('pointercancel', resumeAfterPointer, { passive: true });

    document.addEventListener('keydown', () => {
      keyboardMode = true;
    }, true);

    document.addEventListener('pointerdown', () => {
      keyboardMode = false;
    }, true);

    section.addEventListener('focusin', (event) => {
      if (!keyboardMode) return;
      focusPaused = true;
      stopAutoplay();
      syncAutoplayIndicatorState();
    });

    section.addEventListener('focusout', () => {
      window.requestAnimationFrame(() => {
        const focusedElement = document.activeElement;
        focusPaused = Boolean(
          keyboardMode
          && section.contains(focusedElement)
        );
        scheduleAutoplay();
      });
    });

    document.addEventListener('visibilitychange', () => {
      if (document.hidden) {
        stopAutoplay();
      } else {
        scheduleAutoplay();
      }
      syncAutoplayIndicatorState();
    });

    if ('IntersectionObserver' in window) {
      const sectionObserver = new IntersectionObserver((entries) => {
        const entry = entries[0];
        sectionInView = Boolean(entry?.isIntersecting);

        if (sectionInView) {
          scheduleAutoplay();
        } else {
          stopAutoplay();
          syncAutoplayIndicatorState();
        }
      }, {
        threshold: 0.04,
        rootMargin: '160px 0px'
      });

      sectionObserver.observe(section);
    }

    if ('ResizeObserver' in window) {
      const panelResizeObserver = new ResizeObserver((entries) => {
        if (entries.some((entry) => entry.target === panels[activeIndex])) syncViewportHeight();
      });
      panels.forEach((panel) => panelResizeObserver.observe(panel));
    }

    window.addEventListener('resize', () => {
      if (resizeFrame) window.cancelAnimationFrame(resizeFrame);
      resizeFrame = window.requestAnimationFrame(() => {
        resizeFrame = null;
        goToPanel(activeIndex, 'auto');
      });
    }, { passive: true });

    document.addEventListener('site-language-change', () => {
      updateStatus(activeIndex);
      updatePaginationLabels();
      updatePreviousButtonLabel(activeIndex);
      updateNextButtonLabel(activeIndex);
    });
    renderPagination();
    updateControls(0);
    scheduleAutoplay();
  }

  function initAnimationPerformance() {
    const root = document.documentElement;
    const animatedSections = [...document.querySelectorAll('main > section, body > footer.site-footer')];

    const syncPageVisibility = () => {
      root.classList.toggle('is-page-hidden', document.hidden);
    };

    document.addEventListener('visibilitychange', syncPageVisibility);
    syncPageVisibility();

    if (prefersReducedMotion || !('IntersectionObserver' in window)) return;

    const observer = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        entry.target.classList.toggle('is-animation-paused', !entry.isIntersecting);
      });
    }, {
      threshold: 0,
      rootMargin: '180px 0px'
    });

    animatedSections.forEach((section) => observer.observe(section));
  }

  document.addEventListener('DOMContentLoaded', () => {
    finishLoading();
    initProjectFilters();
    initProjectLightbox();
    initToolkitTabs();
    initHeaderControls();
    initContactButtons();
    initThemeToggle();
    initCursorTrail();
    initCommunityStory();
    initAnimationPerformance();
    preloadImagesNear(document.getElementById('hard-skills'));
    preloadImagesNear(document.getElementById('comunidade'));
    initCertificationCarousel();
  });

  // Certificações no celular: carrossel que passa sozinho, centraliza cada card,
  // mostra bolinhas de posição e pausa enquanto a pessoa toca ou arrasta.
  function initCertificationCarousel() {
    const track = document.querySelector('[data-cert-carousel]');
    const dotsWrap = document.querySelector('[data-cert-dots]');
    if (!track || !dotsWrap) return;

    const cards = [...track.querySelectorAll('.formation-badge-card')];
    if (cards.length < 2) return;

    const mobileQuery = window.matchMedia('(max-width: 620px)');
    const AUTOPLAY_MS = 3800;
    const RESUME_AFTER_MS = 6000;
    let activeIndex = 0;
    let timer = null;
    let resumeTimer = null;
    let isVisible = false;
    let isPaused = false;
    let scrollFrame = null;

    const dots = cards.map((_, index) => {
      const dot = document.createElement('span');
      dot.className = 'formation-badges__dot';
      dotsWrap.appendChild(dot);
      return dot;
    });

    const setActive = (index) => {
      activeIndex = index;
      dots.forEach((dot, dotIndex) => dot.classList.toggle('is-active', dotIndex === index));
      cards.forEach((card, cardIndex) => card.classList.toggle('is-current', cardIndex === index));
    };

    const nearestIndex = () => {
      const center = track.scrollLeft + track.clientWidth / 2;
      let best = 0;
      let bestDistance = Infinity;
      cards.forEach((card, index) => {
        const cardCenter = card.offsetLeft + card.offsetWidth / 2;
        const distance = Math.abs(cardCenter - center);
        if (distance < bestDistance) {
          bestDistance = distance;
          best = index;
        }
      });
      return best;
    };

    const goTo = (index) => {
      const card = cards[index];
      if (!card) return;
      const left = card.offsetLeft - (track.clientWidth - card.offsetWidth) / 2;
      track.scrollTo({ left, behavior: prefersReducedMotion ? 'auto' : 'smooth' });
      setActive(index);
    };

    const stop = () => {
      window.clearInterval(timer);
      timer = null;
    };

    const start = () => {
      stop();
      if (prefersReducedMotion || !mobileQuery.matches || !isVisible || isPaused || document.hidden) return;
      timer = window.setInterval(() => goTo((activeIndex + 1) % cards.length), AUTOPLAY_MS);
    };

    const pauseForInteraction = () => {
      isPaused = true;
      stop();
      window.clearTimeout(resumeTimer);
      resumeTimer = window.setTimeout(() => {
        isPaused = false;
        start();
      }, RESUME_AFTER_MS);
    };

    track.addEventListener('scroll', () => {
      if (scrollFrame) return;
      scrollFrame = window.requestAnimationFrame(() => {
        scrollFrame = null;
        setActive(nearestIndex());
      });
    }, { passive: true });

    ['pointerdown', 'touchstart', 'wheel', 'focusin'].forEach((type) => {
      track.addEventListener(type, pauseForInteraction, { passive: true });
    });
    // Hover só pausa com mouse de verdade; no toque, o pointerdown já pausa e retoma sozinho.
    track.addEventListener('pointerenter', (event) => {
      if (event.pointerType !== 'mouse') return;
      isPaused = true;
      stop();
    });
    track.addEventListener('pointerleave', (event) => {
      if (event.pointerType !== 'mouse') return;
      isPaused = false;
      start();
    });

    if ('IntersectionObserver' in window) {
      new IntersectionObserver((entries) => {
        isVisible = entries.some((entry) => entry.isIntersecting);
        if (isVisible) start();
        else stop();
      }, { threshold: 0.35 }).observe(track);
    } else {
      isVisible = true;
    }

    document.addEventListener('visibilitychange', () => (document.hidden ? stop() : start()));
    const onBreakpoint = () => {
      setActive(mobileQuery.matches ? nearestIndex() : 0);
      start();
    };
    if (mobileQuery.addEventListener) mobileQuery.addEventListener('change', onBreakpoint);
    else mobileQuery.addListener(onBreakpoint);

    setActive(0);
    start();
  }
})();
