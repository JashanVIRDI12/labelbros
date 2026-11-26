import {
  BackSide,
  CanvasTexture,
  Color,
  DataTexture,
  DoubleSide,
  LinearFilter,
  LinearMipmapLinearFilter,
  Matrix4,
  Mesh,
  MeshBasicMaterial,
  PlaneGeometry,
  PMREMGenerator,
  RGBAFormat,
  Scene,
  SphereGeometry,
  Vector2,
  Vector3,
  type Texture,
  type WebGLProgramParametersWithUniforms,
  type WebGLRenderer,
} from "three";

/*
 * The product page label's photo studio and surface, kept apart from the homepage's material
 * showcase (material-surface.ts) so each can be tuned on its own.
 *
 *   labelStudio   a dark room with large feathered softboxes and strip lights: what gloss laminate
 *                 and metal reflect. Metal only looks like metal when it has something bright and
 *                 something dark to mirror; a grey room makes it grey plastic.
 *   relief        the label's surface as a normal map: its cut edge, the printed design standing
 *                 slightly proud (so it catches the light and casts a hairline shadow as the light
 *                 moves), brushed lines on metallic film, fibre on paper, orange peel on matte.
 *   patchFoil     glitter flakes and the foil's response to the key light.
 *   patchRelief   the raised design's own little shadow, cast away from the key light.
 */

/* ---------------------------------------------------------------- the studio */

/** A softbox: a bright diffuser with a soft falloff at its edges. */
function softboxTexture() {
  const c = document.createElement("canvas");
  c.width = c.height = 128;
  const g = c.getContext("2d")!;
  // the shadow trick blurs in every browser (Safari has no canvas filter)
  g.shadowColor = "#fff";
  g.shadowBlur = 14;
  g.shadowOffsetX = 1000;
  g.fillStyle = "#fff";
  g.beginPath();
  g.roundRect(18 - 1000, 18, 92, 92, 10);
  g.fill();
  return new CanvasTexture(c);
}

/** A graduated reflector: full on one side, a short soft ramp, then nothing. */
function rampTexture() {
  const c = document.createElement("canvas");
  c.width = c.height = 256;
  const g = c.getContext("2d")!;
  const r = g.createLinearGradient(0, 0, 256, 0);
  r.addColorStop(0, "rgba(255,255,255,1)");
  r.addColorStop(0.4, "rgba(255,255,255,1)");
  r.addColorStop(0.5, "rgba(255,255,255,0.5)");
  r.addColorStop(0.6, "rgba(255,255,255,0)");
  g.fillStyle = r;
  g.fillRect(0, 0, 256, 256);
  return new CanvasTexture(c);
}

/**
 * Units are the label scene's: inches, +z up off the liner towards the camera, +y the top of the
 * screen. The camera looks almost straight down through a long lens, so a flat label mirrors only a
 * narrow patch of the studio just above it (about 15 degrees across). A graduated reflector hangs
 * there with its soft edge right across that patch, bright towards the top left: metal shows a
 * bright-to-grey sweep across the label instead of one flat tone, and gloss laminate a sheen on one
 * side that leaves the colours deep on the other. As the pointer turns the studio the edge sweeps
 * across. Strips at the sides and a kicker behind light the bevels and the lifted corner.
 */
