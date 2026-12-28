uniform float uRisco;
varying float vLado, vAo;
void main() {
  float ponta = uRisco * 1.06 - vAo;                           // a linha avança como se alguém a riscasse
  float a = smoothstep(0., .012, ponta) * (.85 * smoothstep(.42, .16, abs(vLado)) + .3 * exp(-vLado * vLado * 5.));
  a *= .75 + .25 * exp(-max(ponta, 0.) * 9.);
  if (a < .01) discard;
  gl_FragColor = vec4(1., .84, .5, a * smoothstep(0., .08, uRisco));
  gl_FragColor = sRGBTransferOETF(gl_FragColor);   // a folha da pintura guarda a cor já pronta para a tela
}
