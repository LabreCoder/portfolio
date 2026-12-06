import { useEffect, useRef } from 'react'

/**
 * Rastro de giz: o cursor risca a ardósia com giz orquídea, que se apaga sozinho em menos de um segundo.
 * Cada grão guarda a hora em que nasceu; a cada quadro o canvas é limpo e redesenhado com a opacidade
 * pela idade do grão. Assim o fade é exato, independe da taxa de quadros e não deixa "fantasmas".
 * Canvas fixo atrás do conteúdo; o laço de animação só roda enquanto há giz na tela.
 * Só em dispositivos com mouse (no celular o toque é para rolar) e desligado para quem pede menos movimento.
 */
const COLORS = ['rgb(180,138,224)', 'rgb(123,63,166)', 'rgb(231,216,255)'] // orchid-soft, orchid, um pouco de lilás

/** Quanto tempo (ms) um grão de giz fica na tela até sumir por completo. */
const LIFE = 650
/** Teto de grãos vivos, para não pesar em movimentos muito rápidos. */
const MAX_GRAINS = 2400

type Grain = { x: number; y: number; s: number; a: number; c: number; born: number }

export function Chalk() {
  const ref = useRef<HTMLCanvasElement>(null)

  useEffect(() => {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return
    if (!window.matchMedia('(hover: hover) and (pointer: fine)').matches) return
    const canvas = ref.current
    const ctx = canvas?.getContext('2d')
    if (!canvas || !ctx) return

    const resize = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 2)
      canvas.width = Math.floor(window.innerWidth * dpr)
      canvas.height = Math.floor(window.innerHeight * dpr)
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
    }
    resize()

    let grains: Grain[] = []
    let last: { x: number; y: number } | null = null
    let raf = 0

    // Um traço de giz: grãos pequenos e irregulares ao longo do segmento.
    const stroke = (x0: number, y0: number, x1: number, y1: number, now: number) => {
      const dist = Math.hypot(x1 - x0, y1 - y0)
      const steps = Math.max(1, Math.floor(dist / 2))
      for (let i = 1; i <= steps; i++) {
        const t = i / steps
        const x = x0 + (x1 - x0) * t
        const y = y0 + (y1 - y0) * t
        for (let g = 0; g < 3; g++) {
          grains.push({
            x: x + (Math.random() - 0.5) * 5,
            y: y + (Math.random() - 0.5) * 5,
            s: 0.8 + Math.random() * 1.8,
            a: 0.3 + Math.random() * 0.5,
            c: g === 2 ? 2 : Math.random() < 0.6 ? 0 : 1,
            born: now,
          })
        }
      }
      if (grains.length > MAX_GRAINS) grains = grains.slice(grains.length - MAX_GRAINS)
    }

    // Redesenha só os grãos vivos, mais transparentes conforme envelhecem; para quando não sobra nenhum.
    const loop = () => {
      const now = performance.now()
      // Grãos estão em ordem de nascimento: basta descartar o início da lista.
      let dead = 0
      while (dead < grains.length && now - grains[dead].born >= LIFE) dead++
      if (dead) grains = grains.slice(dead)

      ctx.clearRect(0, 0, window.innerWidth, window.innerHeight)
      for (const g of grains) {
        const life = 1 - (now - g.born) / LIFE
        ctx.globalAlpha = g.a * life * life // ease-out: some rápido no fim, sem cauda arrastada
        ctx.fillStyle = COLORS[g.c]
        ctx.fillRect(g.x, g.y, g.s, g.s)
      }
      ctx.globalAlpha = 1

      raf = grains.length ? requestAnimationFrame(loop) : 0
    }

    const onPointer = (e: PointerEvent) => {
      if (e.pointerType !== 'mouse') return
      const x = e.clientX
      const y = e.clientY
      if (last && Math.hypot(x - last.x, y - last.y) < 120) stroke(last.x, last.y, x, y, performance.now())
      last = { x, y }
      if (!raf && grains.length) raf = requestAnimationFrame(loop)
    }
    const reset = () => (last = null)

    window.addEventListener('pointermove', onPointer, { passive: true })
    document.addEventListener('mouseleave', reset)
    window.addEventListener('resize', resize)
    return () => {
      cancelAnimationFrame(raf)
      window.removeEventListener('pointermove', onPointer)
      document.removeEventListener('mouseleave', reset)
      window.removeEventListener('resize', resize)
    }
  }, [])

  return <canvas ref={ref} aria-hidden className="no-print pointer-events-none fixed inset-0 -z-[5] h-full w-full" />
}
