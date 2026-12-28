// Assoalho de madeira encerada. O reflexo é calculado: o raio sai do chão,
// encontra a parede e lê a luz e a pintura que estão ali.
uniform sampler2D uRuido, uAtlas;
uniform float uR, uCentro, uAltura, uAcesa;
uniform vec3 uTintas[4];
uniform vec2 uTams[4];
uniform vec2 uCadeira;
varying vec3 vW;

vec3 parede(int i, vec2 l, float d) {
  vec2 meio = uTams[i] * .5, ext = meio + .08;
  vec2 q = (l - vec2(0., .1)) / (vec2(.62, .72) + ext * .75);
  vec3 c = uTintas[i] * (vec3(.36, .36, .4) + vec3(1., .86, .66) * exp(-dot(q, q) * 1.25) * 3.1 * uAcesa);
  float b = .02 + d * .05;
  vec2 k = smoothstep(ext + b, ext - b, abs(l));
  c = mix(c, vec3(.16, .11, .05) * uAcesa, k.x * k.y);
  k = smoothstep(meio + b, meio - b, abs(l));
  vec2 uv = clamp(l / uTams[i] + .5, .02, .98) * .5 + vec2(float(i % 2), float(i / 2)) * .5;
  c = mix(c, texture2D(uAtlas, uv, 1.5).rgb * uAcesa * .95, k.x * k.y);
  return c;
}
void main() {
  // tábuas
  float larg = .145;
  float fila = floor(vW.z / larg), x = vW.x + fract(sin(fila * 91.7) * 437.5) * 1.9;
  float tab = floor(x / 1.9), id = fract(sin(fila * 12.98 + tab * 78.2) * 4375.5);
  vec2 junta = vec2(abs(fract(x / 1.9) - .5) * 1.9, abs(fract(vW.z / larg) - .5) * larg);
  // a fresta tem 1,6 mm; de longe ela alarga e clareia, para não virar pontilhado
  vec2 fio = max(vec2(.0016), vec2(fwidth(vW.x), fwidth(vW.z)) * 1.3);
  float fresta = smoothstep(.95 - fio.x, .95, junta.x) * .0016 / fio.x + smoothstep(larg * .5 - fio.y, larg * .5, junta.y) * min(1., .0022 / fio.y);
  vec3 v1 = texture2D(uRuido, vec2(x * .35 + id * 7., vW.z * 5.5)).rgb, v2 = texture2D(uRuido, vec2(x * 1.4, vW.z * 21. + id * 3.)).rgb;
  vec3 mad = mix(vec3(.048, .026, .014), vec3(.125, .069, .034), id * .55 + v1.r * .45) * (.75 + .5 * v2.r);
  mad *= 1. - .75 * clamp(fresta, 0., 1.);

  vec3 V = normalize(vW - cameraPosition);
  vec3 N = normalize(vec3((v1.g - .5) * .035 + (id - .5) * .012, 1., (v1.b - .5) * .05 + (v2.b - .5) * .02));
  vec3 R = reflect(V, N);
  float tx = ((R.x > 0. ? uR : -uR) - vW.x) / R.x, tz = ((R.z > 0. ? uR : -uR) - vW.z) / R.z;
  // as duas paredes possíveis: perto do canto, uma se mistura na outra, como em madeira encerada
  vec3 hx = vW + R * tx, hz = vW + R * tz;
  vec3 cx = parede(R.x > 0. ? 1 : 3, vec2(R.x > 0. ? hx.z : -hx.z, hx.y - uCentro), tx) * smoothstep(uAltura + .3, uAltura - .1, hx.y);
  vec3 cz = parede(R.z > 0. ? 2 : 0, vec2(R.z > 0. ? -hz.x : hz.x, hz.y - uCentro), tz) * smoothstep(uAltura + .3, uAltura - .1, hz.y);
  float d = min(tx, tz);
  vec3 refl = mix(cx, cz, smoothstep(-1., 1., (tx - tz) / (.03 + d * .2)));
  float fr = .07 + .85 * pow(1. - max(dot(-V, N), 0.), 3.2);

  float borda = min(uR - abs(vW.x), uR - abs(vW.z));
  vec3 luz = vec3(.3, .28, .27) + vec3(1., .85, .62) * (1.25 * exp(-borda / 1.1) + 1.5 * exp(-dot(vW.xz - uCadeira, vW.xz - uCadeira) / .75)) * uAcesa;
  vec3 cor = mad * luz * (1. - .45 * exp(-borda / .1)) + refl * fr * (1. - clamp(fresta, 0., 1.) * .7);
  gl_FragColor = vec4(cor, 1.);
  #include <colorspace_fragment>
}
