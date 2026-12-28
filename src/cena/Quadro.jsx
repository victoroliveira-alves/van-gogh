import { useEffect, useMemo, useRef } from 'react'
import { createPortal, useFrame, useThree } from '@react-three/fiber'
import * as THREE from 'three'
import comum from './shaders/comum.glsl?raw'
import janela from './shaders/janela.glsl?raw'
import telaVert from './shaders/tela.vert.glsl?raw'
import telaFrag from './shaders/tela.frag.glsl?raw'
import pincVert from './shaders/pincelada.vert.glsl?raw'
import pincFrag from './shaders/pincelada.frag.glsl?raw'
import paredeVert from './shaders/parede.vert.glsl?raw'
import paredeFrag from './shaders/parede.frag.glsl?raw'
import tituloVert from './shaders/titulo.vert.glsl?raw'
import tituloFrag from './shaders/titulo.frag.glsl?raw'
import riscoVert from './shaders/risco.vert.glsl?raw'
import riscoFrag from './shaders/risco.frag.glsl?raw'
import { carregaObra, vazio } from './texturas.js'
import { criaMoldura, larguraDa } from './moldura.js'
import { SALA, anguloDe, lugar, trilho } from './trilho.js'

export const LAMPADA = [0, SALA.altura - SALA.centro - 0.16, 1.35]
const quadro = () => new Promise(requestAnimationFrame)

// Fitas finas que ligam os pontos [u, v] na ordem dada
function criaRiscos(pontos, asp) {
  const pos = [], ris = [], idx = [], tam = pontos.slice(1).map((p, i) => Math.hypot(p[0] - pontos[i][0], (p[1] - pontos[i][1]) * asp)), total = tam.reduce((a, b) => a + b, 0)
  let feito = 0
  tam.forEach((t, i) => {
    const a = pontos[i], b = pontos[i + 1], dx = (b[0] - a[0]) / t, dy = (-(b[1] - a[1]) * asp) / t, folga = Math.min(0.021 / t, 0.4)
    for (let k = 0; k <= 10; k++) {
      const s = folga + (1 - 2 * folga) * (k / 10), n = pos.length / 3
      for (const lado of [-1, 1]) { pos.push(a[0] + (b[0] - a[0]) * s, 1 - (a[1] + (b[1] - a[1]) * s), 0); ris.push(dx, dy, lado, (feito + t * s) / total) }
      if (k < 10) idx.push(n, n + 1, n + 2, n + 1, n + 3, n + 2)
    }
    feito += t
  })
  const g = new THREE.BufferGeometry()
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3))
  g.setAttribute('aRisco', new THREE.Float32BufferAttribute(ris, 4))
  g.setIndex(idx)
  return g
}

