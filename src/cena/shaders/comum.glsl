// ---------- Compartilhado pelas camadas da pintura ----------
uniform vec2 uTam;     // largura e altura da obra, em metros
uniform float uProf;   // até onde a cena recua, em metros
uniform float uAbre;   // 0 = tela plana na parede, 1 = cena aberta
uniform float uRef;    // distância em que a cena aberta coincide com a pintura original
uniform vec3 uOlho;    // câmera, no espaço da obra
uniform vec3 uLuz;     // refletor, no espaço da obra
uniform float uTempo;
uniform vec4 uVento;   // amplitude, altura do pé (0..1), ritmo, até onde vai (0..1, da esquerda)

// Leva um ponto da pintura (uv) para o espaço, a uma distância d (0..1).
// O que está longe cresce na proporção exata para que, de frente, a imagem seja sempre a original.
vec3 noEspaco(vec2 uv, float d, float salto) {
  float z = d * uProf * uAbre - salto;
  return vec3((uv - .5) * uTam * (1. + z / uRef), -z);
}

// Balanço leve: o pé fica parado, a ponta se move mais
vec2 vento(vec2 uv) {
  float h = smoothstep(uVento.y, 1.05, uv.y) * step(uv.x, uVento.w);
  float t = uTempo * uVento.z;
  float fase = uv.x * 7. + uv.y * 5.;
  float x = sin(t * .43 + fase * .5) * .62 + sin(t * .97 + fase * 1.7) * .26 + sin(t * 1.9 + fase * 3.1) * .12;
  float y = sin(t * .61 + fase * 1.3) * .3;
  return vec2(x, y) * uVento.x * h * h;
}
