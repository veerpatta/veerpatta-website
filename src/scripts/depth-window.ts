import nearMap from '../assets/depth/building-evening-light.webp?url';

/**
 * Turns one photograph into a window with depth. A small grey map
 * says how near each part is, and the nearer parts slide a little further than the sky when the
 * reader scrolls or moves the pointer. The <img> stays in place underneath for everybody else.
 */
const vertex = `
attribute vec2 corner;
uniform vec2 crop;
uniform vec2 origin;
varying vec2 at;
void main() {
  vec2 unit = vec2(corner.x + 1.0, 1.0 - corner.y) * 0.5;
  at = origin + unit * crop;
  gl_Position = vec4(corner, 0.0, 1.0);
}`;
const fragment = `
precision mediump float;
uniform sampler2D photo;
uniform sampler2D nearness;
uniform vec2 slide;
uniform float walk;
uniform float opened;
varying vec2 at;
const vec2 door = vec2(0.44, 0.46);
void main() {
  // A little closer than the plain photograph, so its own edges never come into view.
  vec2 base = door + (at - door) * mix(1.0, 0.985, opened);
  vec2 p = base;
  for (int i = 0; i < 5; i++) {
    // The 1200 × 630 pupil-free frame is the centred crop of the 4:3 entrance view.
    float near = texture2D(nearness, vec2(p.x, 0.15 + 0.7 * p.y)).r;
    p = base + (near - 0.3) * slide - (base - door) * walk * (0.35 + near);
  }
  gl_FragColor = vec4(texture2D(photo, clamp(p, 0.001, 0.999)).rgb, 1.0);
}`;

const load = (url: string) => new Promise<HTMLImageElement>((resolve, reject) => {
  const image = new Image();
  image.onload = () => resolve(image);
  image.onerror = reject;
  image.src = url;
});

export async function openDepthWindow(scene: HTMLElement, frame: HTMLElement, img: HTMLImageElement): Promise<void> {
  const [near] = await Promise.all([load(nearMap), img.decode().catch(() => undefined)]);
  const canvas = document.createElement('canvas');
  canvas.className = 'depth-canvas';
  canvas.setAttribute('aria-hidden', 'true');
  // A phone that would have to draw this in software keeps the plain photograph.
  const gl = canvas.getContext('webgl', { alpha: false, antialias: false, depth: false, powerPreference: 'low-power', failIfMajorPerformanceCaveat: true });
  if (!gl || !img.naturalWidth) return;

  const program = gl.createProgram()!;
  for (const [type, source] of [[gl.VERTEX_SHADER, vertex], [gl.FRAGMENT_SHADER, fragment]] as const) {
    const shader = gl.createShader(type)!;
    gl.shaderSource(shader, source);
    gl.compileShader(shader);
    gl.attachShader(program, shader);
  }
  gl.linkProgram(program);
  if (!gl.getProgramParameter(program, gl.LINK_STATUS)) return;
  gl.useProgram(program);
  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]), gl.STATIC_DRAW);
  const corner = gl.getAttribLocation(program, 'corner');
  gl.enableVertexAttribArray(corner);
  gl.vertexAttribPointer(corner, 2, gl.FLOAT, false, 0, 0);
  const uniform = (name: string) => gl.getUniformLocation(program, name);
  const texture = (unit: number, source: HTMLImageElement, name: string) => {
    gl.activeTexture(gl.TEXTURE0 + unit);
    gl.bindTexture(gl.TEXTURE_2D, gl.createTexture());
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGB, gl.RGB, gl.UNSIGNED_BYTE, source);
    gl.uniform1i(uniform(name), unit);
  };
  texture(0, img, 'photo');
  texture(1, near, 'nearness');
  const [slide, walk, opened, crop, origin] = ['slide', 'walk', 'opened', 'crop', 'origin'].map(uniform);

  const fit = () => {
    const { clientWidth: w, clientHeight: h } = frame;
    const density = Math.min(devicePixelRatio || 1, 1.5);
    canvas.width = Math.round(w * density);
    canvas.height = Math.round(h * density);
    gl.viewport(0, 0, canvas.width, canvas.height);
    // The same crop as object-fit: cover with the photograph's own object-position.
    const photoShape = img.naturalWidth / img.naturalHeight;
    const across = Math.min(1, w / h / photoShape);
    const down = Math.min(1, photoShape / (w / h));
    const [px, py] = getComputedStyle(img).objectPosition.split(' ').map(value => parseFloat(value) / 100);
    gl.uniform2f(crop, across, down);
    gl.uniform2f(origin, (1 - across) * (px || 0.5), (1 - down) * (py || 0.5));
  };

  // Starts as the plain photograph, so nobody sees two framings at once. It then opens from a step
  // to the side and settles, which shows the depth once without anybody touching it.
  const seen = { x: -1, y: -0.35, z: 0.5, open: 0 };
  const wanted = { x: 0, y: 0, z: 0, open: 1 };
  let visible = true;
  let closed = false;
  let request = 0;
  let before = 0;
  const paint = () => {
    gl.uniform2f(slide, seen.x * 0.012 * seen.open, seen.y * 0.009 * seen.open);
    gl.uniform1f(walk, seen.z * 0.04 * seen.open);
    gl.uniform1f(opened, seen.open);
    gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
    scene.style.setProperty('--look-x', (seen.x * seen.open).toFixed(4));
    scene.style.setProperty('--look-y', (seen.y * seen.open).toFixed(4));
  };
  const step = (now: number) => {
    const ease = 1 - Math.exp(-Math.min(64, now - (before || now - 16)) / 260);
    before = now;
    let moving = 0;
    for (const axis of ['x', 'y', 'z', 'open'] as const) {
      const gap = wanted[axis] - seen[axis];
      seen[axis] += gap * ease;
      moving = Math.max(moving, Math.abs(gap));
    }
    paint();
    request = moving > 0.002 && visible && !closed ? requestAnimationFrame(step) : 0;
  };
  const wake = () => {
    if (request || !visible || closed) return;
    before = 0;
    request = requestAnimationFrame(step);
  };

  const scroll = () => {
    wanted.z = Math.min(1, Math.max(0, scrollY / Math.max(1, scene.offsetTop + scene.offsetHeight)));
    wake();
  };
  addEventListener('scroll', scroll, { passive: true });
  if (matchMedia('(hover: hover) and (pointer: fine)').matches) {
    scene.addEventListener('pointermove', event => {
      const box = scene.getBoundingClientRect();
      wanted.x = ((event.clientX - box.left) / box.width) * 2 - 1;
      wanted.y = ((event.clientY - box.top) / box.height) * 2 - 1;
      wake();
    }, { passive: true });
    scene.addEventListener('pointerleave', () => { wanted.x = 0; wanted.y = 0; wake(); });
  }
  // Losing the graphics context, or a request for less motion, brings the plain photograph back.
  const close = () => {
    closed = true;
    canvas.remove();
    frame.classList.remove('is-deep');
    scene.style.removeProperty('--look-x');
    scene.style.removeProperty('--look-y');
  };
  canvas.addEventListener('webglcontextlost', close);
  matchMedia('(prefers-reduced-motion: reduce)').addEventListener('change', event => { if (event.matches) close(); });

  img.closest('picture')!.after(canvas);
  frame.classList.add('is-deep');
  scroll();
  new ResizeObserver(() => { if (!closed) { fit(); paint(); } }).observe(frame);
  new IntersectionObserver(([entry]) => { visible = entry.isIntersecting; wake(); }).observe(frame);
}
