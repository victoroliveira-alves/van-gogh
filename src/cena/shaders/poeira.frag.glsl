uniform float uOpaco;
varying float vA;
void main() {
  float d = length(gl_PointCoord - .5) * 2.;
  float a = smoothstep(1., 0., d) * max(vA, 0.) * uOpaco;
  gl_FragColor = vec4(vec3(1., .88, .68) * a, a);
}
