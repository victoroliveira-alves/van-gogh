import { Component, Suspense, lazy, useCallback, useEffect, useState } from 'react'
import { arquivo, obras } from './dados/obras.js'
import Obra from './componentes/Obra.jsx'
import Surge from './componentes/Surge.jsx'
import Topo from './componentes/Topo.jsx'
import Vida from './componentes/Vida.jsx'

const Palco = lazy(() => import('./cena/Palco.jsx'))

function temWebGL() {
  try {
    return !!document.createElement('canvas').getContext('webgl2')
  } catch {
    return false
  }
}

// Rede de segurança: se a cena 3D não baixar ou quebrar, o site continua inteiro, com as imagens
class Rede extends Component {
  state = { caiu: false }
  static getDerivedStateFromError() { return { caiu: true } }
  componentDidCatch() { this.props.aoFalhar() }
  render() { return this.state.caiu ? null : this.props.children }
}

// Leva a página até uma seção; a câmera faz o caminho sozinha
function rolaAte(el, suave) {
  if (!el) return
  const r = el.getBoundingClientRect(), a = window.innerHeight
  const topo = r.top + window.scrollY + (r.height > a * 1.02 && !el.dataset.cena?.startsWith('parada') ? 0 : (r.height - a) / 2)
  window.scrollTo({ top: Math.max(0, topo), behavior: suave ? 'smooth' : 'instant' })
}

export default function App() {
  const [cena3d, setCena3d] = useState(temWebGL)
  const [aberta, setAberta] = useState(false)
  const [ativa, setAtiva] = useState('inicio')
  const [coberta, setCoberta] = useState(false)

  const abre = useCallback(() => setAberta(true), []), falha = useCallback(() => setCena3d(false), [])
  const irPara = useCallback((id) => {
    if (id === 'inicio') return window.scrollTo({ top: 0, behavior: cena3d ? 'instant' : 'smooth' })
    rolaAte(id === 'vida' ? document.getElementById('vida') : document.querySelector(`[data-cena="parede:${id}"]`), !cena3d)
    document.getElementById(`${id}-titulo`)?.focus({ preventScroll: true })
  }, [cena3d])
  const irParada = useCallback((id) => rolaAte(document.querySelector(`[data-cena="parada:${id}:0"]`), true), [])

  // Sabe em que obra o visitante está, para o menu e o botão "próximo"
  useEffect(() => {
    const olho = new IntersectionObserver((es) => es.forEach((e) => e.isIntersecting && setAtiva(e.target.dataset.obra)), { rootMargin: '-49% 0px -49% 0px' })
    document.querySelectorAll('[data-obra]').forEach((el) => olho.observe(el))
    return () => olho.disconnect()
  }, [])

  // Quando a biografia cobre a tela, a cena 3D descansa
  useEffect(() => {
    const fim = document.querySelector('#vida ol')
    let espera
    const olho = new IntersectionObserver(([e]) => {
      const cobre = e.boundingClientRect.top < 0 && e.isIntersecting
      clearTimeout(espera)
      if (cobre) espera = setTimeout(() => setCoberta(true), 3000) // dá tempo de a câmera chegar
      else setCoberta(false)
    }, { rootMargin: '0px 0px -100% 0px' })
    olho.observe(fim)
    return () => { clearTimeout(espera); olho.disconnect() }
  }, [])

  return (
    <>
      <div aria-hidden="true" className="fixed inset-0 -z-10 bg-noite">
        <img src={arquivo('noite-estrelada', 'media')} alt="" className={`absolute inset-0 size-full object-cover object-[34%_44%] lg:object-[50%_44%] ${cena3d ? 'opacity-25' : 'opacity-45'}`} />
        {cena3d && (
          <div className={`absolute inset-0 transition-opacity duration-500 ${aberta ? '' : 'opacity-0'}`}>
            <Rede aoFalhar={falha}>
              <Suspense fallback={null}>
                <Palco ativo={!coberta} aoAbrir={abre} aoFalhar={falha} />
              </Suspense>
            </Rede>
          </div>
        )}
      </div>

      <Topo ativa={ativa} irPara={irPara} />

      <main>
        <section data-cena="inicio" data-obra="inicio" className="relative flex h-svh flex-col items-center justify-end px-5 pb-8 text-center">
          <div className={cena3d ? 'sr-only' : 'absolute inset-x-5 top-1/2 -translate-y-1/2'}>
            <h1 className="font-titulo text-[clamp(2.6rem,9vw,7rem)] font-medium tracking-[0.18em] uppercase [text-shadow:0_2px_20px_rgb(0_0_0/0.85)]">Van Gogh</h1>
            <p className="mt-3 text-[0.85rem] tracking-[0.45em] text-dourado uppercase">sua história</p>
          </div>
          <p className="font-titulo text-xl leading-snug [text-shadow:0_1px_10px_#000,0_0_30px_#000] sm:text-2xl">
            Você está dentro de um quadro.<br />Role para dar um passo atrás.
          </p>
          <span aria-hidden="true" className="mt-5 h-12 w-px animate-[descer_2.6s_ease-in-out_infinite] bg-dourado" />
        </section>

        <section data-cena="recuo" data-obra="inicio" className="mx-auto mt-[70svh] flex min-h-svh max-w-[1500px] items-end justify-center px-5 pb-[10svh] sm:px-8 lg:justify-end">
          <Surge className="vidro max-w-md px-7 py-6">
            <p className="font-titulo text-xl leading-relaxed text-pretty">
              Esta é A Noite Estrelada. Tem 92 centímetros de largura: cabe entre os seus braços abertos. Daqui a pouco você volta para dentro dela. Antes, conheça quem a pintou: ele está na parede ao lado.
            </p>
          </Surge>
        </section>

        {obras.map((o) => <Obra key={o.id} obra={o} cena3d={cena3d} irParada={irParada} />)}
        <Vida irPara={irPara} />
      </main>
    </>
  )
}
