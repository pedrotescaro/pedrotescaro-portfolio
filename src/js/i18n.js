(() => {
  const root = document.documentElement;

  const contentEntries = [
    { selector: 'title', value: 'Pedro Tescaro — Full Stack Developer' },
    {
      selector: '.hero-header__nav .hero-header__tooltip',
      value: ['Home', 'About me', 'Tools &amp; Software', 'Experience', 'Projects', 'Education', 'Community', 'Contact']
    },
    {
      selector: '.hero-mobile-menu__nav a > span',
      value: ['About me', 'Tools', 'Experience', 'Projects', 'Education', 'Community']
    },
    {
      selector: '.hero-mobile-menu .hero-button--contact',
      value: '<span class="hero-contact__text">Get in touch</span><span class="hero-contact__chip" aria-hidden="true"><span class="hero-contact__plane"><i class="fa-solid fa-paper-plane"></i></span></span>'
    },
    {
      selector: '.hero-minimal__title',
      value: 'Pedro Tescaro<br><strong>Full Stack Developer.</strong>'
    },
    {
      selector: '.hero-minimal__subtitle',
      value: 'I build websites, apps, and systems from start to finish: I design the interface, write the backend, and ship it all.'
    },
    {
      selector: '.hero-minimal__actions a',
      value: [
        'View projects',
        '<span class="hero-contact__text">Get in touch</span><span class="hero-contact__chip" aria-hidden="true"><span class="hero-contact__plane"><i class="fa-solid fa-paper-plane"></i></span></span>'
      ]
    },
    { selector: '.hero-scroll span', value: 'Scroll to explore' },

    { selector: '#sobre-mim .section-head h2', value: 'About me' },
    {
      selector: '.about-reference__content > p:nth-of-type(1)',
      value: 'My journey brings together web, backend, and mobile development. I am currently studying Systems Analysis and Development at <button class="insight-trigger" type="button" data-insight-card="fatec-ferraz" aria-describedby="portfolio-insight-tooltip">FATEC Ferraz de Vasconcelos</button>, and I hold a technical degree in Industrial Automation from <button class="insight-trigger" type="button" data-insight-card="ifsp-suzano" aria-describedby="portfolio-insight-tooltip">IFSP Campus Suzano</button>—an education that strengthened my structured approach to solving problems.'
    },
    {
      selector: '.about-reference__content > p:nth-of-type(2)',
      value: 'I worked as a mobile development intern at <strong>Éboli Tecnologia</strong>, building Flutter interfaces and features for production applications. I also develop, as part of a team, <strong><button class="insight-trigger" type="button" data-insight-card="heal-plus" aria-describedby="portfolio-insight-tooltip">Heal+</button></strong>, a solution that supports healthcare professionals in monitoring patients with wounds. The project now has a fellowship linked to RNP and was presented at the <span class="about-reference__event-name"><strong>16th <button class="insight-trigger" type="button" data-insight-card="feteps" aria-describedby="portfolio-insight-tooltip">FETEPS</button></strong></span>.'
    },
    {
      selector: '.about-reference__quote p',
      value: '“Talk is cheap. Show me the code.”'
    },
    {
      selector: '.about-reference__quote cite',
      value: '— <button class="insight-trigger" type="button" data-insight-card="linus-torvalds" aria-describedby="portfolio-insight-tooltip">Linus Torvalds</button>, creator of Linux'
    },
    {
      selector: '.about-reference__note',
      value: '<em>(This is the idea I bring to every project: learn, build, and turn knowledge into something that works in practice.)</em>'
    },
    {
      selector: '.about-reference__content > p:nth-of-type(4)',
      value: 'Today I am deepening my knowledge of <strong>React Native, TypeScript, JavaScript, Python, and Data/AI</strong>. My goal is to grow as a developer of complete digital products, combining technology, user experience, and real-world impact.'
    },
    { selector: '.about-reference__card h3', value: ['Goal', 'Current focus', 'Next steps'] },
    {
      selector: '.about-reference__card p',
      value: [
        'Grow as a full stack developer and create end-to-end digital products that solve real problems.',
        'Improve my mobile, backend, and Artificial Intelligence skills, with special attention to product, usability, and code quality.',
        'Deepen my knowledge of architecture, cloud, and testing to build safer, faster, and more scalable applications.'
      ]
    },

    { selector: '[data-toolkit] .section-head h2', value: 'Tools &amp; Software' },
    {
      selector: '[data-toolkit] .section-head p',
      value: 'The environment I use across web, mobile, backend, data, and game development projects.'
    },
    { selector: '.toolkit-tab', value: ['Software', 'Tools', 'Languages'] },
    {
      selector: '#toolkit-panel-software > h3',
      value: 'Applications in my development workflow'
    },
    { selector: '#toolkit-tools-code', value: 'Code' },
    { selector: '#toolkit-tools-other', value: 'Other' },
    {
      selector: '#toolkit-panel-languages > h3',
      value: 'Languages and web foundations used in my projects'
    },
    { selector: '#toolkit-languages-frontend', value: 'Web Frontend' },
    { selector: '#toolkit-languages-backend', value: 'Backend' },
    { selector: '#toolkit-languages-mobile', value: 'Mobile Development' },
    { selector: '#toolkit-languages-games', value: 'Systems &amp; Games' },
    { selector: '#toolkit-languages-database', value: 'Databases' },
    { selector: '#toolkit-languages-ai', value: 'AI &amp; Computer Vision' },

    { selector: '#formation-title', value: 'Education' },
    {
      selector: '#educacao .section-head p',
      value: 'My education combines technology, industrial automation, and software development in a continuous learning journey.'
    },
    { selector: '.formation-chip-active', value: 'In progress' },
    { selector: '.formation-chip-done', value: 'Completed' },
    {
      selector: '.formation-item-copy h3',
      value: [
        'Technology Degree in Systems Analysis and Development',
        'High School integrated with an Industrial Automation Technical Program',
        'Computer Science, Game and App Development Course'
      ]
    },
    {
      selector: '.formation-item-copy p',
      value: [
        '<button class="insight-trigger" type="button" data-insight-card="fatec-ferraz" aria-describedby="portfolio-insight-tooltip">FATEC — Ferraz de Vasconcelos College of Technology</button>',
        '<button class="insight-trigger" type="button" data-insight-card="ifsp-suzano" aria-describedby="portfolio-insight-tooltip">IFSP — Federal Institute of São Paulo, Suzano Campus</button>',
        'MEGA School Institute — Training level 8'
      ]
    },
    { selector: '.formation-item:nth-of-type(3) .formation-item-period', value: 'Sep 2019 — Feb 2020' },
    { selector: '#educacao .section-subtitle', value: 'Certifications' },
    { selector: '.formation-feature__label', value: 'English certificate · July 2023' },
    {
      selector: '.formation-feature__text',
      value: 'I passed the Cambridge exam that covers reading, writing, listening, speaking, and use of English. At B2 level, I can work, study, and hold conversations in English independently.'
    },
    {
      selector: '.formation-feature__link',
      value: 'View on LinkedIn <i class="fa-solid fa-arrow-up-right-from-square" aria-hidden="true"></i>'
    },
    {
      selector: '.formation-actions a',
      value: [
        'View Credly profile <i class="fa-solid fa-arrow-right" aria-hidden="true"></i>',
        'Download résumé <i class="fa-solid fa-download" aria-hidden="true"></i>'
      ]
    },

    { selector: '#experience-title', value: 'Experience' },
    {
      selector: '#experiencia .section-head p',
      value: 'Professional experiences that strengthened my development, collaboration, communication, and problem-solving skills.'
    },
    {
      selector: '.experience-entry-tenure',
      value: ['Apr 2026 - Present', 'Nov 2024 - Jul 2025', 'Mar 2022 - Dec 2022']
    },
    {
      selector: '.experience-entry-details',
      value: ['R&amp;D Fellowship · RNP · Remote', '9 months · Internship · Remote', '10 months · Extension Project · On-site']
    },
    { selector: '.experience-entry-role-label', value: 'Role' },
    { selector: '.experience-entry-heading h3', value: ['R&D Fellow — REDI-SUS', 'Mobile Developer', 'Mathematics Instructor'] },
    {
      selector: '.experience-entry:nth-of-type(1) .experience-highlights li',
      value: [
        'Developed software solutions and applied digital health research in the REDI-SUS project, linked to RNP, where I develop the HEAL+ module for wound monitoring and analysis with the team.',
        'Conducted requirements gathering, systems modeling with UML (Use Cases, Sequence, and Activity diagrams), and technical/architectural documentation.',
        'Built and integrated applications, services, and REST APIs for communication and interoperability between modules.',
        'Researched, prepared data, and performed experiments with Computer Vision and Artificial Intelligence for wound image processing and classification.'
      ]
    },
    {
      selector: '.experience-entry:nth-of-type(2) .experience-highlights li',
      value: [
        'Developed Android solutions with Flutter and Dart, focusing on functional interfaces and a strong user experience.',
        'Participated in technical meetings to align requirements, product decisions, and delivery progress.',
        'Solved compatibility, configuration, and troubleshooting issues in real mobile development scenarios.'
      ]
    },
    {
      selector: '.experience-entry:nth-of-type(3) .experience-highlights li',
      value: [
        'Supported students with difficulties in basic Mathematics through online and in-person guidance.',
        'Answered questions from High School and Youth and Adult Education classes, adapting language and approach to each need.',
        'Strengthened communication, teaching, and mentoring skills in an educational setting.'
      ]
    },
    {
      selector: '.experience-entry:nth-of-type(1) .experience-pill',
      value: ['React', 'Next.js', 'TypeScript', 'Node.js', 'Python', 'REST APIs', 'Artificial Intelligence', 'Computer Vision', 'UML']
    },
    {
      selector: '.experience-entry:nth-of-type(3) .experience-pill',
      value: ['Teaching', 'Mentoring', 'Communication', 'Teaching methods', 'Mathematics']
    },

    { selector: '#projetos .section-head h2', value: 'Projects' },
    {
      selector: '#projetos .section-head p',
      value: 'Web products, apps, and studies I took from an idea to something you can open and use.'
    },
    {
      selector: '.project-filter span:not(.project-filter__active)',
      value: ['Featured', 'Web', 'Mobile', 'Games', 'Experiments']
    },
    { selector: '.projects-redesign__sidebar-note', value: 'Select a category' },
    { selector: '[data-project-count-label]', value: 'projects' },
    { selector: '[data-project-expand-prefix]', value: 'Show' },
    { selector: '[data-project-expand-suffix]', value: 'more projects' },
    {
      selector: '[data-project-id="koda"] .project-card__type',
      value: 'JavaScript · Interactive demo'
    },
    {
      selector: '[data-project-id="koda"] .project-card__body > p',
      value: 'Bilingual website for Koda, an open-source code editor built in Rust. The browser demo lets you edit files and accept or reject changes suggested by a simulated agent.'
    },
    {
      selector: '[data-project-id="bateponto"] .project-card__type',
      value: 'JavaScript · Study planner'
    },
    {
      selector: '[data-project-id="bateponto"] .project-card__body > p',
      value: 'An interactive demo of Bate-Ponto. Poc, a stamp mascot, helps you split your study time between the Enem and FUVEST exams, set reminders and stamp your weekly card as you study.'
    },
    {
      selector: '[data-project-id="healplus"] .project-card__type',
      value: 'Digital health · Research · Team project'
    },
    {
      selector: '[data-project-id="healplus"] .project-card__body > p',
      value: 'A platform that brings patients, images, assessments, and wound progress into a single flow, with FHIR R4 interoperability. It is built by a team in a fellowship project linked to RNP (REDI-SUS), where I work on requirements, APIs, and computer vision experiments. It is not in clinical use yet.'
    },
    {
      selector: '[data-project-id="stacklyst"] .project-card__type',
      value: 'Next.js · Supabase · Gamification'
    },
    {
      selector: '[data-project-id="stacklyst"] .project-card__body > p',
      value: 'A gamified social network where developers share projects, follow learning paths, and earn XP with quizzes. It is live and was presented at the 13th Technology Fair at Fatec Ferraz.'
    },
    {
      selector: '[data-project-id="fonema"] .project-card__type',
      value: 'React Native · Python · Firebase'
    },
    {
      selector: '[data-project-id="fonema"] .project-card__body > p',
      value: 'An Android app that supports children’s phonological assessment. The child names the pictures, the app records each word, a Python service compares the production with the expected transcription, and the speech therapist reviews the report in a web panel. It does not diagnose: the decision is always the professional’s.'
    },
    {
      selector: '[data-project-id="elo-financeiro"] .project-card__type',
      value: 'Python · Conversational agent · Team project'
    },
    {
      selector: '[data-project-id="elo-financeiro"] .project-card__body > p',
      value: 'An academic prototype built by a team for IBM SkillsBuild. The analyst asks in Portuguese and the agent shows which customers may go into the red in the coming days and who can fix it with an adjustment. It uses synthetic data and has no official link to any bank.'
    },
    {
      selector: '[data-project-id="auriponto"] .project-card__type',
      value: 'React Native · Expo · Supabase'
    },
    {
      selector: '[data-project-id="auriponto"] .project-card__body > p',
      value: 'An auriculotherapy app with an interactive SVG ear atlas, a protocol library, patient records, a schedule, and PDF reports. In development, with protocols under clinical review and fictitious data in the demo.'
    },
    {
      selector: '[data-project-id="cicure"] .project-card__type',
      value: 'React Native · Expo · Supabase'
    },
    {
      selector: '[data-project-id="cicure"] .project-card__body > p',
      value: 'An app for healthcare professionals to record wound progress: a seven-step assessment, photo comparison, a schedule, and PDF reports, with drafts and offline use. Test version, not yet approved for real patient data.'
    },
    {
      selector: '[data-project-id="vitrine-pix"] .project-card__type',
      value: 'Node.js · TypeScript · PostgreSQL'
    },
    {
      selector: '[data-project-id="vitrine-pix"] .project-card__body > p',
      value: 'A digital products store with Pix checkout in a test environment. The order generates the copy-and-paste code and the status page refreshes on its own every 5 seconds. No payment is real.'
    },
    {
      selector: '[data-project-id="sos-eletrica"] .project-card__type',
      value: 'Business website'
    },
    {
      selector: '[data-project-id="sos-eletrica"] .project-card__body > p',
      value: 'A direct website designed to present technical services and turn visits into quote requests.'
    },
    {
      selector: '[data-project-id="async"] .project-card__type',
      value: 'Electron · Local AI · Open source'
    },
    {
      selector: '[data-project-id="async"] .project-card__body > p',
      value: 'An open-source desktop assistant that helps students and developers write better, learn faster, and build with confidence using local AI.'
    },
    {
      selector: '[data-project-id="sacoly"] .project-card__type',
      value: 'JavaScript · Interactive mascot'
    },
    {
      selector: '[data-project-id="sacoly"] .project-card__body > p',
      value: 'An interactive site about a grocery bag that remembers the list for you. You can toss products into it, chat, and see how much each price went up. Built with plain HTML, CSS, and JavaScript, it is a test version with sample prices.'
    },
    {
      selector: '[data-project-id="opencv-studio"] .project-card__type',
      value: 'Python · OpenCV · PySide6'
    },
    {
      selector: '[data-project-id="opencv-studio"] .project-card__body > p',
      value: 'A desktop image editor with 104 filters, layers, edit history, and a before-and-after comparison. It also handles segmentation, measurements, and video effects. An academic project on digital image processing.'
    },
    {
      selector: '[data-project-id="catkov"] .project-card__type',
      value: 'Godot · Action game'
    },
    {
      selector: '[data-project-id="catkov"] .project-card__body > p',
      value: 'A top-down pixel-art action game. A resistance cat takes on ten bosses across ten missions, with rooms shuffled every run, guns, and tarot cards. The demo is free and runs in the browser, on desktop or mobile.'
    },
    {
      selector: '[data-project-id="blue-star"] .project-card__body > p',
      value: 'A top-down pixel-art action RPG featuring exploration, character progression, and choices that shape the journey.'
    },
    {
      selector: '[data-project-id="aurelis"] .project-card__body > p',
      value: 'An immersive creative-intelligence experience that turns brand signals into visuals, insights, and creative decisions.'
    },
    {
      selector: '[data-project-id="pretext"] .project-card__body > p',
      value: 'An editorial experience where typography and a 3D object dynamically share the same space.'
    },
    {
      selector: '[data-project-id="steel-ball-run"] .project-card__type',
      value: 'TypeScript · Interactive catalog'
    },
    {
      selector: '[data-project-id="steel-ball-run"] .project-card__body > p',
      value: 'A fan catalog of JoJo Part 7 with characters, Stands, a race map, a timeline, and a quiz, plus a mode that hides spoilers. Not officially affiliated.'
    },
    {
      selector: '.project-card__actions a[href*="github.com"]',
      value: 'Source <i class="fa-brands fa-github"></i>'
    },
    {
      selector: '.project-card__actions a:not([href*="github.com"]):not([href*="itch.io"])',
      value: 'Open <i class="fa-solid fa-arrow-up-right-from-square"></i>'
    },
    {
      selector: '.project-card__actions a[href*="itch.io"]',
      value: 'View on itch.io <i class="fa-brands fa-itch-io"></i>'
    },
    // Depois dos rótulos genéricos: a última entrada que casa é a que vale.
    {
      selector: '.project-card__actions a[data-project-cta][href*="/releases/"]',
      value: 'Download APK <i class="fa-solid fa-download"></i>'
    },
    {
      selector: '[data-project-id="healplus"] .project-card__actions a[data-project-cta]',
      value: 'App website <i class="fa-solid fa-arrow-up-right-from-square"></i>'
    },
    {
      selector: '[data-project-id="catkov"] .project-card__actions a[data-project-cta]',
      value: 'Play on itch.io <i class="fa-brands fa-itch-io"></i>'
    },

    {
      selector: '#community-title',
      value: 'Presence in the tech community'
    },
    { selector: '.community-story__panel:nth-of-type(1) .community-story__chapter', value: 'Project &amp; Presentation' },
    { selector: '.community-story__panel:nth-of-type(1) h3', value: '16th FETEPS · HEAL App' },
    {
      selector: '.community-story__panel:nth-of-type(1) .community-story__copy p',
      value: 'Presented the HEAL App as an exhibitor, communicating its proposal, product decisions, and the value of a digital wound-management solution.'
    },
    {
      selector: '.community-story__panel:nth-of-type(1) .community-story__copy > a',
      value: 'View the project <i class="fa-solid fa-arrow-up-right-from-square" aria-hidden="true"></i>'
    },
    { selector: '.community-story__panel:nth-of-type(2) .community-story__chapter', value: 'Health &amp; Innovation' },
    { selector: '.community-story__panel:nth-of-type(2) h3', value: '12th Technology Fair' },
    { selector: '.community-story__panel:nth-of-type(2) .community-story__copy > strong', value: '<button class="insight-trigger" type="button" data-insight-card="fatec-ferraz" aria-describedby="portfolio-insight-tooltip">Fatec Ferraz</button> · June 13, 2026' },
    {
      selector: '.community-story__panel:nth-of-type(2) .community-story__copy > p:not(.community-story__credits)',
      value: 'I presented Heal+, a mobile application for clinical wound monitoring that combines computer vision, artificial intelligence, and mobile development into a practical healthcare solution.'
    },
    {
      selector: '.community-story__panel:nth-of-type(2) .community-story__credits',
      value: 'Project developed with <a class="insight-trigger" href="https://www.linkedin.com/in/guilherme-alves-de-campos/" target="_blank" rel="noopener noreferrer" data-insight-card="guilherme-campos" aria-describedby="portfolio-insight-tooltip">Guilherme Alves de Campos</a> and <a class="insight-trigger" href="https://www.linkedin.com/in/paulo-leal-santos/" target="_blank" rel="noopener noreferrer" data-insight-card="paulo-santos" aria-describedby="portfolio-insight-tooltip">Paulo Henrique Leal Santos</a>, with reviews and feedback from <a class="insight-trigger" href="https://www.linkedin.com/in/camilalopezfranca/" target="_blank" rel="noopener noreferrer" data-insight-card="camila-franca" aria-describedby="portfolio-insight-tooltip">Camila França</a> and <a class="insight-trigger" href="https://www.linkedin.com/in/keven-maximus-64b650207/" target="_blank" rel="noopener noreferrer" data-insight-card="keven-maximus" aria-describedby="portfolio-insight-tooltip">Keven Maximus</a>.'
    },
    {
      selector: '.community-story__panel:nth-of-type(2) .community-story__copy > a',
      value: 'Discover Heal+ <i class="fa-solid fa-arrow-up-right-from-square" aria-hidden="true"></i>'
    },
    { selector: '.community-story__panel:nth-of-type(3) .community-story__chapter', value: 'Entrepreneurship' },
    { selector: '.community-story__panel:nth-of-type(3) .community-story__copy > strong', value: 'Sebrae + <button class="insight-trigger" type="button" data-insight-card="fatec-ferraz" aria-describedby="portfolio-insight-tooltip">Fatec Ferraz</button> · March 20, 2026' },
    {
      selector: '.community-story__panel:nth-of-type(3) .community-story__copy p',
      value: 'Three hours immersed in entrepreneurship, artificial intelligence, and the real challenges faced by people getting started. The event reinforced that a good idea does not have to be unprecedented—it must create value and address a real problem.'
    },
    {
      selector: '.community-story__panel:nth-of-type(3) .community-story__copy > a',
      value: 'View participation <i class="fa-solid fa-arrow-up-right-from-square" aria-hidden="true"></i>'
    },
    { selector: '.community-story__panel:nth-of-type(4) .community-story__chapter', value: 'Health &amp; AI' },
    { selector: '.community-story__panel:nth-of-type(4) h3', value: 'Conecta CPS · Regional Hub 4' },
    {
      selector: '.community-story__panel:nth-of-type(4) .community-story__copy > p:not(.community-story__credits)',
      value: 'I represented Fatec Ferraz de Vasconcelos presenting HEAL+, an intelligent platform for assessing and monitoring chronic wounds, running the system live and exchanging ideas with evaluators, professors, and other students.'
    },
    {
      selector: '.community-story__panel:nth-of-type(4) .community-story__credits',
      value: 'Project developed with <a class="insight-trigger" href="https://www.linkedin.com/in/guilherme-alves-de-campos/" target="_blank" rel="noopener noreferrer" data-insight-card="guilherme-campos" aria-describedby="portfolio-insight-tooltip">Guilherme Alves de Campos</a> and <a class="insight-trigger" href="https://www.linkedin.com/in/paulo-leal-santos/" target="_blank" rel="noopener noreferrer" data-insight-card="paulo-santos" aria-describedby="portfolio-insight-tooltip">Paulo Henrique Leal Santos</a>.'
    },
    {
      selector: '.community-story__panel:nth-of-type(4) .community-story__copy > a',
      value: 'View post <i class="fa-solid fa-arrow-up-right-from-square" aria-hidden="true"></i>'
    },
    { selector: '.community-story__panel:nth-of-type(5) .community-story__chapter', value: 'Artificial Intelligence' },
    { selector: '.community-story__panel:nth-of-type(5) h3', value: 'Dev Immersion · Gemini' },
    {
      selector: '.community-story__panel:nth-of-type(5) .community-story__copy p',
      value: 'Hands-on work with generative AI during the 10th edition of Alura’s Dev Immersion, exploring prototyping, integration, and experimentation with Gemini.'
    },
    {
      selector: '.community-story__panel:nth-of-type(5) .community-story__copy > a',
      value: 'View post <i class="fa-solid fa-arrow-up-right-from-square" aria-hidden="true"></i>'
    },
    { selector: '.community-story__panel:nth-of-type(6) .community-story__chapter', value: 'Community &amp; Programming' },
    { selector: '.community-story__panel:nth-of-type(6) h3', value: '13th Technology Fair' },
    { selector: '.community-story__panel:nth-of-type(6) .community-story__copy > strong', value: '<button class="insight-trigger" type="button" data-insight-card="fatec-ferraz" aria-describedby="portfolio-insight-tooltip">Fatec Ferraz</button> · November 27, 2026' },
    {
      selector: '.community-story__panel:nth-of-type(6) .community-story__copy > p:not(.community-story__credits)',
      value: 'At our last fair in college, I presented Stacklyst, a gamified platform for learning and practicing programming that also connects people who live technology every day, with visitors testing the system live at our booth.'
    },
    {
      selector: '.community-story__panel:nth-of-type(6) .community-story__credits',
      value: 'Project developed with <a class="insight-trigger" href="https://www.linkedin.com/in/guilherme-alves-de-campos/" target="_blank" rel="noopener noreferrer" data-insight-card="guilherme-campos" aria-describedby="portfolio-insight-tooltip">Guilherme Alves de Campos</a> and <a class="insight-trigger" href="https://www.linkedin.com/in/paulo-leal-santos/" target="_blank" rel="noopener noreferrer" data-insight-card="paulo-santos" aria-describedby="portfolio-insight-tooltip">Paulo Henrique Leal Santos</a>.'
    },
    {
      selector: '.community-story__panel:nth-of-type(6) .community-story__copy > a',
      value: 'Discover Stacklyst <i class="fa-solid fa-arrow-up-right-from-square" aria-hidden="true"></i>'
    },

    { selector: '#contact-title', value: 'Contact' },
    {
      selector: '#contato .section-head p',
      value: 'Like my work or want to turn an idea into a product?<br />Reach out through one of the channels below.'
    },
    { selector: '.contact-redesign__secondary-title', value: 'Other links' },
    { selector: '.contact-social[download] span', value: 'Résumé' },
    {
      selector: '.contact-redesign__copyright',
      value: '&copy; 2026 Pedro Tescaro. All rights reserved.'
    }
  ];

  const attributeEntries = [
    {
      selector: 'meta[name="description"]',
      attribute: 'content',
      value: 'Portfolio of Pedro Tescaro, a Full Stack Developer working with web, mobile, backend, data, and game development.'
    },
    { selector: '.hero-header__brand', attribute: 'aria-label', value: 'Back to top' },
    {
      selector: '.formation-feature__image',
      attribute: 'alt',
      value: 'First Certificate in English, level B2, awarded to Pedro Antonio Silvestre Tescaro'
    },
    {
      selector: '.formation-feature__level',
      attribute: 'aria-label',
      value: 'Level B2, independent user, on the European language framework, which runs from A1 to C2'
    },
    { selector: '.section-dots', attribute: 'aria-label', value: 'Section navigation' },
    {
      selector: '.section-dots__dot',
      attribute: 'aria-label',
      value: [
        'Go to home',
        'Go to about me',
        'Go to tools and skills',
        'Go to experience',
        'Go to projects',
        'Go to education',
        'Go to tech community presence',
        'Go to contact'
      ]
    },
    { selector: '.hero-header__nav', attribute: 'aria-label', value: 'Main navigation' },
    {
      selector: '.hero-header__nav a',
      attribute: 'aria-label',
      value: ['Home', 'About me', 'Tools &amp; Software', 'Experience', 'Projects', 'Education', 'Community', 'Contact']
    },
    { selector: '.hero-portrait', attribute: 'aria-label', value: 'Profile photo of Pedro Tescaro' },
    {
      selector: '.hero-portrait__frame',
      attribute: 'aria-label',
      value: 'Pedro Tescaro on GitHub (opens in a new tab)'
    },
    { selector: '.hero-portrait__image', attribute: 'alt', value: 'Profile photo of Pedro Tescaro' },
    { selector: '[data-project-id="koda"] .project-image', attribute: 'alt', value: 'Koda home page with the headline “Código gigante. Editor leve.” and a letter K made of code' },
    {
      selector: '[data-project-id="koda"] .project-card__visual',
      attribute: 'data-project-image-alts',
      value: 'Koda home page with the headline “Código gigante. Editor leve.” and a letter K made of code|Koda demo with config.rs open and the agents panel on the right'
    },
    { selector: '[data-project-id="bateponto"] .project-image', attribute: 'alt', value: 'Bate-Ponto home page with Poc above a weekly study card with two stamps' },
    {
      selector: '[data-project-id="bateponto"] .project-card__visual',
      attribute: 'data-project-image-alts',
      value: 'Bate-Ponto home page with Poc above a weekly study card with two stamps|A scale showing how study time is split between FUVEST and Enem|Reminder board with six notes and a field for adding a task'
    },
    { selector: '[data-project-id="fonema"] .project-image', attribute: 'alt', value: 'Three screens of the Fonema app: patient list, assessment with a picture of a frog and the recorded word, and review with the phonetic transcription' },
    {
      selector: '[data-project-id="fonema"] .project-card__visual',
      attribute: 'data-project-image-alts',
      value: 'Three screens of the Fonema app: patient list, assessment with a picture of a frog and the recorded word, and review with the phonetic transcription|Three screens of the Fonema app: professional area, recording a word with a picture of a car, and assessment setup with the number of pictures|Review in the Fonema web panel: picture of the frog, audio waveform, phonetic keyboard, and the detected sound change, from s to t'
    },
    { selector: '[data-project-id="sacoly"] .project-image', attribute: 'alt', value: 'Sacoly home page: the mascot bag holding a banana and bread, next to the title “Oi, eu sou o Sacoly.”' },
    {
      selector: '[data-project-id="sacoly"] .project-card__visual',
      attribute: 'data-project-image-alts',
      value: 'Sacoly home page: the mascot bag holding a banana and bread, next to the title “Oi, eu sou o Sacoly.”|Illustrated grocery aisle in Sacoly, with the bag in front of the shelves and the list adding up the prices|Price screen of the Sacoly app, with a chart of coffee going from R$ 26.90 to R$ 30.90'
    },
    { selector: '[data-project-id="opencv-studio"] .project-image', attribute: 'alt', value: 'OpenCV Studio editor with a fruit photo split in half: before, and after with a color map' },
    {
      selector: '[data-project-id="opencv-studio"] .project-card__visual',
      attribute: 'data-project-image-alts',
      value: 'OpenCV Studio editor with a fruit photo split in half: before, and after with a color map|OpenCV Studio editor with the same photo split in half: before, and after with Canny edge detection'
    },
    { selector: '[data-project-id="catkov"] .project-image', attribute: 'alt', value: 'Title screen of Catkov: Iron Paw, with the hero cat and a fight in the background' },
    {
      selector: '[data-project-id="catkov"] .project-card__visual',
      attribute: 'data-project-image-alts',
      value: 'Title screen of Catkov: Iron Paw, with the hero cat and a fight in the background|Combat in the Foundry: the cat shoots at four enemies, with guns and ammo in the left panel|Introduction of the boss Kommandant Nacht, from mission 2, in the Cathedral'
    },
    { selector: '.about-reference__cards', attribute: 'aria-label', value: 'Professional goals' },
    { selector: '.toolkit-tabs', attribute: 'aria-label', value: 'Tool categories' },
    { selector: '[data-toolkit-prev]', attribute: 'aria-label', value: 'Previous category' },
    { selector: '[data-toolkit-next]', attribute: 'aria-label', value: 'Next category' },
    { selector: '[data-community-viewport]', attribute: 'aria-label', value: 'Events and community' },
    { selector: '[data-community-viewport]', attribute: 'aria-roledescription', value: 'carousel' },
    { selector: '.community-story__navigator', attribute: 'aria-label', value: 'Event navigation' },
    { selector: '[data-community-prev]', attribute: 'aria-label', value: 'Previous event' },
    { selector: '[data-community-next]', attribute: 'aria-label', value: 'Next event' },
    {
      selector: '[data-community-panel]',
      attribute: 'aria-label',
      value: ['1 of 6', '2 of 6', '3 of 6', '4 of 6', '5 of 6', '6 of 6']
    },
    { selector: '[data-community-panel]', attribute: 'aria-roledescription', value: 'slide' },
    { selector: '.projects-redesign__sidebar', attribute: 'aria-label', value: 'Filter projects' },
    { selector: '.contact-redesign__primary', attribute: 'aria-label', value: 'Primary contact channels' },
    { selector: '.contact-redesign__secondary', attribute: 'aria-label', value: 'Other links by Pedro Tescaro' },
    { selector: '.contact-social[href*="steamcommunity.com"]', attribute: 'aria-label', value: 'Pedro Tescaro on Steam' },
    { selector: '.contact-social[href*="cnpq.br"]', attribute: 'aria-label', value: 'Pedro Tescaro’s Lattes CV (Brazilian academic profile)' },
    { selector: '.contact-social[download]', attribute: 'aria-label', value: 'Download Pedro Tescaro’s résumé' }
  ];

  const originalContent = new WeakMap();
  const originalAttributes = new WeakMap();
  let isSwitching = false;

  const resolveValue = (entry, index) => {
    if (!Array.isArray(entry.value)) return entry.value;
    return entry.value[index] ?? entry.value[entry.value.length - 1];
  };

  const captureOriginals = () => {
    contentEntries.forEach((entry) => {
      document.querySelectorAll(entry.selector).forEach((element) => {
        if (!originalContent.has(element)) originalContent.set(element, element.innerHTML);
      });
    });

    attributeEntries.forEach((entry) => {
      document.querySelectorAll(entry.selector).forEach((element) => {
        if (!originalAttributes.has(element)) originalAttributes.set(element, new Map());
        const attributes = originalAttributes.get(element);
        if (!attributes.has(entry.attribute)) {
          attributes.set(entry.attribute, element.getAttribute(entry.attribute));
        }
      });
    });
  };

  const updateLanguageControl = (language) => {
    const toggle = document.querySelector('[data-language-toggle]');
    const code = document.querySelector('[data-language-code]');
    const tooltip = document.querySelector('[data-language-tooltip]');
    const isEnglish = language === 'en';

    if (code) {
      const label = isEnglish ? 'EN' : 'PT';
      if (window.SiteMotion) window.SiteMotion.swapText(code, label, isEnglish ? 1 : -1);
      else code.textContent = label;
    }
    if (tooltip) tooltip.textContent = isEnglish ? 'Português' : 'English';
    if (toggle) {
      toggle.setAttribute('aria-label', isEnglish ? 'Mudar para português' : 'Switch to English');
    }
  };

  const applyLanguage = (language, persist = true) => {
    const normalizedLanguage = language === 'en' ? 'en' : 'pt';
    const isEnglish = normalizedLanguage === 'en';

    captureOriginals();

    contentEntries.forEach((entry) => {
      document.querySelectorAll(entry.selector).forEach((element, index) => {
        element.innerHTML = isEnglish
          ? resolveValue(entry, index)
          : originalContent.get(element);
      });
    });

    attributeEntries.forEach((entry) => {
      document.querySelectorAll(entry.selector).forEach((element, index) => {
        if (isEnglish) {
          element.setAttribute(entry.attribute, resolveValue(entry, index));
          return;
        }

        const originalValue = originalAttributes.get(element)?.get(entry.attribute);
        if (originalValue === null || originalValue === undefined) {
          element.removeAttribute(entry.attribute);
        } else {
          element.setAttribute(entry.attribute, originalValue);
        }
      });
    });

    root.lang = isEnglish ? 'en' : 'pt-BR';
    root.dataset.language = normalizedLanguage;
    updateLanguageControl(normalizedLanguage);

    if (persist) {
      try {
        localStorage.setItem('site-language', normalizedLanguage);
      } catch (error) {
        // A troca de idioma continua funcional quando o armazenamento está bloqueado.
      }
    }

    document.dispatchEvent(new CustomEvent('site-language-change', {
      detail: { language: normalizedLanguage }
    }));
  };

  const changeLanguage = async () => {
    if (isSwitching) return;

    const toggle = document.querySelector('[data-language-toggle]');
    const nextLanguage = root.dataset.language === 'en' ? 'pt' : 'en';
    isSwitching = true;

    if (toggle) {
      toggle.disabled = true;
      toggle.classList.remove('is-language-changing');
      void toggle.offsetWidth;
      toggle.classList.add('is-language-changing');
    }

    applyLanguage(nextLanguage);

    window.setTimeout(() => {
      if (toggle) {
        toggle.classList.remove('is-language-changing');
        toggle.disabled = false;
      }
      isSwitching = false;
    }, 520);
  };

  document.addEventListener('DOMContentLoaded', () => {
    const initialLanguage = root.dataset.language === 'en' ? 'en' : 'pt';
    const toggle = document.querySelector('[data-language-toggle]');

    applyLanguage(initialLanguage, false);
    toggle?.addEventListener('click', changeLanguage);
  });
})();
