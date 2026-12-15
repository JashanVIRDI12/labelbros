/*
 * Sticker material. The vertex shader peels the sticker: every point between the support line
 * (the outermost edge in the peel direction) and the fold line wraps round a small cylinder,
 * then continues straight, so the flap lifts and shows its paper back.
 */
export const stickerVertex = /* glsl */ `
  uniform vec2 uDir;       // unit vector pointing from the peeled edge into the sticker
  uniform float uSupport;  // distance from centre to the outermost edge along -uDir
  uniform float uPeel;     // how far the fold line has travelled in from that edge (px)
  uniform float uRadius;   // curl radius (px)
  uniform float uMaxAngle; // how far the flap turns before it runs straight

  varying vec2 vUv;
  varying vec3 vNormal;
  varying vec3 vWorld;
  varying vec2 vAxis;      // the sticker's own x axis on screen, for lighting its cut edge
  varying float vT;

  void main() {
    vUv = uv;
    vAxis = normalize((modelMatrix * vec4(1.0, 0.0, 0.0, 0.0)).xy);
    vec3 pos = position;
    vec3 n = vec3(0.0, 0.0, 1.0);

    float t = dot(pos.xy, uDir) + uSupport;
    vT = t;
    float u = uPeel - t;
    if (u > 0.0) {
      vec2 e = -uDir;
      vec2 fold = pos.xy + uDir * u;
      float arcMax = uRadius * uMaxAngle;
      float th = min(u / uRadius, uMaxAngle);
      vec3 p = vec3(fold + e * (uRadius * sin(th)), uRadius * (1.0 - cos(th)));
      if (u > arcMax) p += vec3(cos(th) * e, sin(th)) * (u - arcMax);
      pos = p;
      n = vec3(-sin(th) * e, cos(th));
    }

    vec4 world = modelMatrix * vec4(pos, 1.0);
    vWorld = world.xyz;
    vNormal = normalize(mat3(modelMatrix) * n);
    gl_Position = projectionMatrix * viewMatrix * world;
  }
`;

/*
 * The sticker's surface, in the order a printer builds it: the stock (paper tooth, kraft fibre),
 * the ink on it (soaking into uncoated stocks, drifting a little in density), the special inks
 * and finishes (holographic foil, glitter, metallic foil), the laminate (a soft studio light and
 * a sheen that travel with the pointer, rippled by the coat's orange peel), and the die-cut edge
 * (lit on the side facing the light, in shade on the other), so each piece has a thickness.
 */
