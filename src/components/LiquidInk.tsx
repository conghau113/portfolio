'use client';

import { useEffect, useRef } from 'react';
import * as THREE from 'three';

/*
  Hero ink. The pointer drags a drop of moss-green ink across the whole hero, with
  some inertia; the ink smears, drifts and fades like dye in water. Inside the ink:
    - the portrait shows as a lime halftone (the photo itself is never warped:
      the DOM <Image> beneath stays as it is),
    - any text marked [data-ink-text] shows in solid lime, so the name and copy
      stay readable through the ink instead of disappearing under it.
  The text is copied into a texture word by word from the live DOM (same font,
  same positions), rebuilt on resize and after the intro animation settles.

  Two passes per frame:
    1. trail: ping-pong render targets. prev * decay, advected by a little noise,
       lightly blurred, plus a soft capsule splat from the last pointer position
       to the current one.
    2. ink: threshold the trail with a noisy edge (the liquid outline), fill it
       with the halftone and the lime text, add a thin lime rim.
  The loop sleeps when the ink has faded or the hero is off screen.
*/

const NOISE = /* glsl */ `
vec3 permute(vec3 x){return mod(((x*34.0)+1.0)*x,289.0);}
float snoise(vec2 v){
  const vec4 C=vec4(0.211324865405187,0.366025403784439,-0.577350269189626,0.024390243902439);
  vec2 i=floor(v+dot(v,C.yy)); vec2 x0=v-i+dot(i,C.xx);
  vec2 i1=(x0.x>x0.y)?vec2(1.0,0.0):vec2(0.0,1.0);
  vec4 x12=x0.xyxy+C.xxzz; x12.xy-=i1; i=mod(i,289.0);
  vec3 p=permute(permute(i.y+vec3(0.0,i1.y,1.0))+i.x+vec3(0.0,i1.x,1.0));
  vec3 m=max(0.5-vec3(dot(x0,x0),dot(x12.xy,x12.xy),dot(x12.zw,x12.zw)),0.0); m=m*m; m=m*m;
  vec3 x=2.0*fract(p*C.www)-1.0; vec3 h=abs(x)-0.5; vec3 ox=floor(x+0.5); vec3 a0=x-ox;
  m*=1.79284291400159-0.85373472095314*(a0*a0+h*h);
  vec3 g; g.x=a0.x*x0.x+h.x*x0.y; g.yz=a0.yz*x12.xz+h.yz*x12.yw; return 130.0*dot(m,g);
}`;

const VERT = /* glsl */ `varying vec2 vUv; void main(){ vUv=uv; gl_Position=vec4(position.xy,0.0,1.0); }`;

const TRAIL = /* glsl */ `
precision highp float;
varying vec2 vUv;
uniform sampler2D uPrev;
uniform vec2 uA, uB, uAspect, uTexel;
uniform float uR, uS, uDecay, uTime;
${NOISE}
float seg(vec2 p, vec2 a, vec2 b){ vec2 pa=p-a, ba=b-a; float h=clamp(dot(pa,ba)/max(dot(ba,ba),1e-6),0.0,1.0); return length(pa-ba*h); }
void main(){
  vec2 q = vUv*uAspect*2.2;
  vec2 drift = vec2(snoise(q+vec2(0.0,uTime*0.12)), snoise(q+vec2(7.3,-uTime*0.12)))*0.0021 + vec2(0.0,0.0004);
  vec2 uv = vUv - drift;
  float c = texture2D(uPrev, uv).r;
  float b = texture2D(uPrev, uv+vec2(uTexel.x,0.0)).r + texture2D(uPrev, uv-vec2(uTexel.x,0.0)).r
          + texture2D(uPrev, uv+vec2(0.0,uTexel.y)).r + texture2D(uPrev, uv-vec2(0.0,uTexel.y)).r;
  float v = mix(c, b*0.25, 0.3) * uDecay;
  float d = seg(vUv*uAspect, uA*uAspect, uB*uAspect);
  v += uS * (1.0 - smoothstep(uR*0.35, uR, d));
  gl_FragColor = vec4(min(v, 1.0), 0.0, 0.0, 1.0);
}`;

