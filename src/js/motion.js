// Motion do portfólio: uma mola só para tudo que se mexe.
// A física vem da biblioteca Motion (src/js/vendor/motion-spring.min.js); quem anima é
// o próprio navegador (Web Animations). Com "reduzir movimento" ligado, ou sem suporte,
// tudo aparece direto no estado final.
(() => {
  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const enabled = !reduced
    && Boolean(window.Motion?.spring)
    && typeof Element.prototype.animate === 'function'
    && 'IntersectionObserver' in window;

  // Mola pronta para usar em element.animate(): { duration, easing }.
  const springCache = new Map();
  const spring = (seconds, bounce = 0) => {
    const key = `${seconds}/${bounce}`;
    if (!springCache.has(key)) {
      const [, duration, easing] = String(window.Motion.spring(seconds, bounce)).match(/^([\d.]+)ms (.+)$/);
      springCache.set(key, { duration: Number(duration), easing });
    }
    return springCache.get(key);
  };

  const play = (element, keyframes, { seconds = 0.5, bounce = 0.12, delay = 0 } = {}) => (
    element.animate(keyframes, { ...spring(seconds, bounce), delay, fill: 'backwards' })
  );

  /* ---- Marcador que desliza (filtros, menu do topo e abas) -------------------------
     A camada cobre o grupo inteiro e só o recorte (clip-path) se move. A borda da frente
     sai antes da de trás, então o marcador estica no caminho e se recolhe ao chegar. */
  const GLIDE_MS = 640;
  const GLIDE_STEP = 16;
  const curve = (seconds, bounce) => {
    const generator = window.Motion.spring({ keyframes: [0, 1], visualDuration: seconds, bounce });
    return Array.from({ length: Math.round(GLIDE_MS / GLIDE_STEP) + 1 }, (_, index) => (
      generator.next(index * GLIDE_STEP).value
    ));
  };
  const lead = enabled ? curve(0.26, 0.06) : null;
  const trail = enabled ? curve(0.42, 0.14) : null;

  const offsetWithin = (element, container) => {
    let left = 0;
    let top = 0;
    let node = element;
    while (node && node !== container) {
      left += node.offsetLeft;
      top += node.offsetTop;
      node = node.offsetParent;
    }
    return { left, top };
  };

  const insetAt = (state, elapsed) => {
    if (!state.from || elapsed >= GLIDE_MS) return state.to;
    const index = Math.max(0, elapsed / GLIDE_STEP);
    const low = Math.floor(index);
    const high = Math.min(lead.length - 1, low + 1);
    return state.to.map((target, edge) => {
      const table = state.leading[edge] ? lead : trail;
      const progress = table[low] + ((table[high] - table[low]) * (index - low));
      return state.from[edge] + ((target - state.from[edge]) * progress);
    });
  };

  const glides = new WeakMap();
  const glide = (layer, target, { radius = 12, instant = false, axis = 'both' } = {}) => {
    const container = layer.offsetParent;
    if (!container || !target.offsetWidth) return;

    const origin = offsetWithin(layer, container);
    const position = offsetWithin(target, container);
    const left = position.left - origin.left;
    const top = position.top - origin.top;
    const to = [
      axis === 'x' ? 0 : top,
      layer.offsetWidth - left - target.offsetWidth,
      axis === 'x' ? 0 : layer.offsetHeight - top - target.offsetHeight,
      left
    ];
    slide(layer, to, { radius, instant });
  };

  // Recorte de `layer` até as margens `to` (cima, direita, baixo, esquerda), partindo de
  // onde ele está agora. `leading` diz quais bordas saem na frente; sem ele, são as que avançam.
  const slide = (layer, to, { radius = 12, instant = false, leading = null } = {}) => {
    const shape = (inset) => `inset(${inset.map((value) => `${value.toFixed(2)}px`).join(' ')} round ${radius}px)`;
    const previous = glides.get(layer);
    // O relógio da própria animação diz o que está na tela, mesmo se o quadro atrasou.
    const elapsed = previous?.animation?.playState === 'running' ? (previous.animation.currentTime ?? 0) : Infinity;
    const from = previous ? insetAt(previous, elapsed) : null;

    previous?.animation?.cancel();
    layer.style.clipPath = shape(to);
    layer.classList.add('is-ready');

    const still = !from || from.every((value, edge) => Math.abs(value - to[edge]) < 0.5);
    if (!enabled || instant || still) {
      glides.set(layer, { to });
      return;
    }

    // Cada borda lidera quando o recorte dela diminui, isto é, quando ela avança.
    const state = { from, to, leading: leading ?? to.map((value, edge) => value < from[edge]) };
    state.animation = layer.animate(
      lead.map((_, index) => ({ clipPath: shape(insetAt(state, index * GLIDE_STEP)) })),
      { duration: GLIDE_MS, easing: 'linear' }
    );
    glides.set(layer, state);
  };

  const isSliding = (layer) => glides.get(layer)?.animation?.playState === 'running';

  /* ---- Texto que troca rolando, como um contador ----------------------------------- */
  const swapText = (element, text, direction = 1) => {
    const previous = element.dataset.motionText ?? element.textContent;
    if (previous === text) return;
    element.dataset.motionText = text;

    if (!enabled || !element.offsetParent) {
      element.textContent = text;
      return;
    }

    const make = (value, hidden) => {
      const part = document.createElement('span');
      part.className = 'motion-swap__part';
      part.textContent = value;
      if (hidden) part.setAttribute('aria-hidden', 'true');
      return part;
    };
    const leaving = make(previous, true);
    const entering = make(text, false);
    element.classList.add('motion-swap');
    element.replaceChildren(leaving, entering);
    play(leaving, [{ transform: 'none' }, { transform: `translateY(${direction * -110}%)` }], { seconds: 0.36, bounce: 0 });
    play(entering, [{ transform: `translateY(${direction * 110}%)` }, { transform: 'none' }], { seconds: 0.44, bounce: 0.16 })
      .finished.then(() => {
        if (element.dataset.motionText !== text || !element.contains(entering)) return;
        element.classList.remove('motion-swap');
        element.textContent = text;
      }, () => {});
  };

  /* ---- Grade que se reorganiza (FLIP) ----------------------------------------------
     Quem continua desliza até o lugar novo, quem sai encolhe onde estava e quem entra
     chega em seguida. Pode ser interrompida: a próxima troca parte de onde está. */
  const cardAnimations = new WeakMap();
  let gridAnimation = null;
  const boxOf = (element) => element.getBoundingClientRect();

  // Cartão que ainda não tinha entrado pela rolagem passa a ser só desta animação.
  let entranceObserver = null;
  const releaseCard = (card) => {
    entranceObserver?.unobserve(card);
    card.classList.remove('motion-wait');
    cardAnimations.get(card)?.cancel();
    cardAnimations.delete(card);
    card.classList.remove('is-leaving');
    ['position', 'left', 'top', 'width', 'height'].forEach((property) => card.style.removeProperty(property));
  };

  const rearrange = (grid, cards, next, { direction = 1 } = {}) => {
    const show = () => cards.forEach((card) => {
      releaseCard(card);
      card.hidden = !next.includes(card);
    });
    if (!enabled) {
      show();
      return;
    }

    const isShown = (card) => !card.hidden && !card.classList.contains('is-leaving');
    const current = cards.filter(isShown);
    const before = new Map(current.map((card) => [card, boxOf(card)]));
    const origin = boxOf(grid);
    const startHeight = origin.height;

    gridAnimation?.cancel();
    show();

    current.filter((card) => !next.includes(card)).forEach((card) => {
      const box = before.get(card);
      card.hidden = false;
      card.classList.add('is-leaving');
      Object.assign(card.style, {
        position: 'absolute',
        left: `${box.left - origin.left}px`,
        top: `${box.top - origin.top}px`,
        width: `${box.width}px`,
        height: `${box.height}px`
      });
      const animation = card.animate(
        [{ opacity: 1, transform: 'none' }, { opacity: 0, transform: 'scale(0.94)' }],
        { duration: 170, easing: 'cubic-bezier(0.4, 0, 1, 1)', fill: 'forwards' }
      );
      cardAnimations.set(card, animation);
      animation.finished.then(() => {
        if (cardAnimations.get(card) !== animation) return;
        card.hidden = true;
        releaseCard(card);
      }, () => {});
    });

    let arrivals = 0;
    next.forEach((card) => {
      const box = before.get(card);
      if (!box) {
        cardAnimations.set(card, play(card, [
          { opacity: 0, transform: `translateY(${direction * 34}px) scale(0.96)` },
          { opacity: 1, transform: 'none' }
        ], { seconds: 0.46, bounce: 0.14, delay: 70 + (arrivals * 45) }));
        arrivals += 1;
        return;
      }

      const target = boxOf(card);
      const x = box.left - target.left;
      const y = box.top - target.top;
      if (Math.abs(x) < 1 && Math.abs(y) < 1) return;
      cardAnimations.set(card, play(card, [
        { transform: `translate(${x}px, ${y}px)` },
        { transform: 'none' }
      ], { seconds: 0.46, bounce: 0.1 }));
    });

    const endHeight = grid.offsetHeight;
    if (Math.abs(endHeight - startHeight) > 1) {
      gridAnimation = play(grid, [{ height: `${startHeight}px` }, { height: `${endHeight}px` }], { seconds: 0.44, bounce: 0 });
    }
  };

  /* ---- Entradas ao rolar ------------------------------------------------------------ */

  // Letras soltas perdem o ajuste de espaço entre pares (como "To"). Guardar a posição de
  // cada uma no texto inteiro evita que o título dê um pulo quando o HTML original volta.
  const advancesOf = (node, start, word) => {
    const range = document.createRange();
    let offset = start;
    const boxes = [...word].map((character) => {
      range.setStart(node, offset);
      offset += character.length;
      range.setEnd(node, offset);
      return range.getBoundingClientRect();
    });
    return boxes.map((box, index) => (boxes[index + 1]?.left ?? box.right) - box.left);
  };

  // O título sobe letra por letra por trás de uma máscara; depois o HTML original volta.
  const riseTitle = (title) => {
    const original = title.innerHTML;
    const label = title.textContent.replace(/\s+/g, ' ').trim();
    const letters = [];
    const advances = [];
    const walker = document.createTreeWalker(title, NodeFilter.SHOW_TEXT);
    const nodes = [];
    while (walker.nextNode()) nodes.push(walker.currentNode);

    nodes.forEach((node) => {
      let offset = 0;
      const parts = node.textContent.split(/(\s+)/).filter(Boolean).map((word) => {
        const start = offset;
        offset += word.length;
        if (!word.trim()) return document.createTextNode(' ');
        advances.push(...advancesOf(node, start, word));
        const mask = document.createElement('span');
        mask.className = 'motion-word';
        mask.setAttribute('aria-hidden', 'true');
        [...word].forEach((character) => {
          const letter = document.createElement('span');
          letter.className = 'motion-letter';
          letter.textContent = character;
          mask.appendChild(letter);
          letters.push(letter);
        });
        return mask;
      });
      node.replaceWith(...parts);
    });

    const widths = letters.map((letter) => letter.getBoundingClientRect().width);
    letters.forEach((letter, index) => {
      letter.style.marginRight = `${(advances[index] - widths[index]).toFixed(3)}px`;
    });

    const split = title.innerHTML;
    title.setAttribute('aria-label', label);
    const step = Math.min(26, 320 / letters.length);
    const last = letters.map((letter, index) => play(letter, [
      { transform: 'translateY(108%)' },
      { transform: 'none' }
    ], { seconds: 0.56, bounce: 0.1, delay: index * step })).at(-1);

    last?.finished.then(() => {
      title.removeAttribute('aria-label');
      // Se o idioma mudou no meio, o texto novo já está lá e fica.
      if (title.innerHTML === split) title.innerHTML = original;
    }, () => {});
  };

  const rise = (seconds = 0.52, distance = 26) => (element, delay) => play(element, [
    { opacity: 0, transform: `translateY(${distance}px)` },
    { opacity: 1, transform: 'none' }
  ], { seconds, bounce: 0.1, delay });

  const pop = (element, delay) => play(element, [
    { opacity: 0, transform: 'scale(0.6)' },
    { opacity: 1, transform: 'none' }
  ], { seconds: 0.4, bounce: 0.34, delay });

  const draw = (origin) => (element, delay) => {
    element.style.transformOrigin = origin;
    play(element, [{ transform: 'scaleX(0)' }, { transform: 'none' }], { seconds: 0.6, bounce: 0, delay });
  };

  // [seletor, efeito, intervalo entre irmãos, atraso inicial]
  const ENTRANCES = [
    ['.section-head h2, .section-subtitle', riseTitle],
    ['.section-head__line', draw('center'), 0, 260],
    ['.section-head p', rise(0.52, 16), 0, 140],
    ['.about-reference__content > *', rise(0.52, 22), 55],
    ['.about-reference__card', rise(), 75],
    ['.toolkit-tabbar, .toolkit-reference__navigator', rise(), 80],
    ['.experience-entry-mark', pop, 60],
    ['.experience-entry-company, .experience-entry-tenure, .experience-entry-details, .experience-entry-heading', rise(0.48, 16), 40],
    ['.experience-highlights li', rise(0.48, 16), 55],
    ['.experience-pill', rise(0.4, 10), 28],
    ['.formation-item-logo', pop, 60],
    ['.formation-item-meta, .formation-item-copy', rise(0.48, 18), 50],
    ['.formation-feature', rise(0.56, 32)],
    ['.formation-feature__image', rise(0.62, 44), 0, 160],
    ['.formation-feature__scale i', draw('left'), 90, 220],
    ['.formation-badge-card', rise(0.5, 24), 60],
    ['.formation-actions > *', rise(0.48, 16), 60],
    ['.projects-redesign__sidebar > *', rise(0.48, 18), 45],
    ['.projects-redesign__panel-head', rise(0.48, 14)],
    ['.projects-grid-redesign .project-card', rise(0.56, 40), 70],
    ['.community-story__sticky > :not(.section-head)', rise(0.56, 26), 80],
    ['.contact-redesign__primary .contact-social, .contact-redesign__secondary .contact-social', pop, 45]
  ];

  const initEntrances = () => {
    if (!enabled) return;

    const effects = new Map();
    ENTRANCES.forEach(([selector, effect, step = 0, delay = 0]) => {
      document.querySelectorAll(selector).forEach((element) => {
        if (effects.has(element) || element.closest('.hero-minimal')) return;
        effects.set(element, { effect, step, delay });
        element.classList.add('motion-wait');
      });
    });

    entranceObserver = new IntersectionObserver((entries) => {
      // Irmãos que aparecem juntos entram em sequência, de cima para baixo.
      const queues = new Map();
      entries.filter((entry) => entry.isIntersecting).forEach(({ target, boundingClientRect }) => {
        entranceObserver.unobserve(target);
        // O que ficou para trás numa rolagem rápida aparece pronto, sem animar fora da tela.
        if (boundingClientRect.bottom < 0) {
          target.classList.remove('motion-wait');
          return;
        }
        const { effect, step, delay } = effects.get(target);
        const order = queues.get(effect) ?? 0;
        queues.set(effect, order + 1);
        target.classList.remove('motion-wait');
        effect(target, delay + Math.min(order * step, 420));
      });
    }, { rootMargin: '100000px 0px -9% 0px' });

    // Só começa com as fontes prontas, para nenhum texto trocar de letra no meio da entrada.
    const fonts = Promise.all(['700 1em Raleway', '400 1em Poppins'].map((font) => document.fonts.load(font)));
    const limit = new Promise((resolve) => { window.setTimeout(resolve, 1500); });
    const start = () => effects.forEach((_, element) => entranceObserver.observe(element));
    Promise.race([fonts, limit]).then(start, start);
  };

  window.SiteMotion = { enabled, spring, play, glide, slide, isSliding, swapText, rearrange };
  document.addEventListener('DOMContentLoaded', initEntrances);
})();
