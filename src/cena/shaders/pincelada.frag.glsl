uniform sampler2D uCor, uFundo, uMapa;
uniform vec2 uBorda;
uniform float uEspessura;
varying vec2 vUvR;
varying vec2 vST;
varying vec2 vPerp;
varying vec3 vP;
varying vec3 vL, vH;
varying float vSem, vPisca;

float h1(float x) { x = fract(x * .1031); x *= x + 33.33; return fract(x * (x + x)); }
float r1(float x) { float i = floor(x), f = fract(x); return mix(h1(i), h1(i + 1.), f * f * (3. - 2. * f)); }

void main() {
  vec2 vidro = noVidro(vP);
  if (foraDaJanela(vidro, 0.)) discard;
  float s = vST.x, t = vST.y;
  // marcas das cerdas: pontas irregulares e sulcos ao longo do traço
  float c1 = r1(t * 4.5 + vSem), c2 = r1(t * 11. + vSem * 1.7);
  float ponta = .7 + .3 * c1;
  float a = smoothstep(ponta, ponta - .16, abs(s)) * smoothstep(1., .72, abs(t) + .16 * r1(s * 5. + vSem * 2.3));
  a *= mix(1., smoothstep(.12, .4, c2 + (.75 - s) * .55), .8);

  float m = texture2D(uMapa, vUvR).b;
#ifdef FRENTE
  a *= smoothstep(.48, .53, m);
#endif
  // de longe a pincelada some dentro da pintura, sem chuvisco
  float nitido = smoothstep(1.1, .45, fwidth(t));
  a *= nitido;
  if (a < .02) discard;

  vec3 cor = texture2D(uCor, vUvR).rgb;
#ifndef FRENTE
  cor = mix(cor, texture2D(uFundo, vUvR).rgb, smoothstep(uBorda.x, uBorda.y, m));
#endif

  // a tinta empurrada pelo pincel sobra nas laterais e forma uma crista
  float crista = -t * t * t * 1.5 - sign(t) * .9 * exp(-pow((abs(t) - .72) / .16, 2.)) + (c2 - .5) * 1.1;
  vec3 N = normalize(vec3(-vPerp * crista * uEspessura * nitido, 1.));
  float dif = clamp(dot(N, vL), 0., 2.);
  float esp = pow(max(dot(N, vH), 0.), 40.);
  float luz = uAbre < .8 ? mix(refletor(vidro) * sombraDaMoldura(vidro), 1., smoothstep(.2, .8, uAbre)) : 1.;
  vec3 fim = (cor * vPisca * mix(1., dif, .7) + vec3(1., .94, .82) * esp * .05) * luz;
  gl_FragColor = vec4(fim, a);
  gl_FragColor = sRGBTransferOETF(gl_FragColor);   // a folha da pintura guarda a cor já pronta para a tela
}
