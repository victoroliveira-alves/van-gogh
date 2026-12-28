import { vida } from '../dados/vida.js'
import { porId } from '../dados/obras.js'
import Ornamento from './Ornamento.jsx'
import Surge from './Surge.jsx'

export default function Vida({ irPara }) {
  return (
    <section id="vida" data-cena="vida" data-obra="vida" aria-labelledby="vida-titulo" className="mt-[80svh] bg-linear-to-b from-transparent via-noite/88 via-[24rem] to-noite">
      <div className="mx-auto grid max-w-6xl gap-x-16 gap-y-14 px-5 pt-[22svh] pb-24 sm:px-8 lg:grid-cols-[1fr_1.1fr]">
        <div className="self-start lg:sticky lg:top-28">
          <h2 id="vida-titulo" tabIndex={-1} className="font-titulo text-[clamp(2.1rem,4.4vw,3.4rem)] leading-[1.1] text-balance">{vida.titulo}</h2>
          <div className="mt-6 space-y-5 text-[1.05rem] leading-[1.85] text-white/88 text-pretty">
            {vida.texto.map((p, i) => <p key={i}>{p}</p>)}
          </div>
        </div>
        <ol className="relative before:absolute before:top-3 before:bottom-3 before:left-[0.28rem] before:w-px before:bg-dourado/35">
          {vida.marcos.map((m) => (
            <Surge as="li" key={m.ano} className="relative pb-10 pl-9 last:pb-0">
              <span aria-hidden="true" className="absolute top-[0.62rem] left-0 text-[0.62rem] leading-none text-dourado">◆</span>
              <p className="flex flex-wrap items-baseline gap-x-4">
                <span className="font-titulo text-3xl text-dourado">{m.ano}</span>
                <span className="text-white/65">{m.lugar}</span>
              </p>
              <p className="mt-1.5 leading-relaxed text-pretty">{m.texto}</p>
              {m.obra && (
                <button type="button" onClick={() => irPara(m.obra)} className="mt-2 cursor-pointer text-sm text-dourado underline decoration-dourado/40 underline-offset-4 hover:decoration-dourado">
                  Ver {porId[m.obra].titulo}
                </button>
              )}
            </Surge>
          ))}
        </ol>
      </div>
      <Ornamento className="mx-auto max-w-6xl px-5 sm:px-8" />
      <footer className="mx-auto max-w-6xl px-5 py-10 text-sm leading-relaxed text-white/60 sm:px-8">
        <p className="max-w-[72ch] text-pretty">
          As pinturas são reproduções em domínio público das obras originais (Wikimedia Commons e Google Arts & Culture). A profundidade e o movimento são uma interpretação, feita a partir das próprias pinceladas; as telas de verdade são planas, e valem a visita.
        </p>
        <p className="mt-3 max-w-[72ch] text-pretty">Trechos das cartas traduzidos dos originais em francês e holandês, em vangoghletters.org. A cadeira de palha no canto da sala é uma homenagem à que Van Gogh pintou em 1888.</p>
      </footer>
    </section>
  )
}
