'use client';

import { useEffect, useRef } from 'react';
import * as THREE from 'three';
import { gsap } from '@/lib/anim';

/*
  The hero idea: "extraction".
  Outside the lens the portrait is a quiet monochrome photo. The cursor carries a drop of
  liquid (a gooey metaball with a trailing tail that stretches with speed). Through the
  drop, the photo is read as data: a grid of monospace glyphs picked by brightness, with
  refraction and a chromatic rim at the edge. A DOM tag beside the drop shows the fields
  being "extracted". Only the portrait area is rendered, so the shader stays cheap.
*/

const GLYPHS = ' .·:-=+*#%@';

const vert = /* glsl */ `
varying vec2 vUv;
void main() { vUv = uv; gl_Position = vec4(position.xy, 0.0, 1.0); }
`;

const frag = /* glsl */ `
precision highp float;
uniform sampler2D uImg;
uniform sampler2D uAtlas;
uniform vec2 uRes;        // canvas size, px
uniform vec4 uRect;       // photo rect in canvas px: x, y (bottom), w, h
uniform vec2 uP0;         // drop centre, px
uniform vec2 uP1;         // trailing blobs
uniform vec2 uP2;
uniform vec2 uVel;        // px per frame
uniform float uR;         // drop radius, px
uniform float uTime;
uniform float uCell;      // glyph cell, px
uniform float uGlyphs;    // glyph count in atlas

float smin(float a, float b, float k) {
  float h = clamp(0.5 + 0.5 * (b - a) / k, 0.0, 1.0);
  return mix(b, a, h) - k * h * (1.0 - h);
}

float sdf(vec2 p) {
  vec2 q = p - uP0;
  float sp = length(uVel);
  if (sp > 0.01) {                       // stretch along the motion, keep the area
    vec2 d = uVel / sp;
    float s = 1.0 + clamp(sp * 0.018, 0.0, 0.55);
    float a = dot(q, d), b = dot(q, vec2(-d.y, d.x));
    q = vec2(a / s, b * sqrt(s));
  }
  float ang = atan(q.y, q.x);
  float wob = sin(ang * 3.0 + uTime * 1.7) * 0.035 + sin(ang * 5.0 - uTime * 1.1) * 0.02;
  float d0 = length(q) - uR * (1.0 + wob);
  float d1 = length(p - uP1) - uR * 0.52;
  float d2 = length(p - uP2) - uR * 0.30;
  float k = uR * 0.55;
  return smin(smin(d0, d1, k), d2, k * 0.8);
}

float lum(vec3 c) { return dot(c, vec3(0.2126, 0.7152, 0.0722)); }

vec3 photo(vec2 px) {
  vec2 uv = (px - uRect.xy) / uRect.zw;
  if (uv.x < 0.0 || uv.x > 1.0 || uv.y < 0.0 || uv.y > 1.0) return vec3(0.0);
  return texture2D(uImg, uv).rgb;
}

// same grade as the CSS filter on the fallback <img>: grayscale(1) contrast(1.08) brightness(.9)
vec3 mono(vec3 c) { float g = ((lum(c) - 0.5) * 1.08 + 0.5) * 0.9; return vec3(clamp(g, 0.0, 1.0)); }

void main() {
  vec2 px = gl_FragCoord.xy;
  float d = sdf(px);
  float e = 1.0;
  vec2 n = normalize(vec2(sdf(px + vec2(e, 0.0)) - sdf(px - vec2(e, 0.0)), sdf(px + vec2(0.0, e)) - sdf(px - vec2(0.0, e))) + 1e-5);

  vec3 outside = mono(photo(px));
  float inside = smoothstep(1.2, -1.2, d);
  if (inside <= 0.0) {
    // faint shadow ring just outside the drop
    float sh = smoothstep(26.0, 0.0, d) * 0.35;
    gl_FragColor = vec4(outside * (1.0 - sh), 1.0);
    return;
  }

  // refraction: bend strongly near the rim, little in the middle
  float depth = clamp(-d / (uR * 0.9), 0.0, 1.0);
  float bend = (1.0 - depth) * (1.0 - depth);
  vec2 rp = px - n * bend * uR * 0.42;

  // glyph grid read from the refracted photo
  vec2 cell = floor(rp / uCell);
  vec2 centre = (cell + 0.5) * uCell;
  float lr = lum(photo(centre));
  float l = smoothstep(0.03, 0.62, lr);
  float gi = floor(l * (uGlyphs - 0.001));
  vec2 local = fract(rp / uCell);
  vec2 auv = vec2((gi + local.x) / uGlyphs, local.y);
  float a = texture2D(uAtlas, auv).a;

  vec3 bone = vec3(0.937, 0.918, 0.878);
  vec3 ver = vec3(1.0, 0.29, 0.17);
  vec3 ul = vec3(0.106, 0.169, 0.839);
  // through the drop the photo gets its colour back, tinted, with the data written over it
  vec3 raw = photo(rp);
  vec3 base = mix(raw, ul * 0.6, 0.16) * 0.9 + vec3(0.01, 0.015, 0.05);
  vec3 glyph = mix(bone, ver, smoothstep(0.78, 0.9, lr));
  vec3 col = mix(base, glyph, a * (0.22 + 0.5 * l));

  // chromatic rim and a specular glint: reads as a liquid lens
  float rim = smoothstep(0.0, 1.5, -d) * (1.0 - smoothstep(1.5, 5.0, -d));
  float rimOuter = smoothstep(4.0, 12.0, -d) * (1.0 - smoothstep(12.0, 22.0, -d));
  col = mix(col, vec3(1.0, 0.55, 0.45), rim * 0.55 * max(0.0, n.x));
  col = mix(col, vec3(0.55, 0.65, 1.0), rim * 0.55 * max(0.0, -n.x));
  col += rim * 0.45 + rimOuter * 0.06;
  float spec = pow(max(dot(n, normalize(vec2(-0.6, 0.8))), 0.0), 18.0) * smoothstep(0.0, 16.0, -d) * (1.0 - smoothstep(16.0, 40.0, -d));
  col += spec * 0.5;

  gl_FragColor = vec4(mix(outside, col, inside), 1.0);
}
`;

