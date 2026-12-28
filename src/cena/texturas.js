import * as THREE from 'three'
import { arquivo } from '../dados/obras.js'

const bitmaps = new THREE.ImageBitmapLoader()
bitmaps.setOptions({ imageOrientation: 'flipY', premultiplyAlpha: 'none', colorSpaceConversion: 'none' })
const imagens = new THREE.TextureLoader()

// Decodifica fora da thread principal; se o navegador não aceitar, usa o caminho comum
export async function carrega(url, { cor = false, mip = cor } = {}) {
  let tex
  try {
    tex = new THREE.Texture(await bitmaps.loadAsync(url))
    tex.flipY = false
  } catch {
    tex = await imagens.loadAsync(url)
  }
  tex.wrapS = tex.wrapT = THREE.MirroredRepeatWrapping
  tex.colorSpace = cor ? THREE.SRGBColorSpace : THREE.NoColorSpace
  tex.generateMipmaps = mip
  tex.minFilter = mip ? THREE.LinearMipmapLinearFilter : THREE.LinearFilter
  tex.anisotropy = cor ? 4 : 1
  tex.needsUpdate = true
  return tex
}

const guardadas = new Map()
export function carregaObra(id) {
  if (!guardadas.has(id)) {
    const pedido = Promise.all([
      carrega(arquivo(id, 'cor'), { cor: true }),
      carrega(arquivo(id, 'fundo'), { cor: true }),
      carrega(arquivo(id, 'mapa'), { mip: true }),
      carrega(arquivo(id, 'tracos')),
      carrega(arquivo(id, 'fluxo')),
    ]).then(([uCor, uFundo, uMapa, uTracos, uFluxo]) => ({ uCor, uFundo, uMapa, uTracos, uFluxo }))
    pedido.catch(() => guardadas.delete(id)) // deixa tentar de novo se a rede falhar
    guardadas.set(id, pedido)
  }
  return guardadas.get(id)
}

const ponto = (r, g, b) => {
  const t = new THREE.DataTexture(new Uint8Array([r, g, b, 255]), 1, 1)
  t.needsUpdate = true
  return t
}
export const vazio = { mapa: ponto(0, 0, 0), fluxo: ponto(128, 128, 0), tracos: ponto(255, 128, 0) }

// Ruído contínuo que se repete sem emenda: r = altura, g/b = inclinação
export function criaRuido(n = 256) {
  const alt = new Float32Array(n * n)
  let semente = 11
  const sorteia = () => (semente = (semente * 16807) % 2147483647) / 2147483647
  for (const [celulas, peso] of [[6, 0.42], [14, 0.27], [32, 0.18], [72, 0.13]]) {
    const g = Float32Array.from({ length: celulas * celulas }, sorteia)
    for (let y = 0; y < n; y++) {
      const v = (y / n) * celulas, y0 = v | 0, ty = v - y0, sy = ty * ty * (3 - 2 * ty), y1 = (y0 + 1) % celulas
      for (let x = 0; x < n; x++) {
        const u = (x / n) * celulas, x0 = u | 0, tx = u - x0, sx = tx * tx * (3 - 2 * tx), x1 = (x0 + 1) % celulas
        const a = g[y0 * celulas + x0], b = g[y0 * celulas + x1], c = g[y1 * celulas + x0], d = g[y1 * celulas + x1]
        alt[y * n + x] += peso * (a + (b - a) * sx + (c - a + (a - b - c + d) * sx) * sy)
      }
    }
  }
  const px = new Uint8Array(n * n * 4)
  for (let y = 0; y < n; y++) {
    for (let x = 0; x < n; x++) {
      const i = y * n + x
      const dx = alt[y * n + ((x + 1) % n)] - alt[y * n + ((x + n - 1) % n)]
      const dy = alt[((y + 1) % n) * n + x] - alt[((y + n - 1) % n) * n + x]
      px[i * 4] = alt[i] * 255
      px[i * 4 + 1] = Math.max(0, Math.min(255, 128 + dx * 900))
      px[i * 4 + 2] = Math.max(0, Math.min(255, 128 + dy * 900))
      px[i * 4 + 3] = 255
    }
  }
  const t = new THREE.DataTexture(px, n, n)
  t.wrapS = t.wrapT = THREE.RepeatWrapping
  t.magFilter = THREE.LinearFilter
  t.minFilter = THREE.LinearMipmapLinearFilter
  t.generateMipmaps = true
  t.anisotropy = 4
  t.needsUpdate = true
  return t
}
