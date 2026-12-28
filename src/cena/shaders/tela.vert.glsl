uniform sampler2D uMapa;
varying vec2 vUv;
varying vec3 vP;

void main() {
  // a malha passa um pouco da borda; a sobra é espelhada para nunca faltar pintura
  vUv = uv * 1.5 - .25;
  vec3 m = texture2D(uMapa, vUv).rgb;
#ifdef FRENTE
  vec3 p = noEspaco(vUv, m.r, .0007);
  p.xy += vento(vUv) * (.35 + .65 * uAbre);
#else
  vec3 p = noEspaco(vUv, m.g, 0.);
#endif
  vP = p;
  gl_Position = projectionMatrix * modelViewMatrix * vec4(p, 1.);
}
