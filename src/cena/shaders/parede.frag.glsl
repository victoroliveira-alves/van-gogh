// Parede de reboco pintado, iluminada só pelo refletor da obra
uniform vec2 uTam, uSala;       // obra; meia largura e altura da sala
uniform vec3 uTinta, uLuz;
uniform float uMold, uAcesa, uCentro;
uniform sampler2D uRuido;       // r = altura, g/b = inclinação
varying vec3 vP;

// sombra de um retângulo desfocado (exata e barata)
vec2 erf2(vec2 x) { vec2 s = sign(x), a = abs(x); x = 1. + (.278393 + (.230389 + .078108 * (a * a)) * a) * a; x *= x; return s - s / (x * x); }
float sombra(vec2 p, vec2 meio, float sig) {
  vec2 x = erf2((p.x + vec2(meio.x, -meio.x)) / (sig * 1.4142)), y = erf2((p.y + vec2(meio.y, -meio.y)) / (sig * 1.4142));
  return .25 * (x.x - x.y) * (y.x - y.y);
}
void main() {
  vec2 b = abs(vP.xy) - uTam * .5;
  if (max(b.x, b.y) < -.0005) discard;              // a abertura da janela
  vec3 g = texture2D(uRuido, vP.xy * 1.3).rgb, f = texture2D(uRuido, vP.xy * 5.1 + .37).rgb;
  vec3 N = normalize(vec3(-(g.gb - .5) * .5 - (f.gb - .5) * .75, 1.));
  vec3 L = normalize(uLuz - vP);
  float dif = max(dot(N, L), 0.);

  vec2 ext = uTam * .5 + uMold;
  vec2 q = (vP.xy - vec2(0., .1)) / (vec2(.62, .72) + ext * .75);
  float foco = exp(-dot(q, q) * 1.25);
  float leque = exp(-pow(max(0., -vP.y - ext.y) / 1.15, 2.)) * exp(-pow(vP.x / (.8 + ext.x - vP.y * .25), 2.)) * .22;

  float s = 1. - .62 * sombra(vP.xy - vec2(.0, -.055), ext * .985, .045);
  s *= 1. - .55 * sombra(vP.xy - vec2(.0, -.014), ext, .012);

  float chao = vP.y + uCentro, teto = uSala.y - chao;
  float canto = 1. - .5 * exp(-(uSala.x - abs(vP.x)) / .28);
  float oc = canto * (1. - .35 * exp(-teto / .3)) * (1. - .3 * exp(-chao / .22));

  vec3 tinta = uTinta * (.88 + .24 * g.r) * (.95 + .1 * f.r);
  vec3 cor = tinta * (vec3(.36, .36, .4) + vec3(.2, .15, .1) * exp(-chao / 1.1) * uAcesa + vec3(1., .86, .66) * (foco * 3.1 + leque * 2.4) * dif * s * uAcesa) * oc;

  // rodapé
  float rod = smoothstep(.125, .122, chao);
  cor = mix(cor, cor * .35 + vec3(.004), rod);
  cor += vec3(.05, .043, .032) * smoothstep(.004, 0., abs(chao - .124)) * (.15 + leque * 2.) * uAcesa;
  gl_FragColor = vec4(cor, 1.);
  #include <colorspace_fragment>
}
