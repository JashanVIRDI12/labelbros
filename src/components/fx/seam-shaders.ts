/*
 * The label roll between two homepage sections (Seam.tsx); the other seam, the die cut, is drawn in
 * seam-cut.ts. A roll of labels crosses the page, thinner as it goes, and leaves its web behind it.
 * Every pixel works out for itself which piece of paper it is looking at, or nothing (transparent,
 * so the page shows). Sizes are CSS pixels, y down. `uP` is the seam's progress, 0 to 1, tied to
 * the scroll (seam-motion.ts).
 */

export const ROLL_FRAG = /* glsl */ `#version 300 es
precision highp float;
uniform vec2 uRes;
uniform float uDpr;
uniform float uP;
uniform sampler2D uTex;
uniform vec2 uTexSize; // what one repeat of the texture measures on the page
out vec4 frag;

const float PI = 3.14159265;
const vec3 FIELD = vec3(30., 63., 216.) / 255.;
const vec3 LINER = vec3(243., 238., 227.) / 255.;
const vec3 SHADE = vec3(8., 16., 60.) / 255.;

float sat(float x) { return clamp(x, 0., 1.); }
// coverage from a signed distance (negative inside)
float cov(float d) { return sat(.5 - d * uDpr); }
void over(inout vec4 c, vec3 rgb, float a) { c = vec4(rgb * a, a) + c * (1. - a); }
float hash(vec2 p) { p = fract(p * vec2(123.34, 456.21)); p += dot(p, p + 45.32); return fract(p.x * p.y); }
float rbox(vec2 p, vec2 b, float r) { vec2 q = abs(p) - b + r; return length(max(q, 0.)) + min(max(q.x, q.y), 0.) - r; }
// paper tooth: a grain too fine to see, only felt
float tooth(vec2 p) { return (hash(floor(p * 1.5)) - .5) * .016; }
uniform sampler2D uBack;
uniform vec2 uBackSize;
uniform float uH;   // the web's height on the page

const float TILT = .46;   // sine of how far we look in under the roll's end

void main() {
  vec2 q = vec2(gl_FragCoord.x, uRes.y * uDpr - gl_FragCoord.y) / uDpr;
  float W = uRes.x;
  float ang = -.034;
  mat2 rot = mat2(cos(ang), -sin(ang), sin(ang), cos(ang));
  vec2 mid = vec2(W * .5, uRes.y * .60);
  vec2 p = rot * (q - mid);                     // p.x along the web from the middle, p.y across it
  float hw = W * .5 + 40.;
  float h2 = uH * .5;

  float R0 = uH * .60, R1 = uH * .36;
  float x0 = -hw - R0 * 1.2, x1 = hw + R0 * 1.4;
  float c0 = mix(x0, x1, uP);
  float k = (c0 - x0) / (x1 - x0);
  float R = sqrt(mix(R0 * R0, R1 * R1, k));     // it gives up the same area of paper per turn
  float d = p.x - c0;
  vec4 c = vec4(0.);

  // the web: liner with labels on it, laid down behind the roll
  float web = max(abs(p.y) - h2, p.x - c0);
  {
    float sd = max(abs(p.y - 5.) - h2, p.x - c0);
    over(c, SHADE, .30 * exp(-max(sd, 0.) / 6.) * step(0., web));
    vec2 uv = vec2((p.x + hw) / uTexSize.x, p.y / uH + .5);
    vec4 art = texture(uTex, uv);
    vec3 col = LINER + tooth(q);
    col = mix(col, art.rgb / max(art.a, .001), art.a);
    // a long soft light that slides along the gloss as the page moves
    float g = (p.x - p.y * .5) / W - (uP * 1.7 - .8);
    col += .10 * exp(-g * g * 34.);
    // the roll's own shadow, and the paper bending up to meet it
    col = mix(col, SHADE, .50 * exp(-max(-d - R * .72, 0.) / (R * .34)));
    over(c, col, cov(web));
  }

  // shadow ahead of the roll, on the bare page
  {
    vec2 b = vec2(d - R * .30, p.y - uH * .05);
    float sd = rbox(b, vec2(R * .95, h2), R * .3);
    over(c, SHADE, .42 * smoothstep(R * .75, -R * .3, sd) * step(0., web));
  }

  // the body, seen from above and a little from the front: liner back outwards
  float up = sqrt(max(R * R - d * d, 0.));
  float z = R + up;
  float v = p.y + z * TILT;
  float body = max(abs(d) - R, abs(v) - h2);
  if (body < 1.) {
    float th = PI - asin(clamp(d / R, -1., 1.));
    float s = -(c0 + R * th);                  // seen from the back, so it runs the other way
    float ink = texture(uBack, vec2(s, v) / uBackSize).a;
    float nx = clamp(d / R, -1., 1.), nz = up / R;
    float dif = max(0., -nx * .50 + nz * .86);
    vec3 col = LINER + tooth(vec2(s, v));
    col = mix(col, FIELD, ink * .17);
    col = col * (.40 + .66 * dif);
    col += .16 * exp(-pow((nx + .42) / .13, 2.));      // the window, reflected
    col += .05 * exp(-pow((nx - .78) / .10, 2.));      // a little light back from the page
    col = mix(col, SHADE, .16 * (1. - dif));
    // the paper's edge at the far end
    col += .10 * smoothstep(-h2 + 2.4, -h2 + .6, v);
    over(c, col, cov(body));
  }

  // the end of the roll: paper wound on paper round a card core
  {
    float zz = (h2 - p.y) / TILT;
    vec2 e = vec2(d, zz - R);
    float r = length(e);
    float sd = (r - R) * mix(TILT, 1., abs(e.x) / max(r, 1.));
    if (sd < 1.) {
      float turn = c0 / ((R0 + R1) * .5);
      float an = atan(e.y, e.x) + turn;
      float core = R1 * .62, hole = R1 * .47;
      float lay = uH * .021;
      float w = fract((r - core) / lay + an / (2. * PI));
      vec3 col = mix(vec3(.80, .775, .72), vec3(.945, .925, .88), smoothstep(.04, .5, w) * smoothstep(1., .72, w));
      // the light runs round the wound edges like it does on a record
      float sheen = pow(abs(cos(atan(e.y, e.x) - 2.2)), 10.);
      col = col * (.76 + .20 * sheen);
      vec3 card = vec3(.70, .53, .36) * (.88 + .12 * hash(vec2(floor(r * 2.), 3.)));
      col = mix(col, card, cov((r - core) * .7));
      col = mix(col, vec3(.05, .07, .20), cov((r - hole) * .7));
      // inside the core you see its far wall
      col = mix(col, card * .52, cov((r - hole) * .7) * smoothstep(-hole * .1, hole * .9, e.y));
      col = mix(col, SHADE, .22 * smoothstep(R * .2, -R, e.y));
      over(c, col, cov(sd));
    }
  }
  frag = c;
}`;

export const ROLL_VERT = /* glsl */ `#version 300 es
void main() {
  vec2 p = vec2((gl_VertexID << 1) & 2, gl_VertexID & 2);
  gl_Position = vec4(p * 2. - 1., 0., 1.);
}`;