const INK = /* glsl */ `
precision highp float;
varying vec2 vUv;
uniform sampler2D uTrail, uImg, uText;
uniform vec4 uRect;      // portrait box in canvas uv: x, y, w, h (y up)
uniform vec2 uRes;       // canvas size in device px
uniform float uTime, uCell, uReady;
${NOISE}
void main(){
  float m = texture2D(uTrail, vUv).r;
  vec2 q = vUv*vec2(uRes.x/uRes.y,1.0);
  float e = m + snoise(q*3.2 + vec2(uTime*0.22, -uTime*0.15))*0.11 + snoise(q*9.0 - uTime*0.35)*0.035;
  // pixel-constant edge: a crisp fill and a 1.5 px lime rim just outside it, whatever the trail's slope
  float w = max(fwidth(e), 1e-4);
  float fill = smoothstep(0.30 - w, 0.30 + w, e);
  float rim = (1.0 - smoothstep(0.0, 1.6*w, abs(e - (0.30 - 2.0*w)))) * (1.0 - fill);
  if (fill + rim < 0.003) { gl_FragColor = vec4(0.0); return; }

  // halftone: one dot per cell, size from the portrait's brightness under the cell centre
  vec2 fc = gl_FragCoord.xy;
  vec2 cc = (floor(fc/uCell) + 0.5) * uCell;
  vec2 iuv = (cc/uRes - uRect.xy) / uRect.zw;
  vec4 s = vec4(0.0);
  if (iuv.x > 0.0 && iuv.x < 1.0 && iuv.y > 0.0 && iuv.y < 1.0) s = texture2D(uImg, iuv) * uReady;
  float l = smoothstep(0.22, 0.88, dot(s.rgb, vec3(0.299,0.587,0.114)));   // stretch skin vs. eyes/hair so features read
  float r = uCell*0.5*(0.14*s.a + 0.62*s.a*l) + uCell*0.05;
  float dotv = 1.0 - smoothstep(r-0.9, r+0.9, length(fc-cc));

  vec3 moss = vec3(0.157,0.173,0.125);
  vec3 lime = vec3(0.824,1.0,0.0);
  float depth = 0.8 + 0.2*smoothstep(0.32, 0.6, e);             // darker meniscus at the edge
  vec3 col = mix(moss*depth, lime, dotv*(0.35 + 0.65*s.a));
  float txt = texture2D(uText, vUv).a;                            // page text turns lime inside the ink
  col = mix(col, lime, txt);
  gl_FragColor = vec4(col*fill + lime*rim, fill + rim);
}`;

type Props = {
  /** the element the ink covers (the hero section); text inside marked [data-ink-text] is redrawn in lime */
  area: React.RefObject<HTMLElement | null>;
  /** the portrait box, for the halftone */
  box: React.RefObject<HTMLElement | null>;
  src: string;
};

const STRETCH: [number, CanvasFontStretch][] = [
  [62.5, 'ultra-condensed'], [75, 'extra-condensed'], [87.5, 'condensed'], [93.75, 'semi-condensed'], [100, 'normal'],
  [112.5, 'semi-expanded'], [125, 'expanded'], [150, 'extra-expanded'], [200, 'ultra-expanded'],
];
const stretchKeyword = (v: string): CanvasFontStretch => {
  const n = v.endsWith('%') ? parseFloat(v) : 100;
  return STRETCH.reduce((a, b) => (Math.abs(b[0] - n) < Math.abs(a[0] - n) ? b : a))[1];
};

