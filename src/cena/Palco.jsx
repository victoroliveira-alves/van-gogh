import { useEffect, useMemo, useRef, useState } from 'react'
import { Canvas, useFrame, useThree } from '@react-three/fiber'
import * as THREE from 'three'
import { arquivo, obras } from '../dados/obras.js'
import chaoFrag from './shaders/chao.frag.glsl?raw'
import poeiraVert from './shaders/poeira.vert.glsl?raw'
import poeiraFrag from './shaders/poeira.frag.glsl?raw'
import fachoVert from './shaders/facho.vert.glsl?raw'
import fachoFrag from './shaders/facho.frag.glsl?raw'
import Cadeira, { CADEIRA } from './Cadeira.jsx'
import Quadro, { LAMPADA } from './Quadro.jsx'
import { criaPintura } from './pintura.js'
import { criaRuido } from './texturas.js'
import { criaTitulo } from './titulo.js'
import { SALA, anguloDe, aproxima, calculaAlvo, lugar, mede, trilho } from './trilho.js'

const NOITE = 'noite-estrelada'

// Fitas usadas como pinceladas. O sorteio espalha qualquer quantidade por igual pela tela; depois elas são agrupadas
// por vizinhança, porque a placa de vídeo gasta metade do tempo quando não precisa saltar de um canto ao outro do quadro.
const LADRILHOS = [16, 12]
function criaPinceladas(n, seg = 6) {
  const g = new THREE.InstancedBufferGeometry(), pos = [], idx = []
  for (let i = 0; i <= seg; i++) for (const t of [-1, 1]) pos.push((i / seg) * 2 - 1, t, 0)
  for (let i = 0; i < seg; i++) { const a = i * 2; idx.push(a, a + 2, a + 1, a + 1, a + 2, a + 3) }
  const sem = new Float32Array(n * 4)
  for (let i = 0; i < n; i++) sem.set([(0.5 + i * 0.7548776662) % 1, (0.5 + i * 0.5698402910) % 1, (i * 0.6180339887) % 1, (i * 0.4142135624 + 0.3) % 1], i * 4)
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3))
  const ordem = new THREE.InstancedBufferAttribute(new Float32Array(n * 4), 4)
  g.setAttribute('aSem', ordem)
  g.setIndex(idx)
  const ladrilho = (i) => {
    // a fronteira entre vizinhos é irregular, para nenhuma grade aparecer
    const [x, y] = LADRILHOS.map((q, e) => Math.min(q - 1, Math.max(0, Math.floor(sem[i * 4 + e] * q + (sem[i * 4 + 2 + e] - 0.5) * 0.8))))
    return y * LADRILHOS[0] + (y % 2 ? LADRILHOS[0] - 1 - x : x)
  }
  g.userData.usa = (quantas) => {
    Array.from({ length: quantas }, (_, i) => [ladrilho(i), i]).sort((a, b) => a[0] - b[0] || a[1] - b[1])
      .forEach(([, i], j) => ordem.array.set(sem.subarray(i * 4, i * 4 + 4), j * 4))
    ordem.needsUpdate = true
    g.instanceCount = quantas
  }
  g.userData.usa(n)
  return g
}

// Reflexos do ouro: uma sala escura com quatro faixas de luz no teto
function criaAmbiente(gl) {
  const cena = new THREE.Scene(), cor = (r, g, b) => new THREE.MeshBasicMaterial({ color: new THREE.Color(r, g, b), side: THREE.DoubleSide })
  cena.add(new THREE.Mesh(new THREE.BoxGeometry(10, 6, 10), cor(0.05, 0.05, 0.07)))
  const chao = new THREE.Mesh(new THREE.PlaneGeometry(9.8, 9.8), cor(0.09, 0.05, 0.025))
  chao.rotation.x = -Math.PI / 2; chao.position.y = -2.9; cena.add(chao)
  for (let i = 0; i < 4; i++) {
    const g = new THREE.Group(); g.rotation.y = (i * Math.PI) / 2
    const faixa = new THREE.Mesh(new THREE.PlaneGeometry(2.6, 0.5), cor(17, 13, 8)); faixa.position.set(0, 2.7, -2.6); faixa.rotation.x = Math.PI / 2
    const janela = new THREE.Mesh(new THREE.PlaneGeometry(1.1, 2.2), cor(0.55, 0.65, 0.95)); janela.position.set(3.1, 0.4, -4.8)
    const parede = new THREE.Mesh(new THREE.PlaneGeometry(3.4, 2.6), cor(0.6, 0.42, 0.24)); parede.position.set(-0.6, 0.2, -4.9)
    g.add(faixa, janela, parede); cena.add(g)
  }
  const pmrem = new THREE.PMREMGenerator(gl), alvo = pmrem.fromScene(cena, 0.025)
  pmrem.dispose()
  return alvo.texture
}

