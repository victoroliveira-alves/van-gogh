// Inclina a normal conforme a altura muda entre um pixel e o vizinho
vec3 entalha(vec3 n, vec3 p, vec2 dH) {
  vec3 pX = dFdx(p), pY = dFdy(p), a = cross(pY, n), b = cross(n, pX);
  float det = dot(pX, a);
  return normalize(abs(det) * n - sign(det) * (dH.x * a + dH.y * b));
}
