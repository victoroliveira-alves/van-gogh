uniform vec4 uCaixa;   // centro (x, y), largura e proporção, em frações da obra
uniform float uPlano;
varying vec2 vT;
varying vec3 vP;
void main() {
  vT = uv;
  vec2 q = uCaixa.xy + (uv - .5) * vec2(uCaixa.z, uCaixa.z * uCaixa.w * uTam.x / uTam.y);
  vP = noEspaco(q, uPlano, 0.);
  gl_Position = projectionMatrix * modelViewMatrix * vec4(vP, 1.);
}
