uniform sampler2D uTexto;
uniform float uOpaco;
varying vec2 vT;
varying vec3 vP;
void main() {
  if (foraDaJanela(noVidro(vP), 0.)) discard;
  vec4 c = texture2D(uTexto, vT);
  gl_FragColor = vec4(c.rgb, c.a * uOpaco);
  gl_FragColor = sRGBTransferOETF(gl_FragColor);   // a folha da pintura guarda a cor já pronta para a tela
}
