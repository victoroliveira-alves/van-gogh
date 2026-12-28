// O nome do site vira um objeto dentro da pintura: fica atrás do cipreste e na frente do céu
import * as THREE from 'three'

const FONTE = '"Iowan Old Style", "Palatino Linotype", Palatino, Georgia, "Times New Roman", serif'

function escreve(x, texto, centro, y, corpo, peso, espaco) {
  x.font = `${peso} ${corpo}px ${FONTE}`
  const letras = [...texto], larg = letras.map((l) => x.measureText(l).width), vao = corpo * espaco
  let px = centro - (larg.reduce((a, b) => a + b, 0) + vao * (letras.length - 1)) / 2
  letras.forEach((l, i) => { x.fillText(l, px, y); px += larg[i] + vao })
}

export function criaTitulo() {
  const estreito = window.innerWidth / window.innerHeight < 0.9
  const c = document.createElement('canvas'), x = c.getContext('2d')
  c.width = estreito ? 1024 : 2048
  c.height = estreito ? 720 : 560
  const meio = c.width / 2
  x.textBaseline = 'alphabetic'
  const linhas = estreito ? [['VAN', 270], ['GOGH', 500]] : [['VAN GOGH', 300]]
  const corpo = estreito ? 235 : 270
  // sombra larga e suave por baixo, depois a letra
  for (const [desfoque, forca] of [[70, 0.55], [22, 0.5]]) {
    x.shadowColor = `rgba(4, 6, 20, ${forca})`; x.shadowBlur = desfoque; x.fillStyle = `rgba(4, 6, 20, ${forca * 0.6})`
    linhas.forEach(([t, y]) => escreve(x, t, meio, y, corpo, 500, 0.18))
  }
  x.shadowColor = 'transparent'
  x.fillStyle = '#fbf7ec'
  linhas.forEach(([t, y]) => escreve(x, t, meio, y, corpo, 500, 0.18))
  x.shadowColor = 'rgba(4, 6, 20, .9)'; x.shadowBlur = 18
  x.fillStyle = '#f0cf78'
  for (let i = 0; i < (estreito ? 3 : 1); i++) escreve(x, 'SUA HISTÓRIA', meio, estreito ? 640 : 430, 50, 600, 0.45)

  const textura = new THREE.CanvasTexture(c)
  textura.colorSpace = THREE.SRGBColorSpace
  textura.anisotropy = 4
  return {
    textura,
    proporcao: c.height / c.width,
    // centro x, centro y, largura e proporção, em frações da pintura
    caixa: ({ largo, aspecto }) => (estreito ? [0.36 + Math.max(0, aspecto - 0.46) * 0.45, 0.62, Math.min(0.44, aspecto * 0.575), c.height / c.width] : largo ? [0.542, 0.6, 0.74, c.height / c.width] : [0.5, 0.6, 0.8, c.height / c.width]),
  }
}
