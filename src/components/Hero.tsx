import { useEffect, useRef, type CSSProperties } from 'react'
import { LINKS, PROFILE, STATUS } from '../data'
import { ExtLink, IconArrow, LiveDot, delay } from './primitives'
import { openTerminal } from './Terminal'

/**
 * Hora local, atualizada a cada segundo direto no texto do elemento (sem re-renderizar o React),
 * para não refazer o layout da página a cada tique.
 */
function Clock({ timeZone }: { timeZone: string }) {
  const ref = useRef<HTMLSpanElement>(null)
  useEffect(() => {
    const fmt = new Intl.DateTimeFormat('pt-BR', { timeZone, hour: '2-digit', minute: '2-digit', second: '2-digit' })
    const tick = () => {
      if (ref.current) ref.current.textContent = fmt.format(new Date())
    }
    tick()
    const t = window.setInterval(tick, 1000)
    return () => window.clearInterval(t)
  }, [timeZone])
  return <span ref={ref} className="inline-block w-[8ch]" />
}

/** Atraso (em segundos) de um passo da entrada do neofetch; lido pelas classes .neo-* do index.css. */
const at = (t: number) => ({ '--t': `${t}s` }) as CSSProperties

/** As cinco cores da paleta (mais o tom de texto), como a faixa de cores do neofetch. */
const PALETTE = ['bg-night', 'bg-plum', 'bg-grape', 'bg-orchid', 'bg-orchid-soft', 'bg-lilac']

const plain = (s: string) =>
  s
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()

/**
 * Placa do topo: uma janela do terminal (o mesmo visual do terminal que abre com ~) rodando neofetch.
 * A entrada é só CSS e toca uma vez, quando a placa aparece: o comando é digitado e os campos surgem
 * um a um. Depois ficam vivos só o relógio e a bolinha do lab em andamento.
 * Mostra só o que não se repete no resto do topo: cargo, foco, lab atual, o que procuro e a hora local.
 */
function NeofetchCard() {
  const names = PROFILE.name.split(' ')
  const user = plain(names[0])
  const initials = plain(names.map((n) => n[0]).join(''))
  const rows = [
    { k: 'cargo', v: PROFILE.role },
    { k: 'foco', v: STATUS.focus },
    { k: 'lab', v: `${STATUS.ongoing}, em andamento`, live: true },
    { k: 'busca', v: STATUS.seeking },
  ]

  return (
    <div className="relative mx-auto w-full max-w-md lg:max-w-none">
      <div aria-hidden className="breathe absolute -inset-16 -z-10 rounded-full bg-[radial-gradient(closest-side,rgb(123_63_166/0.3),transparent)]" />
      <div className="overflow-hidden rounded-xl border border-grape bg-[#0e0b14]/95 font-mono text-sm shadow-[0_30px_80px_-20px_rgb(123_63_166/0.45)] print:bg-transparent print:shadow-none">
        <div className="flex items-center gap-2 border-b border-grape/60 px-4 py-2.5 text-label text-muted">
          <span className="size-2.5 rounded-full bg-orchid" aria-hidden />
          <span className="size-2.5 rounded-full bg-grape" aria-hidden />
          <span className="size-2.5 rounded-full bg-plum ring-1 ring-grape" aria-hidden />
          <span className="ml-2">~/labre</span>
        </div>

        <div className="px-6 pt-6 pb-7 sm:px-7">
          <p className="text-lilac">
            <span className="text-orchid-soft">visitante@labre:~$</span> <span className="neo-type">neofetch</span>
            <span className="neo-caret" aria-hidden />
          </p>

          <div className="mt-5 flex items-start gap-5">
            <div
              aria-hidden
              style={at(1.35)}
              className="neo-step grid size-[4.5rem] shrink-0 place-items-center rounded-[10px] border border-grape bg-plum font-display text-[2rem] font-bold tracking-[-0.04em] text-lilac max-sm:hidden"
            >
              {initials}
            </div>
            <div className="min-w-0 flex-1">
              <p style={at(1.35)} className="neo-step text-[0.95rem] font-medium text-lilac">
                {user}
                <span className="text-orchid-soft">@</span>labre
              </p>
              <div aria-hidden style={at(1.5)} className="neo-line mt-2 mb-3 h-px w-36 bg-orchid" />
              <dl className="space-y-1.5 leading-relaxed">
                {rows.map((r, i) => (
                  <div key={r.k} style={at(1.65 + i * 0.18)} className="neo-step flex">
                    <dt className="w-16 shrink-0 text-orchid-soft">{r.k}</dt>
                    <dd className="flex min-w-0 items-center gap-2 text-text">
                      {r.live && <LiveDot />}
                      {r.v}
                    </dd>
                  </div>
                ))}
                <div style={at(1.65 + rows.length * 0.18)} className="neo-step flex">
                  <dt className="w-16 shrink-0 text-orchid-soft">local</dt>
                  <dd className="text-text tabular-nums" aria-label={`${STATUS.place}, hora local`}>
                    {STATUS.place} · <Clock timeZone={STATUS.timezone} />
                  </dd>
                </div>
              </dl>
              <div aria-hidden className="mt-4 flex">
                {PALETTE.map((c, i) => (
                  <span key={c} style={at(2.6 + i * 0.05)} className={`neo-pop h-3 w-[22px] ${c}`} />
                ))}
              </div>
            </div>
          </div>

          <button
            type="button"
            onClick={openTerminal}
            style={at(3)}
            className="neo-step no-print group mt-6 flex items-center text-left text-muted hover:text-lilac"
          >
            <span className="text-orchid-soft">$</span>
            <span className="ml-2">
              <span className="max-sm:hidden">
                pressione <kbd className="rounded border border-lilac/25 px-1.5 text-lilac">~</kbd> para
              </span>
              <span className="sm:hidden">toque para</span> abrir o terminal
            </span>
            <span className="cursor ml-1.5 inline-block h-3.5 w-[0.55em] shrink-0 bg-lilac/80" aria-hidden />
          </button>
        </div>
      </div>
    </div>
  )
}

