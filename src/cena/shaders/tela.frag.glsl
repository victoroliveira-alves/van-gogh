uniform sampler2D uCor, uFundo, uMapa, uFluxo;
uniform vec2 uBorda;    // faixa em que o fundo reconstruído assume
uniform vec2 uPixels;
uniform float uRelevo;
uniform float uMonta;   // 0..1: a pintura sendo pintada
uniform float uBrilho;
varying vec2 vUv;
varying vec3 vP;

float cintila(vec2 uv, float t) {
  return sin(t * 1.7 + uv.x * 61. + uv.y * 37.) * .5 + sin(t * 2.9 + uv.x * 23. - uv.y * 71.) * .3 + sin(t * .8 + uv.y * 19.) * .4;
}

void main() {
  vec2 vidro = noVidro(vP);
  if (foraDaJanela(vidro, -.004)) discard;   // sobra um pouco sob a moldura
  vec3 m = texture2D(uMapa, vUv).rgb;
  float alfa = 1., rel = uRelevo;

#ifdef FRENTE
  float w = max(fwidth(m.b) * .75, .006);
  alfa = smoothstep(.5 - w, .5 + w, m.b);
  if (alfa < .02) discard;
  vec3 cor = texture2D(uCor, vUv).rgb;
#else
  vec3 cor = texture2D(uCor, vUv).rgb;
  float k = smoothstep(uBorda.x, uBorda.y, m.b);
  vec3 atras = texture2D(uFundo, vUv).rgb;
#endif

  // Relevo da tinta: o claro e o escuro de cada pincelada viram altura
  vec2 px = max(1.4 / uPixels, fwidth(vUv) * .9);
  float l0 = claro(cor);
  vec2 g = vec2(claro(texture2D(uCor, vUv + vec2(px.x, 0.)).rgb) - l0, claro(texture2D(uCor, vUv + vec2(0., px.y)).rgb) - l0);

#ifndef FRENTE
  cor = mix(cor, atras, k);
  rel *= 1. - k;
#endif

  // Estrelas, lampiões e reflexos respiram
  float br = texture2D(uFluxo, vUv).b;
  cor *= 1. + br * uBrilho * cintila(vUv, uTempo);

  vec3 N = normalize(vec3(-g * rel, 1.));
  vec3 L = normalize(uLuz - vP), V = normalize(uOlho - vP), H = normalize(L + V);
  float dif = clamp(dot(N, L) / max(L.z, .25), 0., 2.2);
  float esp = pow(max(dot(N, H), 0.), 46.);

  // Na parede: iluminada pelo refletor. Aberta: a cena tem a própria luz.
  float luz = uAbre < .8 ? mix(refletor(vidro) * sombraDaMoldura(vidro), 1., smoothstep(.2, .8, uAbre)) : 1.;
  vec3 fim = cor * luz * mix(1., dif, mix(.75, .45, uAbre)) + vec3(1., .93, .8) * esp * mix(.085, .03, uAbre) * luz;

  // Abertura: primeiro a base escura, depois a cor chega com as pinceladas
  float atraso = .12 + .5 * length((vUv - vec2(.5, .55)) * vec2(1., .8));
  fim *= mix(.1, 1., smoothstep(atraso, atraso + .34, uMonta));

  gl_FragColor = vec4(fim, alfa);
  gl_FragColor = sRGBTransferOETF(gl_FragColor);   // a folha da pintura guarda a cor já pronta para a tela
}
