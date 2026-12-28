import { obras } from '../dados/obras.js'

const itens = [...obras.map((o) => ({ id: o.id, nome: o.curto })), { id: 'vida', nome: 'Sua vida' }]

export default function Topo({ ativa, irPara }) {
  const i = itens.findIndex((o) => o.id === ativa)
  const proximo = itens[i + 1] ?? { id: 'inicio', nome: 'Voltar ao início' }

  return (
    <header className={`fixed inset-x-0 top-0 z-20 flex items-center justify-between gap-6 px-5 py-5 before:pointer-events-none before:absolute before:inset-x-0 before:top-0 before:-z-10 before:h-28 before:bg-linear-to-b before:from-noite before:from-45% before:to-transparent before:transition-opacity before:duration-500 sm:px-6 ${ativa === 'vida' ? '' : 'before:opacity-0'}`}>
      <nav aria-label="Obras" className="max-lg:hidden">
        <ul className={`flex gap-6 rounded-full border border-white/12 bg-noite/60 px-5 backdrop-blur-sm transition-opacity duration-700 ${ativa === 'inicio' ? 'opacity-0 focus-within:opacity-100' : ''}`}>
          {itens.map((o) => (
            <li key={o.id}>
              <button type="button" onClick={() => irPara(o.id)} aria-current={o.id === ativa ? 'true' : undefined}
                className="cursor-pointer py-2.5 text-[0.8rem] tracking-wide text-white/75 transition-colors hover:text-white aria-current:text-dourado">
                {o.nome}
              </button>
            </li>
          ))}
        </ul>
      </nav>
      <button type="button" onClick={() => irPara(proximo.id)}
        className="group ml-auto flex cursor-pointer items-center gap-3 rounded-full border border-dourado/55 bg-noite/60 px-5 py-2.5 text-dourado backdrop-blur-sm transition duration-250 hover:-translate-y-0.5 hover:bg-dourado/18 hover:shadow-[0_10px_24px_rgb(0_0_0/0.5)]">
        <span className="text-xs font-semibold tracking-[0.22em] uppercase">próximo</span>
        <span className="text-[0.8rem] text-white/75 max-sm:hidden">{proximo.nome}</span>
      </button>
    </header>
  )
}