export function Hero() {
  const [first, ...rest] = PROFILE.name.split(' ')
  return (
    <header id="top" className="relative flex min-h-[100svh] flex-col justify-center pt-28 pb-20">
      <p data-reveal className="font-mono text-[0.8125rem] tracking-[0.2em] text-orchid-soft uppercase sm:text-sm">
        {PROFILE.eyebrow}
      </p>
      {/* Nome como protagonista: ocupa a largura da página. */}
      <h1
        data-reveal
        style={delay(1)}
        className="mt-3 -ml-[0.04em] font-display text-[clamp(3.6rem,18.8vw,16.5rem)] leading-[0.82] font-bold tracking-[-0.045em] whitespace-nowrap text-lilac max-sm:whitespace-normal"
      >
        {first}{' '}
        <span className="bg-gradient-to-r from-lilac via-orchid-soft to-orchid bg-clip-text text-transparent">{rest.join(' ')}</span>
      </h1>

      <div className="mt-12 grid w-full items-start gap-14 lg:mt-16 lg:grid-cols-[minmax(0,1.1fr)_minmax(0,0.9fr)] lg:gap-16">
        <div>
          <p data-reveal style={delay(2)} className="max-w-xl font-display text-2xl leading-snug font-medium text-lilac sm:text-[1.75rem]">
            {PROFILE.tagline}
          </p>
          <div data-reveal style={delay(4)} className="mt-9 flex flex-wrap gap-3">
            <a href="#projetos" className="btn btn-primary">
              Ver projetos <IconArrow />
            </a>
            <a href="#contato" className="btn btn-ghost">
              Entrar em contato
            </a>
          </div>
          <p data-reveal style={delay(5)} className="mt-8 flex flex-wrap gap-x-5 gap-y-2">
            <ExtLink href={LINKS.github}>GitHub</ExtLink>
            <ExtLink href={LINKS.linkedin}>LinkedIn</ExtLink>
            <ExtLink href={`mailto:${LINKS.email}`}>E-mail</ExtLink>
          </p>
        </div>

        <div data-reveal style={delay(3)}>
          <NeofetchCard />
        </div>
      </div>

      <a
        href="#sumario"
        aria-label="Rolar para Sobre"
        className="no-print absolute bottom-6 left-1/2 hidden -translate-x-1/2 flex-col items-center gap-2 font-mono text-label text-muted sm:flex"
      >
        rolar
        <span className="block h-10 w-px overflow-hidden bg-grape/50">
          <span className="scroll-line block h-full w-full bg-lilac" />
        </span>
      </a>
    </header>
  )
}
