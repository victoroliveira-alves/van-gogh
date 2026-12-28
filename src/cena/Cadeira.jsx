// A cadeira de palha que Van Gogh pintou em Arles, em 1888, com o cachimbo no assento.
// Cada peça é modelada com pequenas irregularidades, como madeira aparelhada à mão.
import { useEffect, useMemo, useRef } from 'react'
import * as THREE from 'three'
import { mergeGeometries, mergeVertices } from 'three/addons/utils/BufferGeometryUtils.js'
import relevo from './shaders/relevo.glsl?raw'

export const CADEIRA = [1.72, 0, -1.92]

const V = (p) => new THREE.Vector3(...p)

// Uma peça ao longo de um caminho. secao = [largura, espessura]; quina: 2 = roliça, 6 = quase quadrada
function peca(caminho, [larg, esp], { quina = 5, frente = [0, 0, 1], semente = 0 } = {}) {
  const pts = caminho.map(V), curva = pts.length > 2 ? new THREE.CatmullRomCurve3(pts) : new THREE.LineCurve3(...pts)
  const comp = curva.getLength(), volta = 20, r = Math.min(larg, esp) * 0.3, meio = 12
  const aneis = [[0, 0], [0, 0.82], [r * 0.35, 0.95], [r, 1], ...Array.from({ length: meio - 1 }, (_, i) => [r + ((comp - 2 * r) * (i + 1)) / meio, 1]), [comp - r, 1], [comp - r * 0.35, 0.95], [comp, 0.82], [comp, 0]]
  const pos = [], uv = [], idx = [], pot = (v) => Math.sign(v) * Math.abs(v) ** (2 / quina)
  aneis.forEach(([s, k], n) => {
    const t = s / comp, c = curva.getPoint(t), T = curva.getTangent(t), X = V(frente).cross(T).normalize(), Z = T.clone().cross(X)
    const a = 1 + 0.05 * Math.sin(s * 19 + semente * 7) + 0.03 * Math.sin(s * 47 + semente * 3), b = 1 + 0.05 * Math.sin(s * 23 + semente * 5)
    c.addScaledVector(X, 0.0022 * Math.sin(s * 11 + semente))
    for (let j = 0; j <= volta; j++) {
      const g = (j / volta) * Math.PI * 2, p = c.clone().addScaledVector(X, pot(Math.cos(g)) * larg * 0.5 * a * k).addScaledVector(Z, pot(Math.sin(g)) * esp * 0.5 * b * k)
      pos.push(p.x, p.y, p.z); uv.push((j / volta) * (larg + esp) * 2 + semente * 0.37, s + semente * 1.7)
      if (n && j) { const q = pos.length / 3 - 1, o = q - volta - 1; idx.push(o - 1, o, q - 1, o, q, q - 1) }
    }
  })
  const g = new THREE.BufferGeometry()
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3))
  g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2))
  g.setIndex(idx)
  g.computeVertexNormals()
  return g
}

const ASSENTO = { y: 0.452, frente: 0.455, tras: 0.385, fundo: 0.41, alto: 0.05 }

function madeira() {
  const encosto = (y) => -0.185 - ((y - 0.45) / 0.465) * 0.062, p = []
  for (const l of [-1, 1]) {
    p.push(peca([[l * 0.213, 0, 0.196], [l * 0.207, 0.482, 0.19]], [0.037, 0.036], { semente: 1 + l }))
    p.push(peca([[l * 0.176, 0, -0.222], [l * 0.174, 0.45, -0.185], [l * 0.182, 0.925, -0.248]], [0.036, 0.034], { semente: 4 + l }))
    for (const y of [0.135, 0.275]) p.push(peca([[l * 0.211, y, 0.19], [l * 0.175, y + 0.012, -0.205]], [0.024, 0.021], { quina: 2.4, frente: [0, 1, 0], semente: 7 + l + y * 9 }))
  }
  for (const [y, s] of [[0.585, 11], [0.703, 12], [0.823, 13]]) p.push(peca([[-0.176, y, encosto(y)], [0, y + 0.004, encosto(y) - 0.014], [0.176, y, encosto(y)]], [0.054, 0.014], { quina: 6, semente: s }))
  for (const [y, s] of [[0.175, 14], [0.315, 15]]) p.push(peca([[-0.21, y, 0.194], [0.21, y - 0.006, 0.194]], [0.025, 0.022], { quina: 2.4, semente: s }))
  p.push(peca([[-0.175, 0.21, -0.207], [0.175, 0.216, -0.207]], [0.024, 0.021], { quina: 2.4, semente: 16 }))
  return mergeGeometries(p)
}

