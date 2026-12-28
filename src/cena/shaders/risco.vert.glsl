// Linha fina que liga estrelas, desenhada na profundidade em que elas estão
attribute vec4 aRisco;        // direção do traço (x, y), lado (-1..1), posição ao longo do desenho (0..1)
uniform sampler2D uMapa;
varying float vLado, vAo;
void main() {
  vLado = aRisco.z; vAo = aRisco.w;
  vec3 p = noEspaco(position.xy, texture2D(uMapa, position.xy).g, .012);
  p.xy += vec2(-aRisco.y, aRisco.x) * aRisco.z * uTam.x * .0034;
  gl_Position = projectionMatrix * modelViewMatrix * vec4(p, 1.);
}
