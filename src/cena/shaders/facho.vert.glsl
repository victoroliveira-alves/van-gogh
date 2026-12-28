varying vec3 vP, vOlho;
void main() {
  vP = position;
  vOlho = (inverse(modelMatrix) * vec4(cameraPosition, 1.)).xyz;
  gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.);
}