export function labelStudio(renderer: WebGLRenderer) {
  const room = new Scene();
  room.add(new Mesh(new SphereGeometry(40, 32, 16), new MeshBasicMaterial({ color: new Color(0.014, 0.016, 0.024), side: BackSide })));
  const box = softboxTexture();
  const ramp = rampTexture();
  const panel = (w: number, h: number, power: number, map: Texture, tint: [number, number, number] = [1, 1, 1]) =>
    new Mesh(new PlaneGeometry(w, h), new MeshBasicMaterial({ map, color: new Color(power * tint[0], power * tint[1], power * tint[2]), transparent: true, depthWrite: false, side: DoubleSide }));
  const card = (w: number, h: number, power: number, position: [number, number, number], roll = 0, tint: [number, number, number] = [1, 1, 1]) => {
    const mesh = panel(w, h, power, box, tint);
    mesh.position.set(...position);
    mesh.lookAt(0, 0, 0);
    mesh.rotateZ(roll);
    room.add(mesh);
  };
  // where a flat label mirrors at rest (the camera's tilt, reflected), and the reflector across it
  const mirror = new Vector3(0, Math.sin(0.2), Math.cos(0.2));
  const across = new Vector3(1, -1, 0).addScaledVector(mirror, -new Vector3(1, -1, 0).dot(mirror)).normalize(); // bright side: top left
  const up = new Vector3().crossVectors(mirror.clone().negate(), across);
  const basis = new Matrix4().makeBasis(across, up, mirror.clone().negate());
  const place = (mesh: Mesh, d: number, shift = 0) => {
    mesh.position.copy(mirror).multiplyScalar(d).addScaledVector(across, shift);
    mesh.quaternion.setFromRotationMatrix(basis);
    room.add(mesh);
  };
  place(panel(30, 30, 0.2, box), 15); // a dim fill behind it, so the far side reads grey, not black
  place(panel(26, 26, 2.4, ramp, [1, 0.99, 0.97]), 11, -1); // its soft edge just past the middle of the label
  card(2.2, 16, 5, [-11, 0.5, 6.5], 0.18); // a tall strip, left
  card(1.6, 16, 2.8, [11, 2.5, 6], -0.2); // a thinner strip, right
  card(18, 2.6, 2.2, [0, 13, 3.5]); // a kicker behind, low: lights the lifted corner and the cut edge
  card(16, 5, 0.5, [0, -12, 4], 0, [1, 0.93, 0.84]); // warm bounce card in front
  const pmrem = new PMREMGenerator(renderer);
  const target = pmrem.fromScene(room, 0.012, 0.1, 100, { size: 512 });
  pmrem.dispose();
  box.dispose();
  ramp.dispose();
  room.traverse((o) => {
    if (o instanceof Mesh) {
      o.geometry.dispose();
      o.material.dispose();
    }
  });
  return target;
}

/* ---------------------------------------------------------------- relief */

/** A separable box blur of radius r pixels. */
export function blur(src: Float32Array, W: number, H: number, r: number) {
  if (r < 1) return src;
  const tmp = new Float32Array(src.length);
  const out = new Float32Array(src.length);
  const n = 2 * r + 1;
  for (let y = 0; y < H; y++) {
    const row = y * W;
    let acc = 0;
    for (let k = -r; k <= r; k++) acc += src[row + Math.min(W - 1, Math.max(0, k))];
    for (let x = 0; x < W; x++) {
      tmp[row + x] = acc / n;
      acc += src[row + Math.min(W - 1, x + r + 1)] - src[row + Math.max(0, x - r)];
    }
  }
  for (let x = 0; x < W; x++) {
    let acc = 0;
    for (let k = -r; k <= r; k++) acc += tmp[Math.min(H - 1, Math.max(0, k)) * W + x];
    for (let y = 0; y < H; y++) {
      out[y * W + x] = acc / n;
      acc += tmp[Math.min(H - 1, y + r + 1) * W + x] - tmp[Math.max(0, y - r) * W + x];
    }
  }
  return out;
}

/** Random brushed lines, one value per row, a couple of pixels wide. */
export function brushRows(H: number) {
  const raw = new Float32Array(H);
  for (let y = 0; y < H; y++) raw[y] = Math.random() * 2 - 1;
  const out = new Float32Array(H);
  for (let y = 0; y < H; y++) out[y] = (raw[Math.max(0, y - 1)] + raw[y] * 2 + raw[Math.min(H - 1, y + 1)]) / 4;
  return out;
}

/**
 * The surface as a tangent-space normal map (RGB), with the raised design's height in alpha for
 * its shadow. Rows run bottom-up, matching the colour map's flipped canvas.
 */
export function reliefTexture(height: Float32Array, raised: Float32Array, W: number, H: number, strength: number) {
  const d = new Uint8Array(W * H * 4);
  for (let y = 0; y < H; y++) {
    const up = (y > 0 ? y - 1 : 0) * W;
    const down = (y < H - 1 ? y + 1 : H - 1) * W;
    const row = y * W;
    const o0 = (H - 1 - y) * W;
    for (let x = 0; x < W; x++) {
      const gx = (height[row + (x < W - 1 ? x + 1 : x)] - height[row + (x > 0 ? x - 1 : x)]) * 0.5 * strength;
      const gy = (height[down + x] - height[up + x]) * 0.5 * strength;
      // canvas rows run down, texture v runs up: the normal leans away from the slope
      const nx = -gx;
      const ny = gy;
      const inv = 1 / Math.sqrt(nx * nx + ny * ny + 1);
      const o = (o0 + x) * 4;
      d[o] = (nx * inv * 0.5 + 0.5) * 255 + 0.5;
      d[o + 1] = (ny * inv * 0.5 + 0.5) * 255 + 0.5;
      d[o + 2] = (inv * 0.5 + 0.5) * 255 + 0.5;
      d[o + 3] = Math.min(1, raised[row + x]) * 255 + 0.5;
    }
  }
  const t = new DataTexture(d, W, H, RGBAFormat);
  t.generateMipmaps = true;
  t.minFilter = LinearMipmapLinearFilter;
  t.magFilter = LinearFilter;
  t.anisotropy = 8;
  t.needsUpdate = true;
  return t;
}