export const stickerFragment = /* glsl */ `
  uniform sampler2D map;
  uniform sampler2D uGrain;
  uniform vec2 uSize;      // the sticker's size in logical px, so the stock keeps one scale
  uniform vec4 uStock;     // x: paper tooth, y: kraft fibre, z: gloss laminate, w: ink soak
  uniform vec4 uFoil;      // rgb: the artwork's foil colour, a: 1 when it has foil
  uniform float uOpacity;
  uniform float uHolo;
  uniform float uGloss;
  uniform float uGlitter;
  uniform float uPeel;
  uniform float uRadius;
  uniform float uTime;
  uniform vec2 uLight;     // pointer over the hero, -1..1
  uniform vec3 uBack;      // paper back colour

  varying vec2 vUv;
  varying vec3 vNormal;
  varying vec3 vWorld;
  varying vec2 vAxis;
  varying float vT;

  float hash(vec2 p) { return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }

  vec3 spectrum(float t) {
    return 0.5 + 0.5 * cos(6.28318 * (t + vec3(0.0, 0.33, 0.67)));
  }

  void main() {
    vec4 tex = texture2D(map, vUv);
    if (tex.a < 0.004) discard;
    vec3 base = tex.rgb / tex.a;

    // the stock: fine tooth, and the slow ripple of a laminate seen at a larger scale
    vec2 p = vUv * uSize;
    vec4 g1 = texture2D(uGrain, p / 190.0);
    vec4 g2 = texture2D(uGrain, p / 1100.0 + 0.37);
    vec2 tooth = (g1.rg - 0.5) * 2.0;
    vec2 ripple = (g2.rg - 0.5) * 2.0;

    vec3 N = normalize(vNormal);
    bool front = gl_FrontFacing;
    if (!front) N = -N;
    // the tooth shades the surface; the laminate's ripple only bends what the coat reflects
    float toothAmt = front ? 0.006 + 0.055 * uStock.x : 0.07;
    vec3 Nd = normalize(N + vec3(tooth * toothAmt, 0.0));
    vec3 Nm = normalize(Nd + vec3(ripple * 0.012 * uStock.z, 0.0));

    vec3 V = normalize(cameraPosition - vWorld);
    vec3 L = normalize(vec3(-0.45 + uLight.x * 0.25, 0.6 - uLight.y * 0.2, 0.95));
    float rest = L.z; // light on a sticker lying flat: the reference, so flat art keeps its true colour
    float diff = dot(Nd, L);
    float shade = clamp(1.0 + (diff - rest) * 0.9, 0.35, 1.25);

    // the laminate: a broad sheen that sweeps with the light, a highlight, and a soft studio light
    vec3 H = normalize(L + V);
    float spec = pow(max(dot(Nm, H), 0.0), mix(90.0, 18.0, uStock.x));
    float band = dot(vWorld.xy * 0.0012 + vUv * 0.35, vec2(0.8, -0.6)) + uLight.x * 0.5 - uLight.y * 0.25 + Nm.x * 0.9 - Nm.y * 0.5;
    float sheen = smoothstep(0.16, 0.0, abs(band - 0.18));
    vec3 R = reflect(-V, Nm);
    vec2 box = (R.xy - vec2(-0.16 + uLight.x * 0.16, 0.1 - uLight.y * 0.1)) / vec2(0.2, 0.13);
    float studio = 1.0 - smoothstep(0.3, 1.0, length(box * vec2(0.85, 1.0)));
    float fres = 0.04 + 0.96 * pow(1.0 - clamp(dot(Nm, V), 0.0, 1.0), 5.0);

    vec3 col;
    if (front) {
      col = base;

      // ink on an uncoated stock soaks in: a touch flatter, and no black is ever quite black
      float lum = dot(col, vec3(0.299, 0.587, 0.114));
      col = mix(col, vec3(lum), 0.08 * uStock.w);
      col = col * (1.0 - 0.08 * uStock.w) + 0.055 * uStock.w;
      col *= 1.0 + (g1.a - 0.5) * (0.015 + 0.07 * uStock.w);
      // kraft: the paper's own fibres show through the ink
      col *= 1.0 + (g1.b - 0.5) * 0.42 * uStock.y;

      // holographic foil: light, unsaturated areas turn to a shifting spectrum
      if (uHolo > 0.0) {
        float sat = max(max(base.r, base.g), base.b) - min(min(base.r, base.g), base.b);
        float foil = uHolo * smoothstep(0.55, 0.82, lum) * (1.0 - smoothstep(0.06, 0.22, sat));
        float phase = dot(vUv, vec2(1.15, 0.75)) * 1.35 + Nm.x * 1.6 - Nm.y * 1.2
          + uLight.x * 0.55 + uLight.y * 0.35 + vWorld.x * 0.0009;
        phase += 0.04 * sin(vUv.y * 60.0 + vUv.x * 18.0);
        vec3 irid = spectrum(phase);
        vec3 holo = mix(vec3(0.86, 0.87, 0.9), irid, 0.55) * (0.92 + 0.18 * lum);
        float glint = pow(max(0.0, 1.0 - abs(fract(phase * 0.5) - 0.5) * 6.0), 3.0);
        col = mix(col, holo + glint * 0.18, foil);
      }

      // glitter: tiny facets that catch the light as the sticker or the pointer moves
      // (not on the white die-cut border, where specks would read as dust)
      if (uGlitter > 0.0) {
        float onInk = 1.0 - smoothstep(0.82, 0.93, min(base.r, min(base.g, base.b)));
        vec2 cell = floor(vUv * 110.0);
        float h = hash(cell);
        float tw = pow(max(0.0, sin(h * 60.0 + uTime * 2.2 + (uLight.x + N.x) * 9.0 + (uLight.y - N.y) * 7.0)), 18.0);
        col += uGlitter * onInk * step(0.82, h) * tw * 0.9;
        col *= 1.0 + uGlitter * onInk * (hash(cell + 3.1) - 0.5) * 0.08;
      }

      // metallic foil: where the artwork uses its foil colour, it turns to metal that brightens
      // and darkens with the light instead of lying flat like ink
      if (uFoil.a > 0.0) {
        float fm = 1.0 - smoothstep(0.08, 0.16, distance(base, uFoil.rgb));
        if (fm > 0.0) {
          float m = 0.5 + 0.55 * studio + 1.25 * sheen + 1.6 * spec + (g1.b - 0.5) * 0.3 + tooth.x * 0.12;
          vec3 metal = uFoil.rgb * m + vec3(1.0, 0.94, 0.8) * (sheen * 0.25 + spec * 0.45);
          col = mix(col, metal, fm);
        }
      }

      // soft shade on the flat part, just beyond the fold, where the lifted flap blocks the light
      if (uPeel > 0.5) {
        float d = vT - uPeel;
        float ao = smoothstep(uRadius * 2.2, 0.0, d) * step(0.0, d);
        col *= 1.0 - 0.28 * ao;
      }
    } else {
      // the paper back, slightly warmer at the crest of the curl
      col = uBack * (0.92 + 0.08 * N.z) * (1.0 + (g1.a - 0.5) * 0.04);
    }

    col *= shade;

    float coat = front ? uGloss : 0.15;
    col += coat * (sheen * 0.1 + spec * 0.32);
    col += coat * fres * studio * 2.0 * (1.0 - 0.6 * uStock.x);

    // the die-cut edge: the cut line catches the light on one side and falls into shade on the
    // other, so the piece reads as a sheet with a thickness, not a picture
    if (front) {
      vec2 px = 2.2 / vec2(textureSize(map, 0));
      float aR = texture2D(map, vUv + vec2(px.x, 0.0)).a;
      float aL = texture2D(map, vUv - vec2(px.x, 0.0)).a;
      float aU = texture2D(map, vUv + vec2(0.0, px.y)).a;
      float aD = texture2D(map, vUv - vec2(0.0, px.y)).a;
      vec2 g = vec2(aR - aL, aU - aD);
      float e = clamp(length(g) * 1.4, 0.0, 1.0);
      if (e > 0.001) {
        vec2 n = -g / length(g);
        vec2 nw = vec2(n.x * vAxis.x - n.y * vAxis.y, n.x * vAxis.y + n.y * vAxis.x);
        float facing = dot(nw, normalize(L.xy));
        col *= 1.0 + e * (0.16 * max(facing, 0.0) - 0.32 * max(-facing, 0.0));
      }
    }

    float a = tex.a * uOpacity;
    gl_FragColor = vec4(col * a, a);
  }
`;

