// A moldura funciona como uma janela: só aparece o que é visto através dela.
// noVidro = ponto da tela por onde se enxerga p
vec2 noVidro(vec3 p) { return mix(uOlho.xy, p.xy, uOlho.z / max(uOlho.z - p.z, 1e-4)); }
bool foraDaJanela(vec2 v, float folga) { vec2 q = abs(v) - uTam * .5 + folga; return max(q.x, q.y) > 0.; }
float claro(vec3 c) { return sqrt(dot(c, vec3(.299, .587, .114))); }

// Luz do refletor sobre a tela: mais forte no alto, caindo suave para as bordas
float refletor(vec2 v) {
  vec2 q = (v - vec2(0., uTam.y * .12)) / (uTam * vec2(.95, .9));
  return .5 + .62 * exp(-dot(q, q) * 1.15);
}
// Sombra que a moldura projeta na tela
float sombraDaMoldura(vec2 v) {
  vec2 b = uTam * .5 - abs(v);
  float topo = max(uTam.y * .5 - v.y, 0.);
  return (1. - .6 * exp(-topo / .011)) * (1. - .28 * exp(-max(b.x, 0.) / .007)) * (1. - .16 * exp(-max(b.y, 0.) / .005));
}