/** A soft dark halo just outside the label's edge, where it sits on the liner (none under it: clear film shows through). */
export function contactTexture(shape: Float32Array, W: number, H: number, pad: number) {
  // it is all blur, so half resolution does: a quarter of the work
  const w = Math.ceil(W / 2);
  const h = Math.ceil(H / 2);
  const p = Math.ceil(pad / 2);
  const CW = w + p * 2;
  const CH = h + p * 2;
  const a = new Float32Array(CW * CH);
  for (let y = 0; y < h; y++) {
    const y0 = y * 2 * W;
    const y1 = Math.min(H - 1, y * 2 + 1) * W;
    for (let x = 0; x < w; x++) {
      const x0 = x * 2;
      const x1 = Math.min(W - 1, x0 + 1);
      a[(y + p) * CW + x + p] = (shape[y0 + x0] + shape[y0 + x1] + shape[y1 + x0] + shape[y1 + x1]) / 4;
    }
  }
  const r = Math.max(1, Math.round(p / 3));
  const soft = blur(blur(blur(a, CW, CH, r), CW, CH, r), CW, CH, r);
  const d = new Uint8Array(CW * CH * 4);
  for (let y = 0; y < CH; y++) {
    const o0 = (CH - 1 - y) * CW;
    for (let x = 0; x < CW; x++) {
      const v = Math.min(255, soft[y * CW + x] * (1 - a[y * CW + x]) * 1.6 * 255 + 0.5);
      const o = (o0 + x) * 4;
      d[o] = d[o + 1] = d[o + 2] = v;
      d[o + 3] = 255;
    }
  }
  const t = new DataTexture(d, CW, CH, RGBAFormat);
  t.generateMipmaps = true;
  t.minFilter = LinearMipmapLinearFilter;
  t.magFilter = LinearFilter;
  t.needsUpdate = true;
  /** the halo's size over the label's */
  return { texture: t, sx: CW / w, sy: CH / h };
}

/* ---------------------------------------------------------------- shader patches */

const FOIL_HEAD = /* glsl */ `
uniform sampler2D uFoilMask;
uniform vec2 uFoilSize;
vec3 lbSpectrum(float h) {
  return clamp(abs(fract(h + vec3(0.0, 0.667, 0.333)) * 6.0 - 3.0) - 1.0, 0.0, 1.0);
}
vec2 lbHash(vec2 p) {
  vec3 p3 = fract(vec3(p.xyx) * vec3(0.1031, 0.1030, 0.0973));
  p3 += dot(p3, p3.yzx + 33.33);
  return fract((p3.xx + p3.yz) * p3.zy);
}
`;