/** Copies the text of every [data-ink-text] element into a 2D canvas, word by word, at its on-screen position. */
function paintText(ctx: CanvasRenderingContext2D, area: HTMLElement, dpr: number) {
  const a = area.getBoundingClientRect();
  ctx.setTransform(1, 0, 0, 1, 0, 0);
  ctx.clearRect(0, 0, ctx.canvas.width, ctx.canvas.height);
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  ctx.fillStyle = '#fff';
  ctx.textBaseline = 'alphabetic';
  const range = document.createRange();
  document.querySelectorAll<HTMLElement>('[data-ink-text]').forEach((el) => {
    if (el.closest('[data-hide]')) return;
    const er = el.getBoundingClientRect();
    if (er.bottom < a.top || er.top > a.bottom) return;
    const walker = document.createTreeWalker(el, NodeFilter.SHOW_TEXT);
    for (let node = walker.nextNode(); node; node = walker.nextNode()) {
      const parent = node.parentElement;
      if (!parent || parent.closest('[aria-hidden="true"], .sr-only')) continue;
      const cs = getComputedStyle(parent);
      ctx.font = `${cs.fontStyle} ${cs.fontWeight} ${cs.fontSize} ${cs.fontFamily}`;
      ctx.fontStretch = stretchKeyword(cs.fontStretch);
      ctx.letterSpacing = cs.letterSpacing === 'normal' ? '0px' : cs.letterSpacing;
      const raw = node.textContent ?? '';
      const text = cs.textTransform === 'uppercase' ? raw.toLocaleUpperCase() : cs.textTransform === 'lowercase' ? raw.toLocaleLowerCase() : raw;
      const re = /\S+/g;
      for (let m = re.exec(text); m; m = re.exec(text)) {
        range.setStart(node, Math.min(m.index, raw.length));
        range.setEnd(node, Math.min(m.index + m[0].length, raw.length));
        const r = range.getBoundingClientRect();
        if (!r.width) continue;
        const asc = ctx.measureText(m[0]).fontBoundingBoxAscent;
        ctx.fillText(m[0], r.left - a.left, r.top - a.top + asc);
      }
    }
  });
}