export type LensField = { k: string; v: string };

type Props = {
  /** the photo box; positioned inside wrapRef */
  boxRef: React.RefObject<HTMLDivElement | null>;
  /** positioned wrapper that holds the photo, the canvas and the tag */
  wrapRef: React.RefObject<HTMLDivElement | null>;
  /** element that receives pointer events (the whole hero) */
  hostRef: React.RefObject<HTMLElement | null>;
  src: string;
  fields: LensField[];
  idleLabel: string;
  onReady: () => void;
};

function buildAtlas(font: string) {
  const size = 64;
  const c = document.createElement('canvas');
  c.width = size * GLYPHS.length;
  c.height = size;
  const g = c.getContext('2d')!;
  g.fillStyle = '#fff';
  g.textAlign = 'center';
  g.textBaseline = 'middle';
  g.font = `600 ${size * 0.78}px ${font}`;
  [...GLYPHS].forEach((ch, i) => g.fillText(ch, i * size + size / 2, size / 2 + size * 0.04));
  return c;
}

export default function ExtractionLens({ boxRef, wrapRef, hostRef, src, fields, idleLabel, onReady }: Props) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const tagRef = useRef<HTMLDivElement>(null);
  const keyRef = useRef<HTMLSpanElement>(null);
  const valRef = useRef<HTMLSpanElement>(null);
  // keep the latest props without re-creating the WebGL context
  const props = useRef({ fields, idleLabel, onReady });
  useEffect(() => { props.current = { fields, idleLabel, onReady }; }, [fields, idleLabel, onReady]);

  useEffect(() => {
    const canvas = canvasRef.current;
    const box = boxRef.current;
    const host = hostRef.current;
    const wrap = wrapRef.current;
    if (!canvas || !box || !host || !wrap) return;

    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({ canvas, antialias: false, alpha: false, powerPreference: 'high-performance' });
    } catch {
      return; // no WebGL: the CSS photo stays
    }
    renderer.outputColorSpace = THREE.LinearSRGBColorSpace;
    const dpr = Math.min(window.devicePixelRatio || 1, 1.5);
    renderer.setPixelRatio(dpr);

    const scene = new THREE.Scene();
    const cam = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1);
    const uniforms = {
      uImg: { value: null as THREE.Texture | null },
      uAtlas: { value: null as THREE.Texture | null },
      uRes: { value: new THREE.Vector2() },
      uRect: { value: new THREE.Vector4() },
      uP0: { value: new THREE.Vector2(-999, -999) },
      uP1: { value: new THREE.Vector2(-999, -999) },
      uP2: { value: new THREE.Vector2(-999, -999) },
      uVel: { value: new THREE.Vector2() },
      uR: { value: 0 },
      uTime: { value: 0 },
      uCell: { value: 10 * dpr },
      uGlyphs: { value: GLYPHS.length },
    };
    const mat = new THREE.ShaderMaterial({ vertexShader: vert, fragmentShader: frag, uniforms });
    const quad = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), mat);
    scene.add(quad);

    // textures
    let ready = 0;
    const markReady = () => { if (++ready === 2) { props.current.onReady(); intro.play(); } };
    const tex = new THREE.TextureLoader().load(src, markReady);
    tex.colorSpace = THREE.NoColorSpace;
    tex.minFilter = THREE.LinearFilter;
    tex.generateMipmaps = false;
    uniforms.uImg.value = tex;
    let atlasTex: THREE.CanvasTexture | null = null;
    const fontName = '"JetBrains Mono Variable", ui-monospace, monospace';
    (document.fonts?.load(`600 48px ${fontName}`) ?? Promise.resolve()).catch(() => {}).then(() => {
      atlasTex = new THREE.CanvasTexture(buildAtlas(fontName));
      atlasTex.colorSpace = THREE.NoColorSpace;
      atlasTex.minFilter = THREE.LinearFilter;
      atlasTex.generateMipmaps = false;
      uniforms.uAtlas.value = atlasTex;
      markReady();
    });

    // layout: the canvas covers the photo box plus a margin so the drop can spill past the edge
    const PAD = 140;
    let W = 0, H = 0, CL = 0, CT = 0;
    // untransformed offsets, so scroll transforms on the wrapper move everything together
    const layout = () => {
      const bl = box.offsetLeft, bt = box.offsetTop, bw = box.offsetWidth, bh = box.offsetHeight;
      const ww = wrap.clientWidth, wh = wrap.clientHeight;
      const left = Math.max(0, bl - PAD);
      const top = Math.max(0, bt - PAD);
      const right = Math.min(ww, bl + bw + PAD);
      const bottom = Math.min(wh, bt + bh);
      W = Math.round(right - left); H = Math.round(bottom - top); CL = left; CT = top;
      Object.assign(canvas.style, { left: `${left}px`, top: `${top}px`, width: `${W}px`, height: `${H}px` });
      renderer.setSize(W, H, false);
      uniforms.uRes.value.set(W * dpr, H * dpr);
      uniforms.uRect.value.set((bl - left) * dpr, (bottom - (bt + bh)) * dpr, bw * dpr, bh * dpr);
      baseR = Math.max(54, Math.min(128, bw * 0.15)) * dpr;
      uniforms.uCell.value = (bw < 500 ? 8 : 10) * dpr;
    };
    const radius = { k: 0 };
    let baseR = 0;
    const ro = new ResizeObserver(layout);
    ro.observe(box);
    ro.observe(wrap);
    layout();

    let fieldIdx = 0;
    let nextField = 0;
    // pointer → drop target (canvas px, origin bottom-left)
    const target = { x: 0, y: 0 };
    const p0 = { x: 0, y: 0 }, p1 = { x: 0, y: 0 }, p2 = { x: 0, y: 0 };
    let lastMove = -1e9;
    let inHero = false;
    const toCanvas = (cx: number, cy: number) => {
      const r = canvas.getBoundingClientRect();
      return { x: (cx - r.left) * dpr, y: (r.bottom - cy) * dpr };
    };
    const onMove = (e: PointerEvent) => {
      if (!inHero || performance.now() - lastMove > 2600) nextField = 0; // name a field right away
      const t = toCanvas(e.clientX, e.clientY);
      target.x = t.x; target.y = t.y;
      lastMove = performance.now();
      inHero = true;
    };
    const onLeave = () => { inHero = false; };
    host.addEventListener('pointermove', onMove, { passive: true });
    host.addEventListener('pointerleave', onLeave);

    // start the drop on the face
    const rect = () => uniforms.uRect.value;
    const face = () => ({ x: rect().x + rect().z * 0.5, y: rect().y + rect().w * 0.74 });
    const f0 = face();
    Object.assign(p0, f0); Object.assign(p1, f0); Object.assign(p2, f0); Object.assign(target, f0);

    const intro = gsap.timeline({ paused: true }).to(radius, { k: 1, duration: 1.4, ease: 'elastic.out(1, 0.55)', delay: 0.6 });

    // tag that names the field under the drop
    const setField = (k: string, v: string) => {
      if (keyRef.current) keyRef.current.textContent = k;
      if (valRef.current) valRef.current.textContent = v;
    };
    setField('', props.current.idleLabel);

    const vel = { x: 0, y: 0 };
    let visible = true;
    const io = new IntersectionObserver(([e]) => { visible = e.isIntersecting; });
    io.observe(host);

    let lastBox = '';
    const tick = (time: number) => {
      if (!visible) return;
      const key = `${box.offsetLeft},${box.offsetTop},${box.offsetWidth},${box.offsetHeight},${wrap.clientWidth},${wrap.clientHeight}`;
      if (key !== lastBox) { lastBox = key; layout(); }
      const now = performance.now();
      const idle = !inHero || now - lastMove > 2600;
      if (idle) {
        // wander gently over the portrait so the effect is visible without a mouse
        const r = rect();
        const t = time * 0.35;
        target.x = r.x + r.z * (0.5 + 0.22 * Math.sin(t * 1.3));
        target.y = r.y + r.w * (0.62 + 0.16 * Math.sin(t * 0.9 + 1.2));
      }
      const px = p0.x, py = p0.y;
      p0.x += (target.x - p0.x) * (idle ? 0.04 : 0.2);
      p0.y += (target.y - p0.y) * (idle ? 0.04 : 0.2);
      p1.x += (p0.x - p1.x) * 0.14; p1.y += (p0.y - p1.y) * 0.14;
      p2.x += (p1.x - p2.x) * 0.1; p2.y += (p1.y - p2.y) * 0.1;
      vel.x += ((p0.x - px) - vel.x) * 0.3;
      vel.y += ((p0.y - py) - vel.y) * 0.3;

      uniforms.uP0.value.set(p0.x, p0.y);
      uniforms.uP1.value.set(p1.x, p1.y);
      uniforms.uP2.value.set(p2.x, p2.y);
      uniforms.uVel.value.set(vel.x, vel.y);
      uniforms.uR.value = baseR * radius.k;
      uniforms.uTime.value = time;
      renderer.render(scene, cam);

      // tag follows the drop (CSS px, from the top-left of the canvas)
      const tag = tagRef.current;
      if (tag) {
        const R = (baseR * radius.k) / dpr;
        const x = CL + p0.x / dpr + R * 0.72 + 14;
        const y = CT + H - p0.y / dpr - R * 0.72 - 10;
        tag.style.transform = `translate3d(${x}px, ${y}px, 0)`;
        tag.style.opacity = radius.k > 0.5 ? '1' : '0';
      }
      const { fields: fs, idleLabel: idleText } = props.current;
      if (now > nextField && fs.length) {
        nextField = now + 2200;
        if (idle && !inHero) { setField('', idleText); }
        else { const f = fs[fieldIdx++ % fs.length]; setField(f.k, f.v); }
      }
    };
    gsap.ticker.add(tick);

    return () => {
      gsap.ticker.remove(tick);
      host.removeEventListener('pointermove', onMove);
      host.removeEventListener('pointerleave', onLeave);
      ro.disconnect();
      io.disconnect();
      intro.kill();
      tex.dispose();
      atlasTex?.dispose();
      mat.dispose();
      quad.geometry.dispose();
      renderer.dispose();
    };
  }, [boxRef, wrapRef, hostRef, src]);

  return (
    <>
      <canvas ref={canvasRef} className="lens-canvas" aria-hidden="true" />
      <div ref={tagRef} className="lens-tag" aria-hidden="true">
        <span ref={keyRef} className="k" />
        <span ref={valRef} className="v" />
      </div>
    </>
  );
}
