attribute vec4 aSem;
uniform float uTempo, uDpr;
varying float vA;
void main() {
  vec3 p = position;
  p += vec3(sin(uTempo * .11 + aSem.x * 40.) * .1, -mod(uTempo * .006 * (.4 + aSem.y) + aSem.z, 1.) * .5, cos(uTempo * .09 + aSem.w * 40.) * .1);
  p.y += .5 * aSem.z;
  vec3 a = vec3(0., 1.62, 1.35), b = vec3(0., -.1, 0.), ab = b - a;            // eixo do facho
  float k = clamp(dot(p - a, ab) / dot(ab, ab), 0., 1.), d = length(p - a - ab * k);
  vA = exp(-pow(d / (.05 + k * .5), 2.) * 1.6) * (.35 + .65 * sin(uTempo * (.3 + aSem.y) + aSem.x * 90.));
  vec4 mv = modelViewMatrix * vec4(p, 1.);
  gl_Position = projectionMatrix * mv;
  gl_PointSize = clamp((1.1 + 1.7 * aSem.w) * uDpr * 1.6 / -mv.z, 1., 5. * uDpr);
}
