import { arquivo } from '../dados/obras.js'
import { noAlto } from '../dados/enquadra.js'
import Surge from './Surge.jsx'

const lados = { direita: 'lg:justify-end', esquerda: 'lg:justify-start', baixo: 'lg:justify-center lg:items-end' }

export default function Obra({ obra, cena3d, irParada }) {
  const { id, titulo, chamada, local, alt, texto, citacao, ficha, paradas } = obra
  const temTitulo = chamada !== titulo

  return (
    <article id={id} aria-labelledby={`${id}-titulo`}>
      {/* Na parede: a obra emoldurada de um lado, a história do outro */}
      <section data-cena={`parede:${id}`} data-obra={id}
        className="mx-auto mt-[90svh] grid min-h-svh w-full max-w-[1500px] content-center items-center gap-6 px-5 py-20 sm:px-8 lg:grid-cols-[1.08fr_1fr] lg:gap-14">
        <figure data-vaga className="h-[46svh] lg:h-[74svh]">
          <div className={`flex h-full flex-col items-center justify-center gap-4 ${cena3d ? 'opacity-0' : ''}`}>
            <img src={arquivo(id, 'media')} alt={alt} loading="lazy" className="max-h-[calc(100%-2.5rem)] max-w-full rounded-[14px] border-10 border-creme shadow-[0_20px_45px_rgb(0_0_0/0.6)]" />
          </div>
        </figure>

        <Surge className="vidro px-6 py-7 sm:px-9 sm:py-9">
          <p className="versalete text-dourado">{temTitulo ? `${titulo} · ${local}` : local}</p>
          <h2 id={`${id}-titulo`} tabIndex={-1} className="mt-3 font-titulo text-[clamp(1.9rem,3.2vw,2.9rem)] leading-[1.12] text-balance">{chamada}</h2>
          <div className="mt-5 space-y-4 text-[1.03rem] leading-[1.8] text-pretty">
            {texto.map((p, i) => (
              <p key={i} className={i === 0 ? 'first-letter:float-left first-letter:pt-[0.06em] first-letter:pr-[0.14em] first-letter:font-titulo first-letter:text-[3.4em] first-letter:leading-[0.8] first-letter:font-bold first-letter:text-dourado' : ''}>{p}</p>
            ))}
          </div>
          {citacao && <Citacao>{citacao}</Citacao>}
          <dl className="mt-7 grid grid-cols-[auto_1fr] gap-x-5 gap-y-1 border-t border-white/14 pt-5 text-sm text-white/70">
            <dt className="text-white/50">Técnica</dt><dd>{ficha.tecnica}</dd>
            <dt className="text-white/50">Medidas</dt><dd>{ficha.medidas}</dd>
            <dt className="text-white/50">Onde está</dt><dd>{ficha.acervo}</dd>
          </dl>
          <button type="button" onClick={() => irParada(id)}
            className="mt-7 cursor-pointer rounded-full border border-dourado/55 px-6 py-3 text-xs font-semibold tracking-[0.18em] text-dourado uppercase transition hover:bg-dourado/18">
            Entrar no quadro
          </button>
        </Surge>
      </section>

      {/* Dentro da pintura: cada parada olha para um detalhe */}
      {paradas.map((p, n) => (
        <section key={n} data-cena={`parada:${id}:${n}`} data-obra={id}
          className={`mx-auto flex min-h-[125svh] w-full max-w-[1500px] justify-center px-5 sm:px-8 lg:items-center lg:py-0 ${noAlto(p.foco) ? 'items-start pt-[25svh]' : 'items-end pb-[9svh]'} ${lados[p.lado]} ${p.lado === 'baixo' ? 'lg:pb-[20svh]' : ''}`}>
          <Surge className={`vidro w-full px-6 py-6 sm:px-8 sm:py-7 ${p.lado === 'baixo' ? 'max-w-2xl' : 'max-w-md'}`}>
            {!cena3d && <Detalhe obra={obra} parada={p} />}
            <h3 className="font-titulo text-[1.65rem] leading-tight">{p.titulo}</h3>
            <p className="mt-3 text-[1.02rem] leading-[1.75] text-pretty">{p.texto}</p>
            {p.citacao && <Citacao>{p.citacao}</Citacao>}
          </Surge>
        </section>
      ))}
    </article>
  )
}

// Sem a cena 3D, cada parada mostra o seu pedaço da pintura
function Detalhe({ obra, parada: { titulo, foco, zoom } }) {
  const [L, A] = obra.cena.tamanho, l = 0.5 * zoom, a = (l * L * 0.7) / A
  const em = (f, tam) => `${Math.min(100, Math.max(0, ((f - tam / 2) / (1 - tam)) * 100))}%`
  return (
    <div role="img" aria-label={`Detalhe de ${obra.titulo}: ${titulo}`} className="mb-5 aspect-[10/7] rounded-[10px] border-6 border-creme bg-no-repeat"
      style={{ backgroundImage: `url("${arquivo(obra.id, 'cor')}")`, backgroundSize: `${100 / l}% auto`, backgroundPosition: `${em(foco[0], l)} ${em(foco[1], a)}` }} />
  )
}

function Citacao({ children }) {
  return (
    <blockquote className="mt-5 border-l-3 border-dourado bg-linear-to-r from-dourado/16 to-transparent to-60% py-3 pl-5 font-titulo text-[1.14rem] leading-relaxed text-pretty">
      “{children}”
    </blockquote>
  )
}