// Assento: uma almofada de palha com as bordas dobradas sobre as travessas
function assento() {
  let g = new THREE.BoxGeometry(2, 2, 2, 44, 8, 44)
  g.deleteAttribute('uv'); g.deleteAttribute('normal')
  g = mergeVertices(g)
  const p = g.attributes.position, plano = new Float32Array(p.count * 2)
  for (let i = 0; i < p.count; i++) {
    let a = p.getX(i), b = p.getY(i), c = p.getZ(i)
    const m = Math.max(Math.abs(a), Math.abs(c)), k = 1 / (m ** 3.2 + Math.abs(b) ** 3.2) ** (1 / 3.2), q = 1 / (1 + Math.min(Math.abs(a), Math.abs(c)) ** 14 * 0.055)
    a *= k * q; c *= k * q; b *= k
    plano.set([a, c], i * 2)
    const vao = (1 - a * a) * (1 - c * c)
    p.setXYZ(i, (a * THREE.MathUtils.lerp(ASSENTO.tras, ASSENTO.frente, c * 0.5 + 0.5)) / 2, ASSENTO.y + (b * ASSENTO.alto) / 2 - (b > 0 ? 0.017 * vao : 0), (c * ASSENTO.fundo) / 2)
  }
  g.setAttribute('uv', new THREE.BufferAttribute(plano, 2))
  g.computeVertexNormals()
  return g
}

function cachimbo() {
  const tinta = (g, cor) => { const c = new THREE.Color(cor), n = g.attributes.position.count; g.setAttribute('color', new THREE.Float32BufferAttribute(Array.from({ length: n }, () => [c.r, c.g, c.b]).flat(), 3)); return g }
  const bojo = new THREE.LatheGeometry([[0.004, -0.004], [0.011, 0], [0.0145, 0.01], [0.0148, 0.024], [0.0135, 0.036], [0.0105, 0.0365], [0.0095, 0.03], [0.008, 0.012], [0, 0.01]].map(([x, y]) => new THREE.Vector2(x, y)), 28)
  const haste = new THREE.TubeGeometry(new THREE.CatmullRomCurve3([V([0.008, 0.004, 0]), V([0.04, 0.011, 0]), V([0.085, 0.024, 0.002]), V([0.128, 0.028, 0.005])]), 24, 0.0042, 10)
  const boquilha = new THREE.TubeGeometry(new THREE.CatmullRomCurve3([V([0.088, 0.0246, 0.002]), V([0.11, 0.0275, 0.0035]), V([0.143, 0.028, 0.006])]), 12, 0.0046, 10)
  return mergeGeometries([tinta(bojo, '#4a2413'), tinta(haste, '#3a1c10'), tinta(boquilha, '#d8cba8')])
}

const comRelevo = (material, chave, uRuido, altura, cor) => {
  material.onBeforeCompile = (s) => {
    s.uniforms.uRuido = { value: uRuido }
    s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nvarying vec2 vM;\nvarying float vAlto;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvM = uv; vAlto = position.y;')
    s.fragmentShader = s.fragmentShader
      .replace('#include <common>', `#include <common>\nvarying vec2 vM;\nvarying float vAlto;\nuniform sampler2D uRuido;\n${relevo}\n${altura}`)
      .replace('#include <color_fragment>', `float hM = altura(vM); float rugaM = .8;\n${cor}`)
      .replace('#include <roughnessmap_fragment>', 'float roughnessFactor = rugaM;')
      .replace('#include <normal_fragment_maps>', `{
        vec2 dx = dFdx(vM), dy = dFdy(vM);
        normal = entalha(normal, -vViewPosition, vec2(altura(vM + dx) - hM, altura(vM + dy) - hM) * NITIDO);
      }`)
      // embaixo do assento quase não chega luz do ambiente
      .replace('#include <aomap_fragment>', 'float aoM = mix(1., smoothstep(.0, .5, abs(vAlto - .43)) * .75 + .25, step(vAlto, .43)); reflectedLight.indirectDiffuse *= aoM; reflectedLight.indirectSpecular *= aoM;')
  }
  material.customProgramCacheKey = () => chave
  return material
}