function Camera({ ritmo }) {
  const { camera } = useThree(), gl = useThree((s) => s.gl)
  const primeira = useRef(true), corte = useRef(null)
  useFrame((_, bruto) => {
    const dt = Math.min(bruto, 0.12), { atual: s, tela } = trilho
    calculaAlvo(window.scrollY)
    if (ritmo.parado && !primeira.current) {
      // Movimento reduzido: em vez de voar, a imagem apaga e reaparece no lugar novo
      const quieta = trilho.cena
      if (corte.current === null) corte.current = quieta
      if (quieta !== corte.current && !ritmo.trocando) {
        ritmo.trocando = true
        gl.domElement.style.opacity = 0
        setTimeout(() => { const q = trilho.quadros.find((k) => k.cena === trilho.cena); if (q) { Object.assign(trilho.alvo, q.estado); aproxima(0, 1, true) } corte.current = trilho.cena; gl.domElement.style.opacity = 1; ritmo.trocando = false }, 260)
      }
    } else { const longe = Math.min(1, Math.abs(trilho.alvo.ang - s.ang) + Math.abs(trilho.alvo.z - s.z) * 0.25); ritmo.calma = Math.max(longe, (ritmo.calma ?? 0) - dt * 0.7); aproxima(dt, 0.34 + 0.4 * ritmo.calma, primeira.current); if (trilho.quadros.length) primeira.current = false }

    const p = ritmo.ponteiro, k = 1 - Math.exp(-dt * 3.2)
    p.x += (p.ax - p.x) * k; p.y += (p.ay - p.y) * k
    const t = ritmo.uTempo.value, ocioso = ritmo.parado ? 0 : ritmo.toque ? 1 : 0.32
    const mx = p.x + Math.sin(t * 0.21) * ocioso * 0.7 + Math.sin(t * 0.37 + 1) * ocioso * 0.3
    const my = p.y + Math.sin(t * 0.27 + 2) * ocioso * 0.6

    const x = s.x + mx * s.solto, y = s.y + my * s.solto * 0.6, z = s.z
    const sn = Math.sin(s.ang), cs = Math.cos(s.ang)
    camera.position.set(SALA.meia * sn + x * cs - z * sn, SALA.centro + y, -SALA.meia * cs + x * sn + z * cs)
    // o olhar compensa parte do passo: o assunto fica no lugar e o fundo desliza
    const foco = z + 0.35
    camera.rotation.set(s.pit - Math.atan((my * s.solto * 0.6) / foco) * 0.75, -(s.ang + s.yaw - Math.atan((mx * s.solto) / foco) * 0.75), 0, 'YXZ')
    if (camera.fov !== tela.fov) camera.fov = tela.fov
    camera.updateProjectionMatrix()
    camera.projectionMatrix.elements[8] = -s.sx
    camera.projectionMatrix.elements[9] = -s.sy
    camera.projectionMatrixInverse.copy(camera.projectionMatrix).invert()
    ritmo.uAcesa.value = s.acesa
  }, -2)
  return null
}

// Degraus da qualidade automática: fração da resolução e das pinceladas
const NIVEIS = { escala: [1, 0.82, 0.68, 0.55, 0.45], tinta: [1, 0.85, 0.7, 0.5, 0.35] }

function Relogio({ ritmo, pinceladas }) {
  const tela = useThree((s) => s.gl.domElement)
  const conta = useRef({ tempos: [], nivel: 0, lentas: 0, base: 0, fixo: false })
  useFrame((_, dt) => {
    if (!ritmo.parado) ritmo.uTempo.value += Math.min(dt, 0.05)
    if (ritmo.montando) ritmo.monta.value = Math.min(1, ritmo.monta.value + Math.min(dt, 0.04) / 3.4)

    // Qualidade automática: se o computador não acompanha, desenha menos pixels e menos pinceladas.
    // Conta quantos de 60 quadros se atrasaram: um engasgo isolado não pesa, um tremor constante sim.
    const c = conta.current
    if (c.fixo || ritmo.parado || !ritmo.montando) return
    if (ritmo.carregando) { c.tempos.length = 0; return }
    c.tempos.push(dt)
    if (c.tempos.length < 60) return
    const t = c.tempos.sort((a, b) => a - b), atrasados = t.filter((x) => x > 0.024).length
    const media = t.slice(0, 54).reduce((a, b) => a + b, 0) / 54
    c.tempos.length = 0
    c.lentas = atrasados > 14 ? c.lentas + 1 : 0
    if (c.lentas < 2 || c.nivel === 4) return
    const muda = (n) => {
      c.nivel = n; c.lentas = 0; tela.dataset.qualidade = n
      ritmo.mudaEscala(NIVEIS.escala[n])
      pinceladas.userData.usa(Math.round(ritmo.total * NIVEIS.tinta[n]))
    }
    if (!c.nivel) c.base = media
    // dois degraus sem ganho: a tela é que é lenta (economia de bateria, por exemplo), não a placa
    if (c.nivel === 2 && media > c.base * 0.92) { muda(0); c.fixo = true } else muda(c.nivel + 1)
  }, -3)
  return null
}

