// Molduras entalhadas: um perfil de marcenaria percorre os quatro lados, com cantos em meia-esquadria.
// O ornamento (pérolas, folhas, ondulado, veio da madeira) é relevo calculado no shader.
import * as THREE from 'three'
import relevo from './shaders/relevo.glsl?raw'

// pontos do perfil: [afastamento da abertura, altura], em metros
const PERFIS = {
  perolas: { largura: 0.058, estilo: 0, metal: 1, pontos: [[0.008, 0.006], [0.008, 0.012], [0.011, 0.0145], [0.0205, 0.0145], [0.022, 0.012], [0.027, 0.014], [0.034, 0.021], [0.041, 0.031], [0.0455, 0.0345], [0.05, 0.0355], [0.054, 0.033], [0.057, 0.026], [0.058, 0.014], [0.058, -0.012]] },
  ondulada: { largura: 0.088, estilo: 1, metal: 0, pontos: [[0.01, 0.007], [0.01, 0.016], [0.013, 0.0185], [0.018, 0.0185], [0.02, 0.016], [0.024, 0.0165], [0.036, 0.018], [0.046, 0.021], [0.056, 0.027], [0.0565, 0.033], [0.064, 0.0365], [0.074, 0.0365], [0.083, 0.032], [0.0875, 0.022], [0.088, -0.012]] },
  folhas: { largura: 0.096, estilo: 2, metal: 1, pontos: [[0.01, 0.006], [0.01, 0.014], [0.013, 0.017], [0.02, 0.017], [0.022, 0.0145], [0.03, 0.0175], [0.042, 0.027], [0.054, 0.04], [0.064, 0.051], [0.068, 0.054], [0.073, 0.0585], [0.08, 0.0595], [0.087, 0.0555], [0.092, 0.045], [0.0955, 0.028], [0.096, -0.012]] },
  nogueira: { largura: 0.07, estilo: 3, metal: 0, pontos: [[0.009, 0.006], [0.009, 0.0135], [0.0115, 0.0155], [0.014, 0.0135], [0.0145, 0.0115], [0.02, 0.013], [0.035, 0.0175], [0.05, 0.0225], [0.061, 0.0258], [0.066, 0.0255], [0.069, 0.022], [0.07, 0.016], [0.07, -0.012]] },
}
export const larguraDa = (nome) => PERFIS[nome].largura

function varre(L, A, pontos) {
  const pos = [], nor = [], uv = [], idx = []
  const segs = pontos.slice(1).map((p, i) => {
    const dw = p[0] - pontos[i][0], dz = p[1] - pontos[i][1], n = Math.hypot(dw, dz)
    return [-dz / n, dw / n]
  })
  // normal suave ao longo das curvas, viva nas quinas
  const normal = (i, s) => {
    const viz = s === 0 ? segs[i - 1] : segs[i + 1], eu = segs[i]
    if (!viz || viz[0] * eu[0] + viz[1] * eu[1] < 0.62) return eu
    const a = eu[0] + viz[0], b = eu[1] + viz[1], n = Math.hypot(a, b)
    return [a / n, b / n]
  }
  for (const [tx, ty, nx, ny, meioT, meioN] of [[1, 0, 0, 1, L / 2, A / 2], [0, -1, 1, 0, A / 2, L / 2], [-1, 0, 0, -1, L / 2, A / 2], [0, 1, -1, 0, A / 2, L / 2]]) {
    segs.forEach((_, i) => {
      const b = pos.length / 3
      for (const s of [0, 1]) {
        const [w, z] = pontos[i + s], [na, nb] = normal(i, s)
        for (const l of [-1, 1]) {
          const u = l * (meioT + w)
          pos.push(tx * u + nx * (meioN + w), ty * u + ny * (meioN + w), z)
          nor.push(nx * na, ny * na, nb)
          uv.push(u, w)
        }
      }
      idx.push(b, b + 1, b + 2, b + 1, b + 3, b + 2)
    })
  }
  const g = new THREE.BufferGeometry()
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3))
  g.setAttribute('normal', new THREE.Float32BufferAttribute(nor, 3))
  g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2))
  g.setIndex(idx)
  return g
}

const ENTALHE = /* glsl */ `
varying vec2 vM;
uniform sampler2D uRuido;
uniform int uEstilo;
float conta(vec2 p, float c, float r, float passo) {
  vec2 d = vec2(mod(p.x + passo * .5, passo) - passo * .5, p.y - c) / r;
  return r * sqrt(max(0., 1. - dot(d, d)));
}
float folha(vec2 p, float w0, float w1, float passo, float desloca) {
  float y = (p.y - w0) / (w1 - w0);
  if (y <= 0. || y >= 1.) return 0.;
  float x = abs(mod(p.x + passo * (.5 + desloca), passo) - passo * .5) / passo;
  float larg = .47 * pow(sin(3.1416 * pow(y, .7)), .8) * (1. - .3 * y) + .001;
  float corpo = 1. - smoothstep(larg * .35, larg, x);
  float nervo = .5 * exp(-pow(x / .03, 2.));
  float veias = .28 * sin((y * 1.15 - x * 1.9) * 40.) * smoothstep(.02, .09, x);
  return corpo * (1. - nervo + veias);
}
float altura(vec2 p) {
  float n = texture2D(uRuido, p * vec2(3.1, 17.)).r;
  if (uEstilo == 0) return conta(p, .01575, .0037, .0086) + .0006 * n + .0011 * smoothstep(.0275, .03, p.y) * smoothstep(.043, .04, p.y) * sin(p.x * 420.);
  if (uEstilo == 1) {
    float f1 = smoothstep(.0205, .022, p.y) * smoothstep(.0555, .054, p.y), f2 = smoothstep(.0575, .06, p.y) * smoothstep(.086, .083, p.y);
    return f1 * .0010 * sin(p.x * 780. + sin(p.y * 210.) * 1.6) + f2 * .0013 * sin(p.x * 620.) + conta(p, .0155, .0016, .0042) * .6;
  }
  if (uEstilo == 2) {
    float a = max(folha(p, .0235, .066, .044, 0.), .72 * folha(p, .021, .05, .044, .5));
    float g = smoothstep(.069, .073, p.y) * smoothstep(.092, .087, p.y) * abs(sin((p.x + p.y * .85) * 196.));
    return a * .0062 + g * .0034 + conta(p, .0165, .0024, .0058) + .0005 * n;
  }
  return .00045 * texture2D(uRuido, p * vec2(1.7, 46.)).r + .0002 * n;
}
`