export default function Cadeira({ ruido }) {
  const alvo = useMemo(() => new THREE.Object3D(), []), luz = useRef()
  const p = useMemo(() => ({
    madeira: madeira(), assento: assento(), cachimbo: cachimbo(),
    pinho: comRelevo(new THREE.MeshStandardMaterial({ metalness: 0, envMapIntensity: 0.9 }), 'cadeira-pinho', ruido,
      '#define NITIDO smoothstep(.006, .0015, max(length(dx), length(dy)))\nfloat altura(vec2 p) { return .0009 * texture2D(uRuido, p * vec2(8., .55)).r + .0005 * texture2D(uRuido, p * vec2(31., 2.1)).r; }',
      `float veio = texture2D(uRuido, vM * vec2(9., .6)).r, poro = texture2D(uRuido, vM * vec2(38., 2.6) + .3).r, mancha = texture2D(uRuido, vM * vec2(1.1, .7) + .6).r;
       diffuseColor.rgb = mix(vec3(.17, .095, .032), vec3(.5, .325, .125), smoothstep(.28, .72, veio)) * (.72 + .5 * poro) * (.7 + .55 * mancha);
       rugaM = .5 + .25 * poro;`),
    palha: comRelevo(new THREE.MeshStandardMaterial({ metalness: 0, envMapIntensity: 0.8 }), 'cadeira-palha', ruido,
      `#define NITIDO smoothstep(.03, .008, max(length(dx), length(dy)))
       // quatro triângulos: em cada um, os cordões correm em direção à sua travessa
       float cordao(vec2 p) { return (abs(p.x) > abs(p.y) ? p.y * .205 : p.x * .21) / .0062; }
       float altura(vec2 p) { float s = cordao(p) + (texture2D(uRuido, p * 1.7).r - .5) * .9, f = fract(s) * 2. - 1.; return .0021 * sqrt(max(0., 1. - f * f)) + .0008 * texture2D(uRuido, p * vec2(9., 7.)).r; }`,
      `float sM = cordao(vM) + (texture2D(uRuido, vM * 1.7).r - .5) * .9, qual = fract(sin(floor(sM) * 12.9898 + (abs(vM.x) > abs(vM.y) ? 5. : 0.) + sign(vM.x + vM.y) * 3.) * 43758.5);
       vec3 corM = mix(vec3(.3, .19, .06), vec3(.58, .43, .17), qual); corM = mix(corM, vec3(.3, .3, .1), step(.86, qual) * .6);
       float emenda = smoothstep(.05, .0, abs(abs(vM.x) - abs(vM.y)));
       diffuseColor.rgb = corM * (.55 + .5 * smoothstep(.0003, .0019, hM)) * (1. - .45 * emenda);
       rugaM = .72;`),
    barro: new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.38 }),
  }), [ruido])

  // nada se move aqui: a sombra é calculada uma vez só
  useEffect(() => { luz.current.shadow.autoUpdate = false; luz.current.shadow.needsUpdate = true }, [])

  return (
    <>
      <group position={CADEIRA} rotation-y={-0.2}>
        <mesh geometry={p.madeira} material={p.pinho} castShadow receiveShadow />
        <mesh geometry={p.assento} material={p.palha} castShadow receiveShadow />
        <mesh geometry={p.cachimbo} material={p.barro} position={[-0.03, 0.4635, 0.02]} rotation={[0.1, 0.55, 0]} castShadow receiveShadow />
      </group>
      <mesh position={[CADEIRA[0], 0.002, CADEIRA[2]]} rotation-x={-Math.PI / 2} receiveShadow>
        <planeGeometry args={[2.6, 2.6]} />
        <shadowMaterial opacity={0.62} />
      </mesh>
      <primitive object={alvo} position={[CADEIRA[0], 0.35, CADEIRA[2]]} />
      <spotLight ref={luz} target={alvo} position={[0.35, 3.15, -0.55]} angle={0.4} penumbra={1} intensity={42} decay={2} color="#ffdcae" castShadow shadow-mapSize={[1024, 1024]} shadow-radius={3.5} shadow-bias={-0.0006} shadow-normalBias={0.004} shadow-camera-near={1.5} shadow-camera-far={6} />
    </>
  )
}