function Chao({ ritmo, ruido, atlas }) {
  const mat = useMemo(() => {
    const ordem = [...obras].sort((a, b) => lugar[a.id] - lugar[b.id])
    return new THREE.ShaderMaterial({
      vertexShader: 'varying vec3 vW; void main() { vec4 w = modelMatrix * vec4(position, 1.); vW = w.xyz; gl_Position = projectionMatrix * viewMatrix * w; }',
      fragmentShader: chaoFrag,
      uniforms: { uRuido: { value: ruido }, uAtlas: { value: atlas }, uR: { value: SALA.meia }, uCentro: { value: SALA.centro }, uAltura: { value: SALA.altura }, uAcesa: ritmo.uAcesa, uCadeira: { value: new THREE.Vector2(CADEIRA[0], CADEIRA[2]) }, uTintas: { value: ordem.map((o) => new THREE.Color(o.cena.parede)) }, uTams: { value: ordem.map((o) => new THREE.Vector2(...o.cena.tamanho)) } },
    })
  }, [ritmo, ruido, atlas])
  return <mesh material={mat} rotation-x={-Math.PI / 2}><planeGeometry args={[SALA.meia * 2, SALA.meia * 2]} /></mesh>
}

// Trilho no teto, refletores e a poeira que flutua no facho de luz
const FACHO = { altura: 2.15, abertura: 0.36, inclina: 0.7 }
function Luzes({ ritmo, ruido }) {
  const pontos = useMemo(() => {
    const n = 150, pos = new Float32Array(n * 3), sem = new Float32Array(n * 4)
    for (let i = 0; i < n; i++) {
      const k = (i * 0.618) % 1, r = 0.62 * k
      pos.set([(((i * 0.7548) % 1) - 0.5) * 2 * r, LAMPADA[1] - k * 2.1, LAMPADA[2] * (1 - k * 0.92) + (((i * 0.5698) % 1) - 0.4) * r], i * 3)
      sem.set([(i * 0.324) % 1, (i * 0.871) % 1, (i * 0.413) % 1, (i * 0.237) % 1], i * 4)
    }
    const g = new THREE.BufferGeometry()
    g.setAttribute('position', new THREE.BufferAttribute(pos, 3))
    g.setAttribute('aSem', new THREE.BufferAttribute(sem, 4))
    const m = new THREE.ShaderMaterial({ vertexShader: poeiraVert, fragmentShader: poeiraFrag, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, uniforms: { uTempo: ritmo.uTempo, uDpr: { value: 1 }, uOpaco: { value: 0 } } })
    const cone = new THREE.ConeGeometry(FACHO.altura * FACHO.abertura, FACHO.altura, 40, 1, true).translate(0, -FACHO.altura / 2, 0)
    const ar = new THREE.ShaderMaterial({ vertexShader: fachoVert, fragmentShader: fachoFrag, transparent: true, depthWrite: false, side: THREE.FrontSide, blending: THREE.AdditiveBlending, uniforms: { uTempo: ritmo.uTempo, uRuido: { value: ruido }, uOpaco: { value: 0 }, uAltura: { value: FACHO.altura }, uAbertura: { value: FACHO.abertura } } })
    return { g, m, cone, ar }
  }, [ritmo, ruido])
  useFrame(({ gl }) => {
    const a = trilho.atual, dentro = Math.max(a.a0, a.a1, a.a2, a.a3)
    pontos.m.uniforms.uOpaco.value = 0.3 * a.acesa * Math.max(0, 1 - dentro * 2.2)
    pontos.m.uniforms.uDpr.value = gl.getPixelRatio()
    pontos.ar.uniforms.uOpaco.value = 0.3 * a.acesa * Math.min(1, Math.max(0, (a.z - 1.3) / 1.6))
  })
  const preto = useMemo(() => new THREE.MeshStandardMaterial({ color: '#0c0c0e', roughness: 0.5, metalness: 0.4 }), [])
  const lente = useMemo(() => new THREE.MeshBasicMaterial({ color: new THREE.Color(3, 2.5, 1.8) }), [])
  const y = SALA.altura - SALA.centro
  return obras.map((o) => {
    const ang = anguloDe(o.id)
    return (
      <group key={o.id} position={[SALA.meia * Math.sin(ang), SALA.centro, -SALA.meia * Math.cos(ang)]} rotation-y={-ang}>
        <mesh material={preto} position={[0, y - 0.03, LAMPADA[2]]}><boxGeometry args={[4.1, 0.035, 0.035]} /></mesh>
        <group position={LAMPADA} rotation-x={0.82}>
          <mesh material={preto} position={[0, 0.02, 0]}><cylinderGeometry args={[0.045, 0.05, 0.17, 24, 1, false]} /></mesh>
          <mesh material={lente} position={[0, -0.0665, 0]} rotation-x={Math.PI / 2}><circleGeometry args={[0.037, 24]} /></mesh>
        </group>
        <pointLight position={[0, LAMPADA[1], LAMPADA[2]]} intensity={5} color="#ffdcae" distance={4.5} decay={2} />
        <mesh geometry={pontos.cone} material={pontos.ar} position={LAMPADA} rotation-x={FACHO.inclina} renderOrder={7} />
        <points geometry={pontos.g} material={pontos.m} renderOrder={8} frustumCulled={false} />
      </group>
    )
  })
}

