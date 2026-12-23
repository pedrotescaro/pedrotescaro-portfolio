(() => {
  const insights = {
    'heal-plus': {
      initials: 'H+',
      image: './src/imagens/healplus-plataforma.webp',
      imagePosition: 'center 30%',
      pt: {
        eyebrow: 'Projeto em destaque',
        title: 'Heal+',
        meta: 'Saúde digital · Pesquisa · Em equipe',
        description: 'Plataforma de apoio ao acompanhamento clínico de feridas, desenvolvida em equipe, que reúne pacientes, imagens, avaliações e evolução.',
        note: 'Projeto de bolsa ligado à RNP, apresentado em feiras de tecnologia.',
        imageAlt: 'Página inicial da plataforma Heal+'
      },
      en: {
        eyebrow: 'Featured project',
        title: 'Heal+',
        meta: 'Digital health · Research · Team project',
        description: 'A platform that supports clinical wound monitoring, built by a team, bringing patients, images, assessments and progress together.',
        note: 'Fellowship project linked to RNP, presented at technology fairs.',
        imageAlt: 'Home page of the Heal+ platform'
      }
    },
    feteps: {
      initials: '16',
      image: './src/imagens/tooltips/feteps-evento.jpg',
      imagePosition: 'center',
      pt: {
        eyebrow: 'Sobre o evento',
        title: '16ª FETEPS',
        meta: 'Feira Tecnológica · Centro Paula Souza',
        description: 'Evento do Centro Paula Souza que reúne projetos desenvolvidos por estudantes para apresentar soluções, pesquisa aplicada e inovação tecnológica.',
        note: 'O App HEAL foi apresentado como projeto expositor.',
        imageAlt: 'Público reunido durante a FETEPS',
        credit: 'Foto: FETEPS · Centro Paula Souza'
      },
      en: {
        eyebrow: 'About the event',
        title: '16th FETEPS',
        meta: 'Technology Fair · Centro Paula Souza',
        description: 'An event organized by Centro Paula Souza that brings together student projects to showcase solutions, applied research, and technological innovation.',
        note: 'The HEAL App was presented as an exhibiting project.',
        imageAlt: 'Audience gathered during FETEPS',
        credit: 'Photo: FETEPS · Centro Paula Souza'
      }
    },
    'linus-torvalds': {
      person: true,
      initials: 'LT',
      image: './src/imagens/tooltips/linus-torvalds.webp',
      imagePosition: 'center 24%',
      pt: {
        eyebrow: 'Quem é?',
        title: 'Linus Torvalds',
        meta: 'Criador do Linux e do Git',
        description: 'Engenheiro de software responsável pela criação do kernel Linux e do Git, duas tecnologias fundamentais para o desenvolvimento moderno.',
        note: 'A frase reforça a importância de transformar ideias em código.',
        imageAlt: 'Foto de Linus Torvalds',
        credit: 'Foto: kuvaaja · Wikimedia · CC BY-SA 3.0'
      },
      en: {
        eyebrow: 'Who is he?',
        title: 'Linus Torvalds',
        meta: 'Creator of Linux and Git',
        description: 'Software engineer responsible for creating the Linux kernel and Git, two technologies that are fundamental to modern development.',
        note: 'The quote highlights the importance of turning ideas into code.',
        imageAlt: 'Photo of Linus Torvalds',
        credit: 'Photo: kuvaaja · Wikimedia · CC BY-SA 3.0'
      }
    },
    'fatec-ferraz': {
      image: './src/imagens/tooltips/fatec-ferraz.webp',
      imagePosition: 'center',
      pt: {
        title: 'Fatec Ferraz de Vasconcelos',
        meta: 'Centro Paula Souza · 2024 — 2026',
        description: 'Faculdade pública de tecnologia do Centro Paula Souza, onde curso Análise e Desenvolvimento de Sistemas.',
        imageAlt: 'Campus da Fatec Ferraz de Vasconcelos',
        credit: 'Foto: Fatec Ferraz · Centro Paula Souza'
      },
      en: {
        title: 'Fatec Ferraz de Vasconcelos',
        meta: 'Centro Paula Souza · 2024 — 2026',
        description: 'A public technology college within Centro Paula Souza, where I study Systems Analysis and Development.',
        imageAlt: 'Fatec Ferraz de Vasconcelos campus',
        credit: 'Photo: Fatec Ferraz · Centro Paula Souza'
      }
    },
    'ifsp-suzano': {
      image: './src/imagens/tooltips/ifsp-suzano.webp',
      imagePosition: 'center',
      pt: {
        title: 'IFSP Campus Suzano',
        meta: 'Instituto Federal · 2021 — 2023',
        description: 'Instituição pública federal onde concluí o Ensino Médio integrado ao Técnico em Automação Industrial.',
        imageAlt: 'Vista aérea do IFSP Campus Suzano',
        credit: 'Foto: Divulgação · IFSP Suzano'
      },
      en: {
        title: 'IFSP Suzano Campus',
        meta: 'Federal Institute · 2021 — 2023',
        description: 'A federal public institution where I completed High School integrated with an Industrial Automation technical program.',
        imageAlt: 'Aerial view of the IFSP Suzano Campus',
        credit: 'Photo: Courtesy of IFSP Suzano'
      }
    },
    'guilherme-campos': {
      person: true,
      initials: 'GC',
      image: './src/imagens/tooltips/guilherme-campos.jpg?v=2',
      imagePosition: 'center',
      pt: {
        eyebrow: 'Time Heal+',
        title: 'Guilherme Alves de Campos',
        meta: 'Desenvolvimento e apresentação',
        description: 'Integrante do time que colaborou no desenvolvimento do Heal+ e na apresentação do projeto na XII Feira Tecnológica da Fatec Ferraz.',
        note: 'Abra o nome para visitar o LinkedIn.',
        imageAlt: 'Foto de perfil de Guilherme Alves de Campos',
        credit: 'Foto e perfil no LinkedIn'
      },
      en: {
        eyebrow: 'Heal+ team',
        title: 'Guilherme Alves de Campos',
        meta: 'Development and presentation',
        description: 'Team member who collaborated on Heal+ development and presented the project at the 12th Technology Fair at Fatec Ferraz.',
        note: 'Open the name to visit LinkedIn.',
        imageAlt: 'Profile photo of Guilherme Alves de Campos',
        credit: 'Photo and profile on LinkedIn'
      }
    },
    'paulo-santos': {
      person: true,
      initials: 'PS',
      image: './src/imagens/tooltips/paulo-santos.webp',
      imagePosition: 'center',
      pt: {
        eyebrow: 'Time Heal+',
        title: 'Paulo Henrique Leal Santos',
        meta: 'Desenvolvimento e apresentação',
        description: 'Integrante do time que colaborou no desenvolvimento do Heal+ e na apresentação do projeto na XII Feira Tecnológica da Fatec Ferraz.',
        note: 'Abra o nome para visitar o LinkedIn.',
        imageAlt: 'Foto de perfil de Paulo Henrique Leal Santos',
        credit: 'Foto e perfil no LinkedIn'
      },
      en: {
        eyebrow: 'Heal+ team',
        title: 'Paulo Henrique Leal Santos',
        meta: 'Development and presentation',
        description: 'Team member who collaborated on Heal+ development and presented the project at the 12th Technology Fair at Fatec Ferraz.',
        note: 'Open the name to visit LinkedIn.',
        imageAlt: 'Profile photo of Paulo Henrique Leal Santos',
        credit: 'Photo and profile on LinkedIn'
      }
    },
    'camila-franca': {
      person: true,
      initials: 'CF',
      image: './src/imagens/tooltips/camila-franca.jpg?v=2',
      imagePosition: 'center',
      pt: {
        eyebrow: 'Contribuição ao Heal+',
        title: 'Camila França',
        meta: 'Avaliação e feedback',
        description: 'Contribuiu com avaliação e feedbacks que ajudaram o time a refletir sobre o produto e sua apresentação.',
        note: 'Abra o nome para visitar o LinkedIn.',
        imageAlt: 'Foto de perfil de Camila França',
        credit: 'Foto e perfil no LinkedIn'
      },
      en: {
        eyebrow: 'Heal+ contribution',
        title: 'Camila França',
        meta: 'Review and feedback',
        description: 'Contributed reviews and feedback that helped the team reflect on the product and its presentation.',
        note: 'Open the name to visit LinkedIn.',
        imageAlt: 'Profile photo of Camila França',
        credit: 'Photo and profile on LinkedIn'
      }
    },
    'keven-maximus': {
      person: true,
      initials: 'KM',
      image: './src/imagens/tooltips/keven-maximus.jpg?v=2',
      imagePosition: 'center',
      pt: {
        eyebrow: 'Contribuição ao Heal+',
        title: 'Keven Maximus',
        meta: 'Avaliação e feedback',
        description: 'Contribuiu com avaliação e feedbacks que ajudaram o time a refletir sobre o produto e sua apresentação.',
        note: 'Abra o nome para visitar o LinkedIn.',
        imageAlt: 'Foto de perfil de Keven Maximus',
        credit: 'Foto e perfil no LinkedIn'
      },
      en: {
        eyebrow: 'Heal+ contribution',
        title: 'Keven Maximus',
        meta: 'Review and feedback',
        description: 'Contributed reviews and feedback that helped the team reflect on the product and its presentation.',
        note: 'Open the name to visit LinkedIn.',
        imageAlt: 'Profile photo of Keven Maximus',
        credit: 'Photo and profile on LinkedIn'
      }
    }
  };

  const initTooltipCards = () => {
    if (!document.querySelector('[data-insight-card]')) return;
    if (document.querySelector('#portfolio-insight-tooltip')) return;

    // Guardar as fotos baixadas evita pedir de novo ao servidor a cada cartão.
    const photos = [];
    const preloadInsightImages = () => {
      Object.values(insights).forEach((insight) => {
        if (!insight.image) return;
        const preload = new Image();
        preload.decoding = 'async';
        preload.src = insight.image;
        photos.push(preload);
      });
    };

    const scheduleInsightPreload = () => {
      if (typeof window.requestIdleCallback === 'function') {
        window.requestIdleCallback(preloadInsightImages, { timeout: 3500 });
      } else {
        window.setTimeout(preloadInsightImages, 1800);
      }
    };

    if (document.readyState === 'complete') {
      scheduleInsightPreload();
    } else {
      window.addEventListener('load', scheduleInsightPreload, { once: true });
    }

    const tooltip = document.createElement('aside');
    tooltip.id = 'portfolio-insight-tooltip';
    tooltip.className = 'portfolio-insight-tooltip';
    tooltip.setAttribute('role', 'tooltip');
    tooltip.setAttribute('aria-hidden', 'true');
    tooltip.innerHTML = `
      <div class="portfolio-insight-tooltip__card" data-insight-surface>
        <figure class="portfolio-insight-tooltip__media" data-insight-media hidden>
          <img alt="" data-insight-image decoding="async">
        </figure>
        <div class="portfolio-insight-tooltip__head">
          <strong data-insight-title></strong>
          <span data-insight-meta></span>
        </div>
        <p data-insight-description></p>
        <small data-insight-footer>
          <span data-insight-credit></span>
          <i class="fa-solid fa-arrow-up-right-from-square" aria-hidden="true"></i>
        </small>
      </div>
    `;
    document.body.appendChild(tooltip);

    const surface = tooltip.querySelector('[data-insight-surface]');
    const media = tooltip.querySelector('[data-insight-media]');
    const image = tooltip.querySelector('[data-insight-image]');
    const credit = tooltip.querySelector('[data-insight-credit]');
    const footer = tooltip.querySelector('[data-insight-footer]');
    const title = tooltip.querySelector('[data-insight-title]');
    const meta = tooltip.querySelector('[data-insight-meta]');
    const description = tooltip.querySelector('[data-insight-description]');

    // Pequena espera para não abrir só porque o mouse passou por cima do nome a caminho de outro
    // lugar. Com um cartão aberto (ou recém-fechado), o próximo abre na hora.
    const OPEN_DELAY = 110;
    const CLOSE_DELAY = 140;
    const WARM_TIME = 300;
    const GAP = 10;
    const MARGIN = 12;

    let activeTrigger = null;
    let activeMode = null;
    let activeLine = null;
    let openTimer = null;
    let hideTimer = null;
    let closedAt = -Infinity;
    let lastInput = 'mouse';

    const isOpen = () => tooltip.classList.contains('is-visible');
    const announce = (open) => {
      document.dispatchEvent(new CustomEvent('site-insight-change', { detail: { open } }));
    };

    const getTrigger = (target) => (
      target instanceof Element ? target.closest('[data-insight-card]') : null
    );

    const getCopy = (trigger) => {
      const insight = insights[trigger?.dataset.insightCard];
      if (!insight) return null;
      const language = document.documentElement.dataset.language === 'en' ? 'en' : 'pt';
      return { insight, copy: insight[language] || insight.pt };
    };

    // Enquanto a foto nova baixa, fica o fundo liso: a do cartão anterior nunca aparece
    // ao lado do nome errado.
    const showPhoto = (source) => {
      image.classList.add('is-loading');
      image.src = source;
      const reveal = () => {
        if (image.getAttribute('src') === source && image.naturalWidth) image.classList.remove('is-loading');
      };
      image.decode().then(reveal, reveal);
    };

    const renderCard = (trigger) => {
      const content = getCopy(trigger);
      if (!content) return false;
      const { insight, copy } = content;

      title.textContent = copy.title;
      // O ponto do meio fica preso à palavra de antes, para nunca começar uma linha.
      meta.textContent = (copy.meta || '').replaceAll(' · ', '\u00a0· ');
      meta.hidden = !copy.meta;
      description.textContent = copy.description;
      credit.textContent = copy.credit || '';
      footer.hidden = !copy.credit;

      tooltip.classList.toggle('is-person', Boolean(insight.person));
      tooltip.classList.toggle('is-link', trigger.matches('a[href]'));

      media.hidden = !insight.image;
      if (insight.image) {
        if (image.getAttribute('src') !== insight.image) showPhoto(insight.image);
        image.alt = copy.imageAlt || copy.title;
        image.style.objectPosition = insight.imagePosition || 'center';
      } else {
        image.removeAttribute('src');
        image.alt = '';
      }

      return true;
    };

    // Um nome pode ocupar duas linhas: vale a linha em que o mouse está.
    const lineAt = (trigger, point) => {
      const lines = [...trigger.getClientRects()];
      if (!point) return 0;
      const index = lines.findIndex((line) => point.y >= line.top - 2 && point.y <= line.bottom + 2
        && point.x >= line.left - 2 && point.x <= line.right + 2);
      return Math.max(0, index);
    };

    // O cartão fica preso ao nome: acima dele, para não tapar o que vem a seguir no texto (nem
    // os outros nomes da frase), ou abaixo, quando não cabe na tela.
    const positionCard = () => {
      const lines = activeTrigger.getClientRects();
      const word = lines[activeLine] || lines[0];
      if (!word) return;

      const width = tooltip.offsetWidth;
      const height = surface.offsetHeight;
      const roomAbove = word.top - GAP - MARGIN;
      const roomBelow = window.innerHeight - MARGIN - GAP - word.bottom;
      const above = roomAbove >= height || (roomBelow < height && roomAbove > roomBelow);

      const center = word.left + (word.width / 2);
      const left = Math.max(MARGIN, Math.min(center - (width / 2), window.innerWidth - width - MARGIN));
      let edge = above ? word.top - GAP : word.bottom + GAP;
      // Tela baixa demais para os dois lados: encosta na borda em vez de sair da tela.
      if (above) edge = Math.max(edge, height + MARGIN);
      else edge = Math.min(edge, window.innerHeight - MARGIN - height);

      tooltip.dataset.side = above ? 'above' : 'below';
      tooltip.style.transform = `translate3d(${Math.round(left)}px, ${Math.round(edge)}px, 0)`;
      surface.style.transformOrigin = `${Math.round(center - left)}px ${above ? '100%' : '0%'}`;
    };

    const clearTimers = () => {
      window.clearTimeout(openTimer);
      window.clearTimeout(hideTimer);
      openTimer = null;
      hideTimer = null;
    };

    const hideCard = () => {
      clearTimers();
      if (!activeTrigger) return;
      activeTrigger.removeAttribute('data-insight-open');
      activeTrigger = null;
      activeMode = null;
      closedAt = performance.now();
      tooltip.classList.remove('is-visible', 'is-gliding');
      tooltip.setAttribute('aria-hidden', 'true');
      announce(false);
    };

    const scheduleHide = () => {
      window.clearTimeout(hideTimer);
      hideTimer = window.setTimeout(hideCard, CLOSE_DELAY);
    };

    const showCard = (trigger, point = null, mode = 'pointer') => {
      if (!trigger.isConnected || !renderCard(trigger)) return;
      clearTimers();

      // De um nome para outro com o cartão aberto, ele desliza até o novo lugar.
      tooltip.classList.toggle('is-gliding', isOpen());
      if (activeTrigger !== trigger) activeTrigger?.removeAttribute('data-insight-open');

      activeTrigger = trigger;
      activeMode = mode;
      activeLine = lineAt(trigger, point);
      trigger.setAttribute('data-insight-open', 'true');
      tooltip.setAttribute('aria-hidden', 'false');
      positionCard();
      if (!isOpen()) announce(true);
      tooltip.classList.add('is-visible');
    };

    document.addEventListener('pointerover', (event) => {
      if (event.pointerType === 'touch') return;
      if (tooltip.contains(event.target)) {
        window.clearTimeout(hideTimer);
        return;
      }

      const trigger = getTrigger(event.target);
      if (!trigger || trigger.contains(event.relatedTarget)) return;
      if (trigger === activeTrigger) {
        window.clearTimeout(hideTimer);
        return;
      }

      const point = { x: event.clientX, y: event.clientY };
      const isWarm = isOpen() || performance.now() - closedAt < WARM_TIME;
      window.clearTimeout(openTimer);
      if (isWarm) showCard(trigger, point);
      else openTimer = window.setTimeout(showCard, OPEN_DELAY, trigger, point);
    });

    // Sair do nome dá tempo de levar o mouse até o cartão, que continua aberto embaixo dele.
    document.addEventListener('pointerout', (event) => {
      if (event.pointerType === 'touch') return;
      const from = getTrigger(event.target) || (tooltip.contains(event.target) ? tooltip : null);
      if (!from || from.contains(event.relatedTarget)) return;

      window.clearTimeout(openTimer);
      if (activeMode === 'focus' && document.activeElement === activeTrigger) return;
      if (activeTrigger) scheduleHide();
    });

    document.addEventListener('focusin', (event) => {
      const trigger = getTrigger(event.target);
      if (!trigger || lastInput !== 'keyboard') return;
      showCard(trigger, null, 'focus');
    });

    document.addEventListener('focusout', (event) => {
      if (activeMode === 'focus' && getTrigger(event.target) === activeTrigger) hideCard();
    });

    document.addEventListener('pointerdown', (event) => {
      lastInput = event.pointerType || 'mouse';
      if (activeTrigger && !getTrigger(event.target) && !tooltip.contains(event.target)) hideCard();
    }, { passive: true });

    document.addEventListener('click', (event) => {
      // O cartão de uma pessoa leva ao mesmo lugar que o nome dela.
      if (tooltip.contains(event.target)) {
        if (activeTrigger?.matches('a[href]')) window.open(activeTrigger.href, '_blank', 'noopener');
        else if (lastInput === 'touch') hideCard();
        return;
      }

      const trigger = getTrigger(event.target);
      if (!trigger || lastInput !== 'touch') return;

      // No toque, o primeiro abre o cartão; o segundo fecha ou segue o link.
      const wasOpen = activeTrigger === trigger && isOpen();
      if (wasOpen) {
        if (!trigger.matches('a[href]')) event.preventDefault();
        hideCard();
        return;
      }

      event.preventDefault();
      showCard(trigger, { x: event.clientX, y: event.clientY }, 'touch');
    });

    document.addEventListener('keydown', (event) => {
      lastInput = 'keyboard';
      if (event.key === 'Escape') hideCard();
    }, true);

    // Pelo teclado, o próprio navegador rola a página até o nome: o cartão acompanha.
    const followOrHide = () => {
      if (!activeTrigger) {
        window.clearTimeout(openTimer);
        return;
      }
      if (activeMode === 'focus') {
        tooltip.classList.remove('is-gliding');
        positionCard();
      } else {
        hideCard();
      }
    };

    document.addEventListener('site-language-change', hideCard);
    document.addEventListener('scroll', followOrHide, { capture: true, passive: true });
    window.addEventListener('resize', hideCard, { passive: true });
  };

  document.addEventListener('DOMContentLoaded', initTooltipCards);
})();