// Uma obra pendurada na parede: parede, moldura, duas camadas da pintura e as pinceladas soltas.
// O que fica dentro da moldura mora em outra cena (ver pintura.js); aqui a abertura só mostra o resultado.
export default function Quadro({ obra, mini, ruido, pinceladas, malha, ritmo, pintura, titulo }) {
  const grupo = useRef(), dentro = useRef(), gl = useThree((s) => s.gl), { cena, id } = obra
  const n = lugar[id], ang = anguloDe(id)

  const pecas = useMemo(() => {
    const u = {
      uTam: { value: new THREE.Vector2(...cena.tamanho) }, uProf: { value: cena.profundidade }, uAbre: { value: 0 }, uRef: { value: 0.7 },
      uOlho: { value: new THREE.Vector3(0, 0, 2) }, uLuz: { value: new THREE.Vector3(...LAMPADA) }, uTempo: ritmo.uTempo, uVento: { value: new THREE.Vector4(...cena.vento) },
      uCor: { value: mini }, uFundo: { value: mini }, uMapa: { value: vazio.mapa }, uTracos: { value: vazio.tracos }, uFluxo: { value: vazio.fluxo },
      uBorda: { value: new THREE.Vector2(...cena.contorno) }, uPixels: { value: new THREE.Vector2(2560, 2048) },
      uRelevo: { value: 1.5 }, uMonta: { value: 1 }, uBrilho: { value: 0.14 }, uMov: { value: ritmo.parado ? 0 : 1 }, uEspessura: { value: 0.42 },
      uTraco: { value: new THREE.Vector4(cena.tracos.comprimento, cena.tracos.largura, cena.tracos.relevo, cena.tracos.percurso) },
    }
    const material = (vert, frag, frente, extra) => new THREE.ShaderMaterial({ uniforms: u, vertexShader: comum + vert, fragmentShader: comum + janela + frag, defines: frente ? { FRENTE: 1 } : {}, transparent: true, ...extra })
    const parede = new THREE.ShaderMaterial({
      vertexShader: paredeVert, fragmentShader: paredeFrag,
      uniforms: { uTam: u.uTam, uLuz: { value: new THREE.Vector3(...LAMPADA) }, uSala: { value: new THREE.Vector2(SALA.meia, SALA.altura) }, uCentro: { value: SALA.centro }, uTinta: { value: new THREE.Color(cena.parede) }, uMold: { value: larguraDa(cena.moldura) }, uAcesa: ritmo.uAcesa, uRuido: { value: ruido } },
    })
    return {
      u, parede,
      fundo: material(telaVert, telaFrag, false), frente: material(telaVert, telaFrag, true),
      pincFundo: material(pincVert, pincFrag, false, { depthWrite: false }), pincFrente: material(pincVert, pincFrag, true, { depthWrite: false }),
      moldura: criaMoldura(cena.moldura, cena.tamanho, ruido),
      planoParede: new THREE.PlaneGeometry(SALA.meia * 2, SALA.altura).translate(0, SALA.altura / 2 - SALA.centro, 0),
    }
  }, [cena, mini, ruido, ritmo])

  const nome = useMemo(() => {
    if (!titulo) return null
    return new THREE.ShaderMaterial({
      uniforms: { ...pecas.u, uTexto: { value: titulo.textura }, uOpaco: { value: 0 }, uPlano: { value: 0.3 }, uCaixa: { value: new THREE.Vector4(0.5, 0.5, 0.6, titulo.proporcao) } },
      vertexShader: comum + tituloVert, fragmentShader: comum + janela + tituloFrag, transparent: true, depthWrite: false,
    })
  }, [pecas, titulo])

  const riscos = useMemo(() => cena.constelacao && {
    malha: criaRiscos(cena.constelacao, cena.tamanho[1] / cena.tamanho[0]),
    material: new THREE.ShaderMaterial({ uniforms: { ...pecas.u, uRisco: { value: 0 } }, vertexShader: comum + riscoVert, fragmentShader: riscoFrag, transparent: true, depthWrite: false, side: THREE.DoubleSide }),
  }, [cena, pecas])

  const tinta = useRef(), linhas = useRef()
  const estado = useRef({ pedida: false, pronta: false, entra: 0 })
  useEffect(() => {
    const e = estado.current
    e.vivo = true
    return () => { e.vivo = false }
  }, [])

  const olho = useMemo(() => new THREE.Vector3(), [])
  useFrame(({ camera }, dt) => {
    const e = estado.current, { u } = pecas, abre = trilho.atual['a' + n]
    const giro = e.giro = Math.abs(Math.atan2(Math.sin(trilho.atual.ang - ang), Math.cos(trilho.atual.ang - ang)))

    // baixa a obra quando o visitante se aproxima dela
    if (!e.pedida && ritmo.libera(id, giro)) {
      e.pedida = true
      ritmo.carregando++
      carregaObra(id).then(async (t) => {
        // mandar uma imagem grande para a placa custa alguns quadros: sobe uma por vez e, se a obra está fora de vista,
        // espera a câmera parar (no máximo 1,5 s)
        const prazo = performance.now() + 1500
        for (const k of Object.keys(t)) {
          while (t[k].generateMipmaps && !ritmo.parado && ritmo.calma > 0.05 && e.giro > 0.9 && performance.now() < prazo) await quadro()
          gl.initTexture(t[k])
          for (const fim = performance.now() + 80; performance.now() < fim;) await quadro()
        }
        if (!e.vivo) return
        for (const k of Object.keys(t)) u[k].value = t[k]
        const im = t.uCor.image
        u.uPixels.value.set(im.width, im.height)
        e.pronta = true
        ritmo.chegou(id)
      }).catch(() => setTimeout(() => { e.pedida = false }, 3000)).finally(() => { ritmo.carregando-- }) // sem rede: tenta de novo em 3 s
    }
    if (titulo) u.uMonta.value = ritmo.monta.value
    // terminou de carregar com o visitante já diante dela: a profundidade se abre aos poucos, sem salto
    if (e.pronta) e.entra = titulo || ritmo.parado ? 1 : Math.min(1, e.entra + dt / 0.9)

    // de perto só cabe uma parede na tela; de longe, até três
    grupo.current.visible = dentro.current.visible = giro < 1.15 || (trilho.atual.z > 2.2 && giro < 1.8)
    tinta.current.visible = e.pronta && giro < 0.8 && trilho.atual.z < 4.5
    if (!grupo.current.visible) return
    u.uAbre.value = abre * e.entra * e.entra * (3 - 2 * e.entra)
    u.uRef.value = trilho.ref[id]
    u.uOlho.value.copy(grupo.current.worldToLocal(olho.copy(camera.position)))
    u.uLuz.value.set(LAMPADA[0] + ritmo.ponteiro.x * 0.9, LAMPADA[1] + ritmo.ponteiro.y * 0.5, LAMPADA[2])
    if (riscos) {
      riscos.material.uniforms.uRisco.value = trilho.atual.risco * abre
      linhas.current.visible = trilho.atual.risco > 0.02
    }
    if (nome) {
      nome.uniforms.uOpaco.value += (trilho.atual.titulo * ritmo.tituloVisivel - nome.uniforms.uOpaco.value) * Math.min(1, dt * 5)
      nome.uniforms.uCaixa.value.set(...titulo.caixa(trilho.tela))
    }
  }, 0)

  const lugarNaSala = { position: [SALA.meia * Math.sin(ang), SALA.centro, -SALA.meia * Math.cos(ang)], 'rotation-y': -ang }
  return (
    <>
      <group ref={grupo} {...lugarNaSala}>
        <mesh geometry={pecas.planoParede} material={pecas.parede} />
        <mesh geometry={pecas.moldura.corpo} material={pecas.moldura.madeira} />
        <mesh geometry={pecas.moldura.filete} material={pecas.moldura.passe} />
        <mesh material={pintura.cola}><planeGeometry args={cena.tamanho} /></mesh>
      </group>
      {createPortal(
        <group ref={dentro} {...lugarNaSala}>
          <mesh geometry={malha} material={pecas.fundo} renderOrder={1} frustumCulled={false} />
          {nome && <mesh material={nome} renderOrder={3} frustumCulled={false}><planeGeometry args={[1, 1, 24, 1]} /></mesh>}
          <mesh geometry={malha} material={pecas.frente} renderOrder={4} frustumCulled={false} />
          <group ref={tinta}>
            <mesh geometry={pinceladas} material={pecas.pincFundo} renderOrder={2} frustumCulled={false} />
            <mesh geometry={pinceladas} material={pecas.pincFrente} renderOrder={5} frustumCulled={false} />
          </group>
          {riscos && <mesh ref={linhas} geometry={riscos.malha} material={riscos.material} renderOrder={3} frustumCulled={false} />}
        </group>, pintura.cena)}
    </>
  )
}
