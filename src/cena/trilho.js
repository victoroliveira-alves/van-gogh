// A coreografia: transforma a posição da rolagem em posição da câmera.
// A sala é quadrada, com uma obra em cada parede. Avançar é virar à direita.
import { noAlto } from '../dados/enquadra.js'
import { obras } from '../dados/obras.js'
import { larguraDa } from './moldura.js'

export const SALA = { meia: 3.4, altura: 3.3, centro: 1.52 }
const P = Math.PI
const ORDEM = ['noite-estrelada', 'autorretrato', 'girassois', 'noite-rodano']
export const lugar = Object.fromEntries(ORDEM.map((id, i) => [id, i]))
export const anguloDe = (id) => lugar[id] * (P / 2)
// Na segunda visita à Noite Estrelada a volta se completa: 360 graus
const anguloCena = (id) => (id === 'noite-estrelada' ? 2 * P : anguloDe(id))

const CHAVES = ['ang', 'x', 'y', 'z', 'yaw', 'pit', 'sx', 'sy', 'solto', 'acesa', 'titulo', 'risco', 'a0', 'a1', 'a2', 'a3']
const base = () => ({ ang: 0, x: 0, y: 0, z: 2, yaw: 0, pit: 0, sx: 0, sy: 0, solto: 0.08, acesa: 1, titulo: 0, risco: 0, a0: 0.1, a1: 0.1, a2: 0.1, a3: 0.1 })

export const trilho = {
  quadros: [], // [{ pos, estado, cena }]
  alvo: base(),
  atual: base(),
  vel: Object.fromEntries(CHAVES.map((k) => [k, 0])),
  tela: { l: 1, a: 1, tan: 0.36, aspecto: 1, fov: 40, largo: true },
  ref: Object.fromEntries(ORDEM.map((id) => [id, 0.7])),
  pronto: false,
}

const lim = (v, a, b) => Math.min(b, Math.max(a, v))
const suave = (a, b, x) => { const t = lim((x - a) / (b - a), 0, 1); return t * t * (3 - 2 * t) }

export function ajustaTela(l, a) {
  const aspecto = l / a, largo = l >= 1024 && aspecto > 1.05
  const fov = aspecto > 1.05 ? 40 : aspecto > 0.7 ? 46 : 54
  const tan = Math.tan((fov * P) / 360)
  trilho.tela = { l, a, aspecto, fov, tan, largo }
  // distância em que a obra cobre a tela inteira
  for (const o of obras) {
    const [L, A] = o.cena.tamanho
    trilho.ref[o.id] = Math.min(L / (2 * tan * aspecto), A / (2 * tan)) * 0.96
  }
}

const abre = (e, id, v) => { e['a' + lugar[id]] = v; return e }

const passaDaTela = (alto) => alto > window.innerHeight * 1.1

// Em frente à parede, com a obra encaixada na área livre da página
function naParede(o, el) {
  const { tan, aspecto, largo } = trilho.tela, [L, A] = o.cena.tamanho, m = larguraDa(o.cena.moldura)
  let r = largo ? { cx: -0.47, cy: 0, w: 0.86, h: 1.5 } : { cx: 0, cy: 0.42, w: 1.72, h: 0.86 }
  const vaga = el?.querySelector('[data-vaga]')
  if (vaga && el) { // o espaço reservado no HTML manda: o 3D se ajusta a ele
    const v = vaga.getBoundingClientRect(), s = el.getBoundingClientRect(), { l, a } = trilho.tela, meio = s.top + (passaDaTela(s.height) ? a : s.height) / 2
    if (v.width > 40 && v.height > 40) r = { cx: ((v.left + v.width / 2) / l) * 2 - 1, cy: -((v.top + v.height / 2 - meio) / a) * 2, w: (v.width / l) * 1.84, h: (v.height / a) * 1.96 }
  }
  const z = Math.max((L + 2 * m) / (r.w * tan * aspecto), (A + 2 * m) / (r.h * tan))
  const x = largo ? z * 0.13 : 0, e = base()
  return abre(Object.assign(e, { ang: anguloCena(o.id), x, y: z * 0.02, z, sx: r.cx + x / (z * tan * aspecto), sy: r.cy + (z * 0.02) / (z * tan), solto: z * 0.055 }), o.id, 0.13)
}

// Dentro da pintura, olhando para um detalhe
function naParada(o, { foco, prof, zoom, lado, destaque }, ang = anguloCena(o.id)) {
  const { tan, aspecto, largo } = trilho.tela, [L, A] = o.cena.tamanho, ref = trilho.ref[o.id], D = o.cena.profundidade
  const c = ref * (largo ? zoom : Math.min(1, zoom * 1.12)), d = prof * D, k = 1 + d / ref
  const fx = largo ? { direita: -0.3, esquerda: 0.3 }[lado] ?? 0 : 0, fy = largo ? (lado === 'baixo' ? 0.24 : 0) : noAlto(foco) ? -0.3 : 0.36
  const qx = (foco[0] - 0.5) * L, qy = (0.5 - foco[1]) * A
  const x = qx * 0.5, y = qy * 0.5
  let yaw = Math.atan2(qx * k - x, c + d) - Math.atan(fx * tan * aspecto)
  let pit = Math.atan2(qy * k - y, c + d) - Math.atan(fy * tan)
  // não deixa o olhar passar da borda da pintura
  const limita = (v, meio, pos, abertura, folga) => {
    let a = -9, b = 9
    for (const z of [0.12 * D, D]) {
      const e = meio * (1 + z / ref) * (1 + folga)
      a = Math.max(a, Math.atan2(-e - pos, c + z) + abertura)
      b = Math.min(b, Math.atan2(e - pos, c + z) - abertura)
    }
    return a > b ? (a + b) / 2 : lim(v, a, b)
  }
  yaw = limita(yaw, L / 2, x, Math.atan(tan * aspecto), -0.03)
  pit = limita(pit, A / 2, y, Math.atan(tan), -0.02)
  return abre(Object.assign(base(), { ang, x, y, z: c, yaw, pit, solto: c * 0.13, risco: destaque === 'constelacao' ? 1 : 0 }), o.id, 1)
}