/** Metallic, holographic and glitter film where the artwork leaves it bare (the mask's red channel). */
export function patchFoil(sh: WebGLProgramParametersWithUniforms, look: "silver" | "gold" | "holo" | "glitter", mask: Texture, size: { value: { x: number; y: number } }) {
  sh.uniforms.uFoilMask = { value: mask };
  sh.uniforms.uFoilSize = size;
  const glitter = look === "glitter";
  sh.fragmentShader = sh.fragmentShader
    .replace("#include <common>", `#include <common>\n${FOIL_HEAD}`)
    .replace(
      "#include <normal_fragment_maps>",
      `#include <normal_fragment_maps>
      float lbBare = gl_FrontFacing ? texture2D(uFoilMask, vMapUv).r : 0.0;
      ${
        look === "holo"
          ? /* glsl */ `
        // a diffraction foil: rainbow bands that run across the film and slide with the viewing
        // angle and the film's waviness, so they flow as the label tilts
        vec3 lbV = normalize(vViewPosition);
        float lbHue = dot(vMapUv * uFoilSize, vec2(0.34, 0.22)) + dot(normal.xy, vec2(9.0, 7.0)) + dot(lbV.xy, vec2(2.6, 1.8));
        vec3 lbRainbow = mix(vec3(1.0), lbSpectrum(lbHue), 0.75);
        diffuseColor.rgb = mix(diffuseColor.rgb, diffuseColor.rgb * lbRainbow, lbBare);
      `
          : ""
      }
      ${
        glitter
          ? /* glsl */ `
        // irregular microscopic facets (the same flakes as the homepage's glitter)
        vec2 lbP = vMapUv * uFoilSize * 135.0;
        vec2 lbCell = floor(lbP);
        vec2 lbF = fract(lbP);
        vec2 lbId = lbCell;
        float lbClosest = 9.0;
        for (int j = -1; j <= 1; j++) {
          for (int i = -1; i <= 1; i++) {
            vec2 cell = vec2(float(i), float(j));
            vec2 delta = cell + 0.1 + lbHash(lbCell + cell) * 0.8 - lbF;
            float d = dot(delta, delta);
            if (d < lbClosest) { lbClosest = d; lbId = lbCell + cell; }
          }
        }
        vec2 lbFacet = lbHash(lbId + 17.7);
        float lbResolved = 1.0 - smoothstep(0.8, 2.5, max(length(dFdx(lbP)), length(dFdy(lbP))));
        vec3 lbFlakeNormal = normalize(vec3((lbFacet - 0.5) * 1.35, 1.0));
        normal = normalize(mix(normal, tbn * lbFlakeNormal, lbBare * lbResolved));
        float lbValue = mix(0.55, 1.25, lbHash(lbId + 83.1).x);
        vec3 lbTint = mix(vec3(0.89, 0.94, 1.0), vec3(1.0, 0.96, 0.89), lbFacet.x);
        diffuseColor.rgb *= mix(vec3(1.0), lbTint * lbValue, lbBare * lbResolved);
      `
          : ""
      }
    `,
    )
    .replace(
      "#include <lights_fragment_end>",
      `#include <lights_fragment_end>
      // the key light streaks along the brushed film; the softboxes do the rest
      reflectedLight.directSpecular *= mix(1.0, ${glitter ? "0.9" : look === "holo" ? "0.45" : "0.7"}, lbBare);
      ${look === "holo" ? "totalEmissiveRadiance += lbBare * lbRainbow * 0.07; // foil scatters a little colour even away from the light" : ""}
    `,
    );
}

const RELIEF_HEAD = /* glsl */ `
uniform sampler2D uRelief;
uniform vec2 uReliefTexel;
uniform float uReliefDepth;
`;

/**
 * The raised design casts a hairline shadow away from the key light, so the print reads as
 * standing off the label. It marches a few texels towards the light through the height in the
 * relief map's alpha.
 */
export function patchRelief(sh: WebGLProgramParametersWithUniforms, relief: Texture, W: number, H: number) {
  sh.uniforms.uRelief = { value: relief };
  sh.uniforms.uReliefTexel = { value: new Vector2(1 / W, 1 / H) };
  // how many texels tall the raised print stands, at 1024 texels across
  sh.uniforms.uReliefDepth = { value: 3.2 * (Math.max(W, H) / 1024) };
  sh.fragmentShader = sh.fragmentShader.replace("#include <common>", `#include <common>\n${RELIEF_HEAD}`).replace(
    "#include <lights_fragment_end>",
    `#include <lights_fragment_end>
    #if NUM_DIR_LIGHTS > 0 && defined( USE_NORMALMAP_TANGENTSPACE )
    if (gl_FrontFacing) {
      vec3 lbL = directionalLights[0].direction;
      vec3 lbLt = vec3(dot(normalize(tbn[0]), lbL), dot(normalize(tbn[1]), lbL), dot(normalize(tbn[2]), lbL));
      float lbFlat = length(lbLt.xy);
      if (lbLt.z > 0.0 && lbFlat > 0.001) {
        vec2 lbDir = lbLt.xy / lbFlat * uReliefTexel;
        float lbRise = lbLt.z / lbFlat / uReliefDepth;
        float lbH0 = texture2D(uRelief, vNormalMapUv).a;
        float lbOcc = 0.0;
        for (int i = 1; i <= 6; i++) {
          float fi = float(i);
          float lbHi = texture2D(uRelief, vNormalMapUv + lbDir * fi).a;
          lbOcc = max(lbOcc, clamp((lbHi - lbH0 - lbRise * fi) * 2.5, 0.0, 1.0));
        }
        reflectedLight.directDiffuse *= 1.0 - 0.5 * lbOcc;
        reflectedLight.directSpecular *= 1.0 - 0.85 * lbOcc;
      }
    }
    #endif
  `,
  );
}