export const shadowVertex = /* glsl */ `
  uniform vec2 uExpand;
  varying vec2 vUv;
  void main() {
    vUv = (uv - 0.5) * uExpand + 0.5;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
  }
`;

/*
 * Two shadows from the sticker's own outline: the wide, soft one it casts as it rises, and a
 * tight, dark contact shadow hugging the cut edge while it lies on the table.
 */
export const shadowFragment = /* glsl */ `
  uniform sampler2D map;
  uniform float uOpacity;
  uniform float uLod;
  uniform vec2 uSpread;
  uniform vec3 uColor;
  uniform vec2 uContact;   // from this shadow's frame to just under the sticker's edge
  uniform float uContactLod;
  uniform float uContactAmt;
  varying vec2 vUv;

  float tap(vec2 uv) {
    if (uv.x < 0.0 || uv.y < 0.0 || uv.x > 1.0 || uv.y > 1.0) return 0.0;
    return textureLod(map, uv, uLod).a;
  }

  void main() {
    float a = tap(vUv) * 0.2;
    for (int i = 0; i < 8; i++) {
      float ang = float(i) * 0.785398;
      a += tap(vUv + vec2(cos(ang), sin(ang)) * uSpread) * 0.1;
    }
    a *= uOpacity;
    if (uContactAmt > 0.0) {
      vec2 c = vUv + uContact;
      float t = 0.0;
      if (c.x >= 0.0 && c.y >= 0.0 && c.x <= 1.0 && c.y <= 1.0) t = textureLod(map, c, uContactLod).a;
      a = 1.0 - (1.0 - a) * (1.0 - t * uContactAmt);
    }
    gl_FragColor = vec4(uColor * a, a);
  }
`;
