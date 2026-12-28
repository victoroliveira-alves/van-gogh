import * as THREE from 'three'

// As pinturas são desenhadas à parte, sem suavização de bordas, e depois coladas na abertura de cada moldura.
// Milhares de pinceladas translúcidas com suavização custariam mais que o dobro, e a borda delas já nasce macia.
// A sala, com as molduras e a cadeira, continua suavizada.
export function criaPintura() {
  const cena = new THREE.Scene(), tam = new THREE.Vector2()
  const folha = new THREE.WebGLRenderTarget(1, 1, { minFilter: THREE.NearestFilter, magFilter: THREE.NearestFilter })
  const cola = new THREE.ShaderMaterial({
    uniforms: { uPintura: { value: folha.texture } },
    vertexShader: 'void main() { gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); }',
    fragmentShader: 'uniform sampler2D uPintura;\nvoid main() { gl_FragColor = vec4(texelFetch(uPintura, ivec2(gl_FragCoord.xy), 0).rgb, 1.); }',
  })
  const compila = (gl, camera) => {
    gl.setRenderTarget(folha)
    const espera = gl.compileAsync(cena, camera)
    gl.setRenderTarget(null)
    return espera
  }
  const desenha = (gl, sala, camera) => {
    gl.getDrawingBufferSize(tam)
    if (tam.x !== folha.width || tam.y !== folha.height) folha.setSize(tam.x, tam.y)
    gl.setRenderTarget(folha)
    gl.render(cena, camera)
    gl.setRenderTarget(null)
    gl.render(sala, camera)
  }
  return { cena, cola, compila, desenha }
}