export default function LiquidInk({ area, box, src }: Props) {
  const canvas = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const host = area.current, el = box.current, cv = canvas.current;
    if (!host || !el || !cv) return;
    if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;

    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({ canvas: cv, alpha: true, antialias: false, premultipliedAlpha: true, powerPreference: 'high-performance' });
    } catch { return; }
    const dpr = Math.min(devicePixelRatio || 1, 2);
    renderer.setPixelRatio(dpr);
    renderer.setClearColor(0x000000, 0);

    const cam = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1);
    const quad = new THREE.PlaneGeometry(2, 2);
    const rtOpts = { type: THREE.HalfFloatType, minFilter: THREE.LinearFilter, magFilter: THREE.LinearFilter, depthBuffer: false };
    let rtA = new THREE.WebGLRenderTarget(4, 4, rtOpts);
    let rtB = new THREE.WebGLRenderTarget(4, 4, rtOpts);

    const textCanvas = document.createElement('canvas');
    const textCtx = textCanvas.getContext('2d')!;
    const textTex = new THREE.CanvasTexture(textCanvas);
    textTex.colorSpace = THREE.NoColorSpace;
    textTex.minFilter = THREE.LinearFilter;
    textTex.generateMipmaps = false;

    const trailMat = new THREE.ShaderMaterial({
      vertexShader: VERT, fragmentShader: TRAIL,
      uniforms: {
        uPrev: { value: rtA.texture }, uA: { value: new THREE.Vector2(-1, -1) }, uB: { value: new THREE.Vector2(-1, -1) },
        uAspect: { value: new THREE.Vector2(1, 1) }, uTexel: { value: new THREE.Vector2() },
        uR: { value: 0.1 }, uS: { value: 0 }, uDecay: { value: 0.97 }, uTime: { value: 0 },
      },
    });
    const inkMat = new THREE.ShaderMaterial({
      vertexShader: VERT, fragmentShader: INK, blending: THREE.NoBlending, depthTest: false,
      uniforms: {
        uTrail: { value: rtB.texture }, uImg: { value: null as THREE.Texture | null }, uText: { value: textTex },
        uRect: { value: new THREE.Vector4() }, uRes: { value: new THREE.Vector2() },
        uTime: { value: 0 }, uCell: { value: 6 * dpr }, uReady: { value: 0 },
      },
    });
    const trailScene = new THREE.Scene(); trailScene.add(new THREE.Mesh(quad, trailMat));
    const inkScene = new THREE.Scene(); inkScene.add(new THREE.Mesh(quad, inkMat));

    new THREE.TextureLoader().load(src, (tex) => {
      tex.colorSpace = THREE.NoColorSpace;
      tex.minFilter = THREE.LinearFilter;
      inkMat.uniforms.uImg.value = tex;
      inkMat.uniforms.uReady.value = 1;
    });

    // ---- layout -------------------------------------------------------------
    let W = 1, H = 1;
    const placePortrait = () => {
      const a = host.getBoundingClientRect(), b = el.getBoundingClientRect();
      inkMat.uniforms.uRect.value.set((b.left - a.left) / W, 1 - (b.bottom - a.top) / H, b.width / W, b.height / H);
    };
    const repaintText = () => {
      textCanvas.width = Math.round(W * dpr); textCanvas.height = Math.round(H * dpr);
      paintText(textCtx, host, dpr);
      textTex.needsUpdate = true;
      wake();
    };
    const layout = () => {
      W = host.clientWidth; H = host.clientHeight;
      renderer.setSize(W, H, false);
      const sw = Math.max(2, Math.round(W / 2)), sh = Math.max(2, Math.round(H / 2));
      rtA.setSize(sw, sh); rtB.setSize(sw, sh);
      renderer.setRenderTarget(rtA); renderer.clear(); renderer.setRenderTarget(rtB); renderer.clear(); renderer.setRenderTarget(null);
      trailMat.uniforms.uAspect.value.set(W / H, 1);
      trailMat.uniforms.uTexel.value.set(1 / sw, 1 / sh);
      trailMat.uniforms.uR.value = Math.max(70, Math.min(150, el.offsetWidth * 0.2)) / H;
      inkMat.uniforms.uRes.value.set(W * dpr, H * dpr);
      placePortrait();
      repaintText();
    };

    // ---- pointer --------------------------------------------------------------
    const target = { x: -1, y: -1 };
    const pos = { x: -1, y: -1 };
    let inside = false, lastInput = 0, intro = true;
    const onMove = (e: PointerEvent) => {
      const r = host.getBoundingClientRect();
      const p = { x: (e.clientX - r.left) / r.width, y: 1 - (e.clientY - r.top) / r.height };
      const was = inside;
      inside = p.x >= 0 && p.x <= 1 && p.y >= 0 && p.y <= 1;
      if (!inside) return;
      intro = false;
      target.x = p.x; target.y = p.y;
      if (!was || pos.x < 0) { pos.x = p.x; pos.y = p.y; }
      lastInput = performance.now();
      wake();
    };
    window.addEventListener('pointermove', onMove, { passive: true });
    window.addEventListener('pointerdown', onMove, { passive: true });
    const onOut = (e: PointerEvent) => { if (!e.relatedTarget) inside = false; };
    document.addEventListener('pointerout', onOut);

    // ---- loop ---------------------------------------------------------------
    let raf = 0, visible = true, last = performance.now(), t0 = last;
    // the scripted swipe should play when the hero is uncovered, not under the preloader
    const html = document.documentElement;
    const onReady = () => { t0 = performance.now(); intro = true; wake(); };
    if (html.classList.contains('loading')) window.addEventListener('preloader:done', onReady, { once: true });
    const io = new IntersectionObserver(([en]) => { visible = en.isIntersecting; if (visible) wake(); }, { threshold: 0 });
    io.observe(host);

    function wake() { if (!raf && visible) { last = performance.now(); raf = requestAnimationFrame(step); } }

    function step(now: number) {
      raf = 0;
      const dt = Math.min(0.05, (now - last) / 1000);
      last = now;
      const t = (now - t0) / 1000;
      placePortrait();                                                    // follows the photo's intro and any layout shift
      const rect = inkMat.uniforms.uRect.value as THREE.Vector4;

      // a short scripted swipe across the face on load shows that the hero reacts
      if (intro && !html.classList.contains('loading')) {
        const k = (t - 0.9) / 1.6;
        if (k > 0 && k < 1) {
          const ang = k * Math.PI * 1.15 - 0.3;
          target.x = rect.x + rect.z * (0.5 + Math.cos(ang) * 0.32);
          target.y = rect.y + rect.w * (0.8 - k * 0.1 + Math.sin(ang * 2) * 0.03);
          if (pos.x < 0) { pos.x = target.x; pos.y = target.y; }
          lastInput = now;
        } else if (k >= 1) intro = false;
      }

      const ax = pos.x, ay = pos.y;
      const f = 1 - Math.pow(1 - 0.11, dt * 60);                       // inertia: the drop lags the cursor
      pos.x += (target.x - pos.x) * f;
      pos.y += (target.y - pos.y) * f;
      const speed = Math.hypot(pos.x - ax, pos.y - ay) / Math.max(dt, 1e-3);
      const active = (inside || intro) && pos.x >= 0;
      const u = trailMat.uniforms;
      u.uA.value.set(ax, ay); u.uB.value.set(pos.x, pos.y);
      u.uS.value = active ? (0.12 + Math.min(speed * 0.5, 0.35)) * dt * 60 * 0.5 : 0;
      u.uDecay.value = Math.pow(0.962, dt * 60);
      u.uTime.value = t;
      u.uPrev.value = rtA.texture;
      renderer.setRenderTarget(rtB);
      renderer.render(trailScene, cam);
      renderer.setRenderTarget(null);
      inkMat.uniforms.uTrail.value = rtB.texture;
      inkMat.uniforms.uTime.value = t;
      renderer.render(inkScene, cam);
      [rtA, rtB] = [rtB, rtA];

      const idle = now - lastInput > 4000 && !inside;
      if (visible && !idle) raf = requestAnimationFrame(step);
      else if (idle) { renderer.setRenderTarget(rtA); renderer.clear(); renderer.setRenderTarget(null); renderer.clear(); }
    }

    let rto = 0;
    const ro = new ResizeObserver(() => { clearTimeout(rto); rto = window.setTimeout(layout, 120); });
    ro.observe(host);
    layout();
    // the name rises in with a CSS animation and the web font may swap in late: copy the text again once both settle
    document.fonts.ready.then(repaintText);
    const settle = window.setTimeout(() => document.fonts.ready.then(repaintText), 1700);
    // the wordmark is fixed while the hero scrolls, and hides past 120px: re-copy the text once scrolling pauses near the top
    let sto = 0;
    const onScroll = () => { clearTimeout(sto); if (window.scrollY < 400) sto = window.setTimeout(repaintText, 90); };
    window.addEventListener('scroll', onScroll, { passive: true });

    return () => {
      cancelAnimationFrame(raf);
      clearTimeout(rto); clearTimeout(settle); clearTimeout(sto);
      window.removeEventListener('scroll', onScroll);
      ro.disconnect(); io.disconnect();
      window.removeEventListener('pointermove', onMove);
      window.removeEventListener('pointerdown', onMove);
      document.removeEventListener('pointerout', onOut);
      window.removeEventListener('preloader:done', onReady);
      rtA.dispose(); rtB.dispose(); trailMat.dispose(); inkMat.dispose(); quad.dispose(); textTex.dispose();
      (inkMat.uniforms.uImg.value as THREE.Texture | null)?.dispose();
      renderer.dispose();
    };
  }, [area, box, src]);

  return <canvas ref={canvas} className="ink" aria-hidden="true" />;
}