// Compila todos os shaders de uma vez, em paralelo, com a cortina ainda fechada:
// a sala inteira fica pronta antes do primeiro passo e nada engasga quando ela aparece
function Prepara({ ritmo, pintura, aoFalhar }) {
  const gl = useThree((s) => s.gl), scene = useThree((s) => s.scene), camera = useThree((s) => s.camera)
  useEffect(() => {
    let vivo = true
    Promise.all([pintura.compila(gl, camera), gl.compileAsync(scene, camera)]).then(() => {
      if (!vivo) return
      const c = gl.getContext()
      if (gl.info.programs.every((p) => c.getProgramParameter(p.program, c.LINK_STATUS))) ritmo.compilou()
      else aoFalhar?.() // placa de vídeo que não aceita algum shader: melhor as imagens que um quadro preto
    })
    return () => { vivo = false }
  }, [gl, scene, camera, pintura, ritmo, aoFalhar])
  return null
}

function Sala({ ritmo, aoFalhar }) {
  const gl = useThree((s) => s.gl), scene = useThree((s) => s.scene)
  const [minis, setMinis] = useState(null)
  const ruido = useMemo(() => criaRuido(), [])
  const movel = ritmo.toque
  const malha = useMemo(() => new THREE.PlaneGeometry(1, 1, movel ? 170 : 260, movel ? 170 : 220), [movel])
  const pinceladas = useMemo(() => criaPinceladas(ritmo.total), [ritmo])
  const titulo = useMemo(() => criaTitulo(), []), pintura = useMemo(() => criaPintura(), [])

  useEffect(() => { scene.environment = criaAmbiente(gl) }, [gl, scene])
  useFrame(({ camera }) => { if (ritmo.compilada) pintura.desenha(gl, scene, camera) }, 1)

  // versões pequenas das quatro obras: aparecem de longe e no reflexo do chão
  useEffect(() => {
    let vivo = true
    Promise.all(obras.map(async (o) => { const im = new Image(); im.crossOrigin = 'anonymous'; im.src = arquivo(o.id, 'mini'); await im.decode(); return [o.id, im] })).then((pares) => {
      if (!vivo) return
      const c = document.createElement('canvas'), x = c.getContext('2d'); c.width = c.height = 512
      const porObra = {}
      for (const [id, im] of pares) {
        const i = lugar[id]
        x.drawImage(im, (i % 2) * 256, 256 - ((i / 2) | 0) * 256, 256, 256)
        const t = new THREE.Texture(im); t.colorSpace = THREE.SRGBColorSpace; t.wrapS = t.wrapT = THREE.MirroredRepeatWrapping; t.needsUpdate = true
        porObra[id] = t
      }
      const atlas = new THREE.CanvasTexture(c); atlas.colorSpace = THREE.SRGBColorSpace
      setMinis({ porObra, atlas })
    }).catch(() => { if (vivo) aoFalhar?.() })
    return () => { vivo = false }
  }, [aoFalhar])

  if (!minis) return null
  return (
    <>
      {obras.map((o) => <Quadro key={o.id} obra={o} mini={minis.porObra[o.id]} ruido={ruido} pinceladas={pinceladas} malha={malha} ritmo={ritmo} pintura={pintura} titulo={o.id === NOITE ? titulo : undefined} />)}
      <Chao ritmo={ritmo} ruido={ruido} atlas={minis.atlas} />
      <mesh position-y={SALA.altura} rotation-x={Math.PI / 2}><planeGeometry args={[SALA.meia * 2, SALA.meia * 2]} /><meshBasicMaterial color="#060609" /></mesh>
      <Cadeira ruido={ruido} />
      <Luzes ritmo={ritmo} ruido={ruido} />
      <Relogio ritmo={ritmo} pinceladas={pinceladas} />
      <Camera ritmo={ritmo} />
      <Prepara ritmo={ritmo} pintura={pintura} aoFalhar={aoFalhar} />
    </>
  )
}

