// Retrato do hero em 3D.
// O disco inclina com uma mola e a foto ganha volume: um mapa de profundidade
// (hero-profile-depth.webp) diz o quanto cada ponto está perto, e o shader desloca o
// rosto, o cabelo e o fundo em quantidades diferentes. Sem WebGL, a foto comum continua
// lá e só a inclinação funciona. Com "reduzir movimento", o retrato fica parado.
(() => {
  const portrait = document.querySelector('[data-portrait]');
  const face = portrait?.querySelector('.hero-portrait__face');
  const photo = portrait?.querySelector('.hero-portrait__image');
  const hero = portrait?.closest('.hero-minimal');

  if (!hero || !face || !photo || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

  const STIFFNESS = 95;
  const DAMPING = 11.5;
  const STEP = 1 / 120;
  const axes = ['x', 'y', 'lift'];
  const value = { x: 0, y: 0, lift: 0 };
  const speed = { x: 0, y: 0, lift: 0 };
  const target = { x: 0, y: 0, lift: 0 };
  let drawPhoto = null;
  let frame = null;
  let previous = 0;

  const render = () => {
    // A luz vem de cima e acompanha o olhar.
    const lightX = (value.x * 0.6) - 0.35;
    const lightY = (value.y * 0.6) - 0.75;
    portrait.style.setProperty('--turn-x', value.x.toFixed(4));
    portrait.style.setProperty('--turn-y', value.y.toFixed(4));
    portrait.style.setProperty('--lift', value.lift.toFixed(4));
    portrait.style.setProperty('--light', `${((Math.atan2(lightX, -lightY) * 180) / Math.PI).toFixed(2)}deg`);
    drawPhoto?.(value.x, value.y, lightX, lightY);
  };

  const tick = (now) => {
    let time = Math.min(0.05, (now - previous) / 1000);
    previous = now;
    for (; time > 0; time -= STEP) {
      const step = Math.min(STEP, time);
      axes.forEach((axis) => {
        speed[axis] += (((target[axis] - value[axis]) * STIFFNESS) - (speed[axis] * DAMPING)) * step;
        value[axis] += speed[axis] * step;
      });
    }

    const settled = axes.every((axis) => (
      Math.abs(target[axis] - value[axis]) < 0.0008 && Math.abs(speed[axis]) < 0.004
    ));
    if (settled) axes.forEach((axis) => { value[axis] = target[axis]; speed[axis] = 0; });
    render();
    frame = settled ? null : window.requestAnimationFrame(tick);
  };

  const wake = () => {
    if (frame) return;
    previous = performance.now();
    frame = window.requestAnimationFrame(tick);
  };

  const lookAt = (clientX, clientY) => {
    const box = portrait.getBoundingClientRect();
    const reach = box.width * 0.55;
    target.x = Math.tanh((clientX - box.left - (box.width / 2)) / reach);
    target.y = Math.tanh((clientY - box.top - (box.height / 2)) / reach);
    wake();
  };

  const rest = () => {
    Object.assign(target, { x: 0, y: 0, lift: 0 });
    wake();
  };

  // Mouse: o retrato acompanha o ponteiro no hero inteiro e avança quando ele chega na foto.
  hero.addEventListener('pointermove', (event) => {
    if (event.pointerType === 'touch') return;
    target.lift = portrait.contains(event.target) ? 1 : 0;
    lookAt(event.clientX, event.clientY);
  }, { passive: true });
  hero.addEventListener('pointerleave', rest);

  // Toque: arrastar o dedo de lado gira a foto; a rolagem da página inclina de leve.
  portrait.addEventListener('pointermove', (event) => {
    if (event.pointerType === 'touch') lookAt(event.clientX, event.clientY);
  }, { passive: true });
  ['pointerup', 'pointercancel'].forEach((type) => portrait.addEventListener(type, (event) => {
    if (event.pointerType === 'touch') rest();
  }));
  if (window.matchMedia('(hover: none)').matches) {
    window.addEventListener('scroll', () => {
      if (window.scrollY > window.innerHeight) return;
      target.y = -Math.min(0.8, window.scrollY / (window.innerHeight * 0.55));
      wake();
    }, { passive: true });
  }

  const VERTEX = `
    attribute vec2 corner;
    varying vec2 at;
    void main() {
      at = vec2(corner.x, -corner.y) * 0.5 + 0.5;
      gl_Position = vec4(corner, 0.0, 1.0);
    }`;

  const FRAGMENT = `
    #ifdef GL_FRAGMENT_PRECISION_HIGH
    precision highp float;
    #else
    precision mediump float;
    #endif
    varying vec2 at;
    uniform sampler2D photo;
    uniform sampler2D depth;
    uniform vec2 turn;
    uniform vec2 light;
    const float STEPS = 28.0;

    float near(vec2 p) { return texture2D(depth, p).r; }

    void main() {
      // A margem de 8% esconde as bordas quando a foto se desloca.
      vec2 p = (at - 0.5) / 1.08 + 0.5;
      vec2 shift = turn * 0.072;

      // Procura, da frente para o fundo, a primeira camada que cobre este ponto.
      float layer = 1.0;
      for (float i = 0.0; i < STEPS; i += 1.0) {
        layer = 1.0 - i / STEPS;
        if (near(p - shift * (layer - 0.5)) >= layer) break;
      }
      // Acerta a altura exata entre essa camada e a anterior, para não serrilhar.
      float half_step = 0.5 / STEPS;
      layer += half_step;
      for (int i = 0; i < 5; i += 1) {
        half_step *= 0.5;
        layer += near(p - shift * (layer - 0.5)) >= layer ? half_step : -half_step;
      }
      vec2 q = p - shift * (layer - 0.5);

      // Relevo: o lado oposto à luz escurece, e o personagem faz sombra no fundo.
      float here = near(q);
      vec2 slope = vec2(
        near(q + vec2(0.022, 0.0)) - near(q - vec2(0.022, 0.0)),
        near(q + vec2(0.0, 0.022)) - near(q - vec2(0.0, 0.022))
      );
      float shade = clamp(dot(slope, light) * 1.5, 0.0, 1.0);
      float cover = smoothstep(0.1, 0.5, near(q + light * 0.055) - here);
      vec3 color = texture2D(photo, q).rgb;
      color *= 1.0 - 0.34 * shade;
      color *= 1.0 - 0.5 * cover;
      gl_FragColor = vec4(color, 1.0);
    }`;

  const load = (source) => new Promise((resolve, reject) => {
    const image = new Image();
    image.onload = () => resolve(image);
    image.onerror = reject;
    image.src = source;
  });

  const initDepth = async () => {
    const canvas = document.createElement('canvas');
    const gl = canvas.getContext('webgl', { alpha: false, antialias: false, powerPreference: 'low-power' });
    if (!gl) return;

    const images = await Promise.all([load(photo.currentSrc || photo.src), load(portrait.dataset.depth)]);
    const program = gl.createProgram();
    [[gl.VERTEX_SHADER, VERTEX], [gl.FRAGMENT_SHADER, FRAGMENT]].forEach(([type, source]) => {
      const shader = gl.createShader(type);
      gl.shaderSource(shader, source);
      gl.compileShader(shader);
      gl.attachShader(program, shader);
    });
    gl.linkProgram(program);
    if (!gl.getProgramParameter(program, gl.LINK_STATUS)) throw new Error(gl.getProgramInfoLog(program));
    gl.useProgram(program);

    gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
    const corner = gl.getAttribLocation(program, 'corner');
    gl.enableVertexAttribArray(corner);
    gl.vertexAttribPointer(corner, 2, gl.FLOAT, false, 0, 0);

    images.forEach((image, unit) => {
      gl.activeTexture(gl.TEXTURE0 + unit);
      gl.bindTexture(gl.TEXTURE_2D, gl.createTexture());
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGB, gl.RGB, gl.UNSIGNED_BYTE, image);
      gl.uniform1i(gl.getUniformLocation(program, unit ? 'depth' : 'photo'), unit);
    });

    const turn = gl.getUniformLocation(program, 'turn');
    const light = gl.getUniformLocation(program, 'light');
    drawPhoto = (x, y, lightX, lightY) => {
      gl.uniform2f(turn, x, y);
      gl.uniform2f(light, lightX, lightY);
      gl.drawArrays(gl.TRIANGLES, 0, 3);
    };

    canvas.className = 'hero-portrait__depth';
    canvas.setAttribute('aria-hidden', 'true');
    canvas.addEventListener('webglcontextlost', () => {
      drawPhoto = null;
      canvas.remove();
    });
    photo.after(canvas);

    new ResizeObserver(() => {
      const size = Math.round(face.clientWidth * Math.min(window.devicePixelRatio || 1, 2));
      if (!size || !drawPhoto) return;
      canvas.width = size;
      canvas.height = size;
      gl.viewport(0, 0, size, size);
      render();
    }).observe(face);
    window.requestAnimationFrame(() => canvas.classList.add('is-ready'));
  };

  // Preparar o shader custa alguns milissegundos: espera a abertura do site terminar.
  // Aí o retrato chega de lado e se endireita, mostrando que tem volume.
  const begin = () => initDepth().catch((error) => {
    console.warn('Retrato sem profundidade:', error);
  }).then(() => {
    if (window.scrollY > window.innerHeight * 0.5 || target.x || target.y) return;
    speed.x = -9;
    speed.y = 4;
    wake();
  });

  const loader = document.querySelector('.loading-screen');
  if (!loader) {
    begin();
    return;
  }
  const waitLoader = new MutationObserver(() => {
    if (loader.isConnected) return;
    waitLoader.disconnect();
    begin();
  });
  waitLoader.observe(loader.parentNode, { childList: true });
})();
