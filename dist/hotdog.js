const canvas = document.querySelector('.hotdog-model');
const gl = canvas.getContext('webgl', { alpha: true, antialias: false });

if (gl) {
  try {
    startHotdog();
  } catch (error) {
    console.warn('Using the still hot dog image.', error);
  }
}

function startHotdog() {
  const vertexSource = `
    attribute vec2 position;
    varying vec2 screen;
    void main() {
      screen = position;
      gl_Position = vec4(position, 0.0, 1.0);
    }
  `;
  const fragmentSource = `
    precision mediump float;
    varying vec2 screen;
    uniform float angle;
    uniform float separation;
    const float bunDrop = 0.30;

    float capsule(vec3 p, float halfLength, float radius) {
      p.x -= clamp(p.x, -halfLength, halfLength);
      return length(p) - radius;
    }

    float bun(vec3 p, float side) {
      p -= vec3(0.0, -0.09 - bunDrop * separation, side * 0.22);
      return capsule(p / vec3(1.0, 1.25, 0.88), 0.85, 0.29) * 0.88;
    }

    float sauce(vec3 p, float side) {
      p -= separation * vec3(0.0, 0.52 + side * 0.035, side * 0.07);
      float x = clamp(p.x, -0.94, 0.94);
      float z = side * 0.09 + 0.048 * sin(16.0 * x + side * 0.55);
      return length(vec3(p.x - x, p.y - 0.355, (p.z - z) * 0.79)) - 0.044;
    }

    vec2 scene(vec3 p) {
      vec2 hit = vec2(min(bun(p, -1.0), bun(p, 1.0)), 0.0);
      float sausage = capsule(p - vec3(0.0, 0.09 + 0.20 * separation, 0.0), 0.98, 0.255);
      if (sausage < hit.x) hit = vec2(sausage, 1.0);
      float ketchup = sauce(p, -1.0);
      if (ketchup < hit.x) hit = vec2(ketchup, 2.0);
      float mustard = sauce(p, 1.0);
      if (mustard < hit.x) hit = vec2(mustard, 3.0);
      return hit;
    }

    vec3 normalAt(vec3 p) {
      vec2 e = vec2(0.004, 0.0);
      return normalize(vec3(
        scene(p + e.xyy).x - scene(p - e.xyy).x,
        scene(p + e.yxy).x - scene(p - e.yxy).x,
        scene(p + e.yyx).x - scene(p - e.yyx).x
      ));
    }

    vec3 rotateY(vec3 p) {
      float c = cos(angle);
      float s = sin(angle);
      return vec3(c * p.x - s * p.z, p.y, s * p.x + c * p.z);
    }

    void main() {
      vec3 ray = normalize(vec3(0.0, -0.56, -1.0));
      vec3 up = vec3(0.0, -ray.z, ray.y);
      vec3 origin = -ray * 3.0 + 1.35 * (vec3(screen.x, 0.0, 0.0) + screen.y * up);
      origin = rotateY(origin);
      ray = rotateY(ray);

      float travel = 0.0;
      vec3 p;
      vec2 hit;
      for (int i = 0; i < 64; i++) {
        p = origin + ray * travel;
        hit = scene(p);
        if (hit.x < 0.003 || travel > 5.0) break;
        travel += hit.x * 0.83;
      }

      if (hit.x >= 0.003 || travel > 5.0) {
        gl_FragColor = vec4(0.0);
        return;
      }

      vec3 normal = normalAt(p);
      vec3 light = rotateY(normalize(vec3(-0.45, 0.83, 0.35)));
      vec3 color = mix(vec3(0.73, 0.33, 0.075), vec3(1.0, 0.74, 0.37),
                       smoothstep(-0.25, 0.25, p.y + bunDrop * separation));
      if (hit.y == 1.0) color = vec3(0.75, 0.23, 0.15);
      if (hit.y == 2.0) color = vec3(0.94, 0.075, 0.045);
      if (hit.y == 3.0) color = vec3(1.0, 0.77, 0.06);
      float diffuse = max(dot(normal, light), 0.0);
      float gloss = pow(max(dot(normal, normalize(light - ray)), 0.0), 24.0);
      gl_FragColor = vec4(color * (0.47 + 0.59 * diffuse) + gloss * 0.18, 1.0);
    }
  `;

  const program = gl.createProgram();
  for (const [type, source] of [[gl.VERTEX_SHADER, vertexSource], [gl.FRAGMENT_SHADER, fragmentSource]]) {
    const shader = gl.createShader(type);
    gl.shaderSource(shader, source);
    gl.compileShader(shader);
    if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS)) {
      throw new Error(gl.getShaderInfoLog(shader));
    }
    gl.attachShader(program, shader);
    gl.deleteShader(shader);
  }
  gl.linkProgram(program);
  if (!gl.getProgramParameter(program, gl.LINK_STATUS)) {
    throw new Error(gl.getProgramInfoLog(program));
  }
  gl.useProgram(program);

  const vertices = gl.createBuffer();
  gl.bindBuffer(gl.ARRAY_BUFFER, vertices);
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
  const position = gl.getAttribLocation(program, 'position');
  gl.enableVertexAttribArray(position);
  gl.vertexAttribPointer(position, 2, gl.FLOAT, false, 0, 0);
  const angleUniform = gl.getUniformLocation(program, 'angle');
  const separationUniform = gl.getUniformLocation(program, 'separation');
  const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)');
  const root = document.documentElement;
  let frame;
  let previousTime;
  let angle = 0.48;
  let targetSeparation = Number(root.classList.contains('show-about'));
  let separation = targetSeparation;

  const observer = new ResizeObserver(drawStill);
  const aboutObserver = new MutationObserver(() => {
    targetSeparation = Number(root.classList.contains('show-about'));
    if (reducedMotion.matches) {
      separation = targetSeparation;
      drawStill();
    }
  });

  function draw() {
    gl.uniform1f(angleUniform, angle);
    const easedSeparation = separation * separation * (3 - 2 * separation);
    gl.uniform1f(separationUniform, easedSeparation * 1.15);
    gl.drawArrays(gl.TRIANGLES, 0, 3);
  }

  function drawStill() {
    const width = canvas.clientWidth;
    if (!width) return;
    const pixels = Math.min(80, Math.max(24, Math.round(width / 3.5)));
    if (canvas.width !== pixels || canvas.height !== pixels) {
      canvas.width = canvas.height = pixels;
      gl.viewport(0, 0, pixels, pixels);
    }
    draw();
  }

  function animate(time) {
    if (previousTime !== undefined) {
      const elapsed = Math.min(time - previousTime, 80);
      angle = (angle + elapsed * 2 * Math.PI / 24000) % (2 * Math.PI);
      const difference = targetSeparation - separation;
      separation += Math.sign(difference) * Math.min(Math.abs(difference), elapsed / 620);
    }
    previousTime = time;
    draw();
    frame = requestAnimationFrame(animate);
  }

  function syncMotion() {
    cancelAnimationFrame(frame);
    previousTime = undefined;
    if (reducedMotion.matches) {
      separation = targetSeparation;
      drawStill();
    } else if (!document.hidden) {
      frame = requestAnimationFrame(animate);
    }
  }

  canvas.addEventListener('webglcontextlost', () => {
    cancelAnimationFrame(frame);
    observer.disconnect();
    aboutObserver.disconnect();
    reducedMotion.removeEventListener('change', syncMotion);
    document.removeEventListener('visibilitychange', syncMotion);
    canvas.hidden = true;
  }, { once: true });

  canvas.hidden = false;
  drawStill();
  observer.observe(canvas);
  aboutObserver.observe(root, { attributes: true, attributeFilter: ['class'] });
  reducedMotion.addEventListener('change', syncMotion);
  document.addEventListener('visibilitychange', syncMotion);
  syncMotion();
}
