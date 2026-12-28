// Cada pincelada é uma fita curva que acompanha a direção pintada por Van Gogh
attribute vec4 aSem;          // x, y na pintura + dois números aleatórios
uniform sampler2D uMapa, uTracos, uFluxo;
uniform vec4 uTraco;          // comprimento, largura (fração da obra), relevo (m), percurso
uniform float uMov, uMonta, uBrilho;
varying vec2 vUvR;            // de onde a tinta saiu
varying vec2 vST;
varying vec2 vPerp;
varying vec3 vP;
varying vec3 vL, vH;           // luz e brilho mudam pouco dentro de uma pincelada: contas feitas só nas pontas
varying float vSem, vPisca;

float asp;
vec2 fluxo(vec2 q) { vec2 f = (texture2D(uFluxo, vec2(q.x, q.y / asp)).rg * 255. - 128.) / 127.; return vec2(f.x, -f.y); }
vec2 direcao(vec2 q, vec2 antes) {
  // uma textura, duas camadas: em cima a direção da frente, embaixo a do fundo
  vec2 uv = clamp(vec2(q.x, q.y / asp), .003, .997) * vec2(1., .5);
#ifdef FRENTE
  uv.y += .5;
#endif
  vec2 t = texture2D(uTracos, uv).rg * 2. - 1.;
  float a = .5 * atan(t.y, t.x);
  vec2 d = vec2(cos(a), -sin(a));
#ifndef FRENTE
  vec2 f = fluxo(q);
  float k = length(f);
  if (k > .12) d = f / k;
#endif
  return dot(d, antes) < 0. ? -d : d;
}
// anda sobre a linha da pincelada
vec2 anda(vec2 q, vec2 d, float s) {
  for (int i = 0; i < 3; i++) { d = direcao(q, d); q += d * s / 3.; }
  return q;
}

void main() {
  asp = uTam.y / uTam.x;
  vec2 p0 = vec2(aSem.x, aSem.y * asp);
  vec3 m0 = texture2D(uMapa, aSem.xy).rgb;
#ifdef FRENTE
  if (m0.b < .5) { gl_Position = vec4(2., 2., 2., 1.); return; }
#endif

  vec2 f0 = fluxo(p0);
#ifdef FRENTE
  float forca = 0.;
#else
  float forca = smoothstep(.1, .5, length(f0));
#endif
  vec2 d0 = direcao(p0, forca > .0 ? f0 : vec2(1., .3));

  float s = position.x, t = position.y;
  float astro = texture2D(uFluxo, aSem.xy).b;                          // nas estrelas, toques curtos que dão a volta
  float comp = uTraco.x * mix(.55, 1.35, aSem.z) * mix(1., .42, astro), larg = uTraco.y * mix(.6, 1.35, aSem.w);

  // vida: nasce, desliza sobre a linha e se desfaz
  float fase = fract(uTempo * mix(.075, .13, aSem.w) + aSem.z * 7.31);
  float vida = mix(1., smoothstep(0., .22, fase) * (1. - smoothstep(.76, 1., fase)), forca * uMov);
  float passo = (fase - .5) * uTraco.w * forca * uMov * mix(1., .5, astro);

  vec2 q0 = anda(p0, d0, s * comp * .5);
  vec2 t0 = direcao(q0, d0);
  vec2 q1 = forca > 0. ? anda(p0, d0, s * comp * .5 + passo) : q0;
  vec2 t1 = forca > 0. ? direcao(q1, d0) : t0;
  float w = t * larg * .5 * vida;
  vec2 rep = q0 + vec2(-t0.y, t0.x) * w, pos = q1 + vec2(-t1.y, t1.x) * w;
  vUvR = vec2(rep.x, rep.y / asp);
  vec2 uvp = vec2(pos.x, pos.y / asp);

  vec3 m = texture2D(uMapa, vec2(q1.x, q1.y / asp)).rgb;
  float arco = (1. - s * s) * .75 + .25;
  float alto = uTraco.z * mix(.25, 1., aSem.z) * arco * vida * mix(.22, 1., uAbre);
#ifdef FRENTE
  vec3 p = noEspaco(uvp, m.r, .0009 + alto);
  p.xy += vento(aSem.xy) * (.35 + .65 * uAbre);
#else
  vec3 p = noEspaco(uvp, m.g, .0004 + alto);
#endif

  // abertura do site: as pinceladas chegam pelo ar e pousam no lugar
  float atraso = .5 * length((aSem.xy - vec2(.5, .55)) * vec2(1., .8)) + aSem.w * .16;
  float k = smoothstep(atraso, atraso + .36, uMonta);
  float falta = 1. - k;
  p += vec3((aSem.xy - .5) * uTam * .7 + vec2(d0.y, -d0.x) * uTam.x * .35 * (aSem.z - .5), uTam.x * (.16 + .5 * aSem.w)) * falta * falta;
  p.xy += vec2(-d0.y, d0.x) * sin(k * 3.1416) * uTam.x * .05 * (aSem.w - .5);

  vP = p; vST = vec2(s, t); vPerp = vec2(-t1.y, t1.x); vSem = aSem.z * 91.7 + aSem.w * 13.1;
  vec3 L = normalize(uLuz - p);
  vL = L / max(L.z, .25); vH = normalize(L + normalize(uOlho - p));
  vPisca = 1. + astro * uBrilho * (sin(uTempo * 1.7 + vSem) * .6 + sin(uTempo * 2.9 + vSem * 2.) * .4);
  // chega um fio mais perto do olho, na mesma direção: nunca afunda na tela
  vec3 mv = (modelViewMatrix * vec4(p, 1.)).xyz * (1. - mix(.0006, .006, uAbre));
  gl_Position = projectionMatrix * vec4(mv, 1.);
  if (k < .02) gl_Position = vec4(2., 2., 2., 1.);
}