function estadoDe(cena, el) {
  const [tipo, id, n] = cena.split(':'), noite = obras.find((o) => o.id === 'noite-estrelada'), { largo } = trilho.tela
  if (tipo === 'inicio') return Object.assign(naParada(noite, { foco: largo ? [0.5, 0.44] : [0.34, 0.42], prof: 0.5, zoom: 1, lado: 'centro' }, 0), { titulo: 1 }, largo ? {} : { pit: 0, y: 0, z: trilho.ref[noite.id] * 0.93 })
  if (tipo === 'recuo') return Object.assign(base(), largo ? { ang: 0.7, y: -0.28, z: SALA.meia + 3.7, pit: -0.075, solto: 0.3 } : { ang: 0, y: -0.02, z: 5.6, sy: 0.1, solto: 0.22 })
  if (tipo === 'vida') return Object.assign(base(), { ang: 2 * P, x: 0, y: 0.1, z: 5.2, acesa: 0.35, solto: 0.2 })
  const o = obras.find((x) => x.id === id)
  return tipo === 'parede' ? naParede(o, el) : naParada(o, o.paradas[+n])
}

// Mede as seções da página e monta a sequência de quadros-chave
export function mede() {
  ajustaTela(window.innerWidth, window.innerHeight)
  const meia = window.innerHeight / 2
  const seq = [...document.querySelectorAll('[data-cena]')].flatMap((el) => {
    const r = el.getBoundingClientRect(), topo = r.top + window.scrollY, { cena } = el.dataset, estado = estadoDe(cena, el)
    if (cena === 'vida') return { pos: topo + Math.min(r.height / 2, meia * 1.2), cena, estado }
    if (cena.startsWith('parede') && passaDaTela(r.height)) return [topo + meia, topo + r.height - meia].map((pos) => ({ pos, cena, estado }))
    return { pos: topo + r.height / 2, cena, estado }
  })
  // entre uma obra e a seguinte, a câmera recua até o canto oposto e mostra as duas paredes
  const quadros = [], { largo } = trilho.tela
  seq.forEach((q, i) => {
    const ant = seq[i - 1]
    if (ant && q.cena.startsWith('parede') && ant.cena !== 'recuo' && ant.cena !== q.cena) {
      const de = ant.estado.ang, para = q.estado.ang, longe = { z: SALA.meia + (largo ? 3.9 : 2.6), y: -0.22, pit: -0.07, solto: 0.3 }
      // na tela estreita não cabem as duas: vê-se uma de longe e depois a outra
      for (const [t, ang] of largo ? [[0.52, (de + para) / 2]] : [[0.36, de + 0.2], [0.68, para - 0.2]]) quadros.push({ pos: ant.pos + (q.pos - ant.pos) * t, cena: 'giro', estado: Object.assign(base(), longe, { ang }) })
    }
    quadros.push(q)
  })
  trilho.quadros = quadros
}

export function calculaAlvo(rolagem) {
  const q = trilho.quadros
  if (!q.length) return
  const c = rolagem + window.innerHeight / 2
  let i = 0
  while (i < q.length - 1 && q[i + 1].pos <= c) i++
  const a = q[i], b = q[Math.min(i + 1, q.length - 1)]
  const t = a === b ? 0 : suave(0.1, 0.9, (c - a.pos) / (b.pos - a.pos))
  for (const k of CHAVES) trilho.alvo[k] = a.estado[k] + (b.estado[k] - a.estado[k]) * t
  trilho.cena = t < 0.5 ? a.cena : b.cena
}

// Amortecimento crítico: acelera e freia como um corpo de verdade
export function aproxima(dt, tempo, imediato = false) {
  const { alvo, atual, vel } = trilho
  const volta = Math.round((alvo.ang - atual.ang) / (2 * P)) * 2 * P // sempre pelo caminho mais curto
  if (volta) atual.ang += volta
  for (const k of CHAVES) {
    if (imediato) { atual[k] = alvo[k]; vel[k] = 0; continue }
    const w = 2 / tempo, x = w * dt, e = 1 / (1 + x + 0.48 * x * x + 0.235 * x * x * x)
    const d = atual[k] - alvo[k], tmp = (vel[k] + w * d) * dt
    vel[k] = (vel[k] - w * tmp) * e
    atual[k] = alvo[k] + (d + tmp) * e
  }
}