export default function Palco({ aoAbrir, aoFalhar, ativo = true }) {
  const [escala, mudaEscala] = useState(1)
  const ritmo = useMemo(() => {
    const parado = window.matchMedia('(prefers-reduced-motion: reduce)').matches, toque = window.matchMedia('(pointer: coarse)').matches
    const r = {
      parado, toque, total: toque ? 5200 : 9000, trocando: false, carregando: 0,
      uTempo: { value: 20 }, uAcesa: { value: 1 }, monta: { value: parado ? 1 : 0 }, montando: false, tituloVisivel: 0,
      ponteiro: { x: 0, y: 0, ax: 0, ay: 0 },
      primeira: false,
      // a primeira obra tem prioridade na rede; as outras esperam a vez
      libera: (id, giro) => (id === NOITE ? true : r.primeira && (giro < 0.9 || r.vez === id)),
      vez: null, prontas: new Set(), compilada: false, mudaEscala,
    }
    r.compilacao = new Promise((pronta) => { r.compilou = () => { r.compilada = true; pronta() } })
    return r
  }, [])
  useEffect(() => {
    ritmo.chegou = (id) => {
      ritmo.prontas.add(id)
      setTimeout(() => { ritmo.vez = obras.find((o) => !ritmo.prontas.has(o.id))?.id }, id === NOITE ? 4200 : 1200)
      if (id !== NOITE) return
      ritmo.primeira = true
      ritmo.compilacao.then(() => {
        ritmo.montando = true
        setTimeout(() => { ritmo.tituloVisivel = 1 }, ritmo.parado ? 0 : 900)
        aoAbrir?.()
      })
    }
  }, [ritmo, aoAbrir])

  useEffect(() => {
    const mover = (e) => { if (e.pointerType === 'touch') return; ritmo.ponteiro.ax = (e.clientX / window.innerWidth) * 2 - 1; ritmo.ponteiro.ay = -((e.clientY / window.innerHeight) * 2 - 1) }
    const sair = () => { ritmo.ponteiro.ax = ritmo.ponteiro.ay = 0 }
    window.addEventListener('pointermove', mover, { passive: true })
    document.documentElement.addEventListener('pointerleave', sair)
    const olho = new ResizeObserver(mede)
    olho.observe(document.body)
    window.addEventListener('resize', mede)
    mede()
    return () => { window.removeEventListener('pointermove', mover); document.documentElement.removeEventListener('pointerleave', sair); window.removeEventListener('resize', mede); olho.disconnect() }
  }, [ritmo])

  return (
    <Canvas
      dpr={Math.max(0.6, Math.min(Math.max(window.devicePixelRatio, 1), 1.5) * escala)}
      shadows="percentage"
      frameloop={ativo ? 'always' : 'never'}
      gl={{ antialias: true, alpha: false, powerPreference: 'high-performance', stencil: false }}
      camera={{ fov: 40, near: 0.02, far: 24, position: [0, SALA.centro, 0] }}
      onCreated={({ gl, scene }) => {
        gl.debug.checkShaderErrors = import.meta.env.DEV // no site publicado, quem confere é Prepara, sem travar a página
        gl.toneMapping = THREE.NeutralToneMapping
        scene.background = new THREE.Color('#07070c')
        gl.domElement.style.transition = 'opacity .25s ease'
        gl.domElement.addEventListener('webglcontextlost', (e) => { e.preventDefault(); aoFalhar?.() })
      }}
    >
      <Sala ritmo={ritmo} aoFalhar={aoFalhar} />
    </Canvas>
  )
}