export function criaMoldura(nome, [L, A], uRuido) {
  const p = PERFIS[nome], folga = 0.003
  const madeira = new THREE.MeshStandardMaterial({ color: '#ffffff', metalness: p.metal, roughness: 0.42, envMapIntensity: 1 })
  madeira.onBeforeCompile = (s) => {
    s.uniforms.uRuido = { value: uRuido }
    s.uniforms.uEstilo = { value: p.estilo }
    s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nvarying vec2 vM;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvM = uv;')
    s.fragmentShader = s.fragmentShader
      .replace('#include <common>', '#include <common>\n' + relevo + ENTALHE)
      .replace('#include <color_fragment>', /* glsl */ `
        float hM = altura(vM);
        vec3 r1M = texture2D(uRuido, vM * vec2(2.3, 5.)).rgb, r2M = texture2D(uRuido, vM * vec2(11., 23.) + .4).rgb;
        float fundoM = uEstilo == 2 ? smoothstep(.0045, .0004, hM) * smoothstep(.022, .026, vM.y) : uEstilo == 0 ? smoothstep(.0022, .0002, hM) * step(vM.y, .021) * step(.0112, vM.y) : 0.;
        float gastoM, rugaM, metalM;
        if (uEstilo == 0 || uEstilo == 2) {
          // folha de ouro envelhecida: bolo vermelho nas quinas gastas, pátina escura nos vãos
          vec3 ouro = mix(vec3(.80, .53, .19), vec3(.98, .72, .33), r1M.r);
          gastoM = smoothstep(.6, .78, r2M.r * .55 + r1M.r * .5) * .75;
          diffuseColor.rgb = mix(ouro, vec3(.23, .05, .025), gastoM);
          diffuseColor.rgb = mix(diffuseColor.rgb, vec3(.07, .042, .02), clamp(fundoM * .85 + smoothstep(.45, .2, r2M.r) * .25, 0., 1.));
          metalM = 1. - clamp(gastoM + fundoM * .8, 0., 1.); rugaM = mix(.3, .52, r2M.r) + gastoM * .25 + fundoM * .3;
        } else {
          float veio = texture2D(uRuido, vM * vec2(.8, 21.) + r1M.r * .06).r;
          vec3 esc = uEstilo == 1 ? vec3(.022, .015, .011) : vec3(.085, .04, .018), cla = uEstilo == 1 ? vec3(.05, .032, .02) : vec3(.24, .125, .06);
          diffuseColor.rgb = mix(esc, cla, smoothstep(.3, .72, veio) * .8 + r2M.r * .2);
          rugaM = uEstilo == 1 ? .27 + .2 * r2M.r : .4 + .22 * veio; metalM = 0.;
          // filete dourado junto à pintura
          float fil = uEstilo == 1 ? smoothstep(.0198, .019, vM.y) : smoothstep(.0143, .0138, vM.y);
          diffuseColor.rgb = mix(diffuseColor.rgb, mix(vec3(.78, .5, .18), vec3(.96, .7, .32), r1M.r), fil); metalM = fil; rugaM = mix(rugaM, .38, fil);
        }`)
      .replace('#include <roughnessmap_fragment>', 'float roughnessFactor = rugaM;')
      .replace('#include <metalnessmap_fragment>', 'float metalnessFactor = metalM;')
      .replace('#include <normal_fragment_maps>', /* glsl */ `
        {
          vec2 dx = dFdx(vM), dy = dFdy(vM);
          float some = smoothstep(.0045, .0015, max(length(dx), length(dy)));   // longe demais: o entalhe vira brilho médio
          vec2 dH = vec2(altura(vM + dx) - hM, altura(vM + dy) - hM) * some;
          normal = entalha(normal, -vViewPosition, dH);
        }`)
      .replace('#include <aomap_fragment>', /* glsl */ `
        float aoM = mix(.42, 1., smoothstep(-.012, .02, vM.y * .55)) * (1. - .55 * fundoM);
        reflectedLight.indirectDiffuse *= aoM; reflectedLight.indirectSpecular *= aoM;`)
  }
  madeira.customProgramCacheKey = () => 'moldura-entalhada'

  // passe-partout creme: a borda clara que o site sempre teve em volta das imagens
  const passe = new THREE.MeshStandardMaterial({ color: '#f3efe6', roughness: 0.82, metalness: 0, envMapIntensity: 0.55 })
  const w0 = p.pontos[0][0]
  return {
    corpo: varre(L, A, p.pontos),
    filete: varre(L, A, [[-folga, 0.0005], [-folga, 0.0062], [w0 * 0.4, 0.0078], [w0, 0.0072]]),
    madeira,
    passe,
  }
}
