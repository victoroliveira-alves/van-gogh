// Luz visível no ar: soma quanto do cone o olhar atravessa, com um pouco de poeira em suspensão
uniform float uOpaco, uTempo, uAltura, uAbertura;
uniform sampler2D uRuido;
varying vec3 vP, vOlho;
void main() {
  vec3 d = normalize(vP - vOlho);
  // interseção do olhar com o cone de vértice na origem e eixo -y
  float k = uAbertura * uAbertura;
  float a = d.x * d.x + d.z * d.z - k * d.y * d.y, b = vOlho.x * d.x + vOlho.z * d.z - k * vOlho.y * d.y, c = vOlho.x * vOlho.x + vOlho.z * vOlho.z - k * vOlho.y * vOlho.y;
  float q = b * b - a * c;
  if (q <= 0.) discard;
  q = sqrt(q);
  float t0 = (-b - q) / a, t1 = (-b + q) / a;
  if (t0 > t1) { float t = t0; t0 = t1; t1 = t; }
  float meio = max(t0, 0.) * .5 + t1 * .5; vec3 m = vOlho + d * meio;
  if (m.y > 0. || a <= 0.) { m = vP; t1 = 1.; t0 = .8; }
  float alt = clamp(-m.y / uAltura, 0., 1.), raio = max(-m.y * uAbertura, .02);
  float esp = clamp((t1 - max(t0, 0.)) / (raio * 2.), 0., 1.);        // no centro do cone o caminho é mais longo
  float po = texture2D(uRuido, m.xy * .55 + vec2(uTempo * .006, uTempo * .004)).r * texture2D(uRuido, m.zy * 1.3 - uTempo * .005).r;
  float f = esp * esp * pow(1. - alt, 1.6) * smoothstep(0., .05, alt) * (.45 + 1.3 * po);
  gl_FragColor = vec4(vec3(1., .83, .58) * f * uOpaco, 1.);
}
