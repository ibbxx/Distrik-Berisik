'use client'

import { useEffect, useId, useRef, useState } from 'react'
import type { FormEvent, ReactNode } from 'react'
import { ArrowUp, Copy, Github, Globe, Instagram, Linkedin } from 'lucide-react'
import './pushpin-tear-footer.css'

export type Flap = { at: number; span: number; len: number; skew: number; dir: number; jag: number[] }
export type Tear = { ys: number[]; rim: number[]; lag: number[]; flaps: Flap[] }
export type TearLink = { label: string; href: string }

export type PushpinTearFooterProps = {
  brand: string
  logo?: ReactNode
  logoHref?: string
  socials?: TearLink[]
  email?: string
  newsletter?: { label: string; placeholder?: string } | null
  onSubscribe?: (email: string) => void | Promise<void>
  timeZone?: string
  timeLabel?: string
  navigation: ReactNode
  status?: TearLink
  sideLinks?: TearLink[]
  copyright?: string
  credit?: string
  handle?: TearLink
  seed?: number
  onRepin?: (seed: number) => void
  className?: string
  flat?: boolean
}

const RIDGE_N = 84
const START = 1.06
const WIDTH = 1200
const HEIGHT = 104
const clamp01 = (value: number) => Math.max(0, Math.min(1, value))

function rng(seed: number) {
  let a = seed >>> 0
  return () => {
    a = (a + 0x6d2b79f5) >>> 0
    let t = a
    t = Math.imul(t ^ (t >>> 15), t | 1)
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61)
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
}

const XS = (() => {
  const random = rng(911)
  return Array.from({ length: RIDGE_N }, (_, index) => {
    const jitter = index > 0 && index < RIDGE_N - 1 ? (random() - .5) * (.8 / RIDGE_N) : 0
    return -.02 + index / (RIDGE_N - 1) * 1.04 + jitter
  })
})()

function makeTear(seed: number): Tear {
  const random = rng(seed)
  const phases = Array.from({ length: 3 }, () => random() * 2 * Math.PI)
  const ys: number[] = []
  const rim: number[] = []
  const lag: number[] = []
  for (const x of XS) {
    const distance = Math.min(1, Math.abs(x - .5) * 2)
    const floor = distance < .26 ? .39 : distance < .5 ? .43 : .5
    const base = .43 + .3 * distance ** 1.35
    const wander = (.022 * Math.sin(x * 7 + phases[0]) + .016 * Math.sin(x * 13 + phases[1]) +
      .01 * Math.sin(x * 29 + phases[2])) * (.45 + .55 * distance)
    const jag = (random() - .5) * .022 * (random() < .16 ? 2.3 : 1)
    ys.push(Math.min(.8, Math.max(floor, base + wander + jag)))
    rim.push(1.2 + random() * 3.6)
    lag.push(Math.min(.48, distance * .4 + .04 + .03 * Math.sin(x * 23 + phases[1]) + random() * .012))
  }

  const up = random() < .5 ? [2, 4] : [1, 3]
  const slots = [.05, .19, .33, .67, .81, .95]
  const flaps = slots.map((slot, index) => {
    const span = 3 + Math.floor(random() * 5)
    const at = Math.max(0, Math.min(RIDGE_N - 1 - span, Math.round((slot + (random() - .5) * .05) * (RIDGE_N - 1))))
    const dir = up.includes(index) ? -1 : 1
    const outer = index === 0 || index === slots.length - 1
    const len = dir < 0 ? .022 + random() * .022 : outer ? .085 + random() * .04 : .045 + random() * .05
    return { at, span, len, skew: (random() - .5) * 1.1, dir, jag: Array.from({ length: 4 }, () => random() - .5) }
  })
  return { ys, rim, lag, flaps }
}

function easeTear(value: number) {
  const t = clamp01(value)
  return 1 + 1.9 * (t - 1) ** 3 + .9 * (t - 1) ** 2
}

const point = (x: number, y: number) => `${x.toFixed(1)} ${y.toFixed(1)}`

function sheetD(ys: number[], off?: number[]) {
  return 'M-20 -20L1220 -20' + ys.map((y, index) =>
    'L' + point(XS[index] * WIDTH, y * HEIGHT - (off?.[index] ?? 0))
  ).reverse().join('') + 'Z'
}

function flapD(ys: number[], flap: Flap, open: number) {
  if (open < .01) return ''
  const top = Array.from({ length: flap.span + 1 }, (_, k) => {
    const index = flap.at + k
    return [XS[index] * WIDTH, ys[index] * HEIGHT]
  })
  const A = top[0]
  const B = top[flap.span]
  const length = flap.len * HEIGHT * open
  const tip = [(A[0] + B[0]) / 2 + flap.skew * length, (A[1] + B[1]) / 2 + flap.dir * length]
  function side(from: number[], to: number[], j0: number, j1: number) {
    const dx = to[0] - from[0]
    const dy = to[1] - from[1]
    const span = Math.hypot(dx, dy) || 1
    return [j0, j1].map((jag, index) => {
      const fraction = (index + 1) / 3
      return [from[0] + dx * fraction - dy / span * jag * length * .22,
        from[1] + dy * fraction + dx / span * jag * length * .22]
    })
  }
  return 'M' + [...top, ...side(B, tip, flap.jag[0], flap.jag[1]), tip,
    ...side(tip, A, flap.jag[2], flap.jag[3])].map(([x, y]) => point(x, y)).join('L') + 'Z'
}

function Clock({ zone, label }: { zone: string; label: string }) {
  const [time, setTime] = useState('')
  useEffect(() => {
    let formatter: Intl.DateTimeFormat
    try {
      formatter = new Intl.DateTimeFormat('id-ID', { hour: '2-digit', minute: '2-digit', timeZone: zone })
    } catch {
      return
    }
    const update = () => setTime(formatter.format(new Date()))
    update()
    const timer = window.setInterval(update, 10000)
    return () => window.clearInterval(timer)
  }, [zone])
  return time && <span className='tpf-clock'>{label} {time}</span>
}

export function SocialIcon({ href, size = 18 }: { href: string; size?: number }) {
  if (/^https?:\/\/([\w-]+\.)?instagram\.com\//i.test(href)) return <Instagram aria-hidden size={size} />
  if (/^https?:\/\/([\w-]+\.)?linkedin\.com\//i.test(href)) return <Linkedin aria-hidden size={size} />
  if (/^https?:\/\/github\.com\//i.test(href)) return <Github aria-hidden size={size} />
  return <Globe aria-hidden size={size} />
}

/** The supplied paper-rip and pushpin, fitted to the site's responsive footer. */
export default function PushpinTearFooter({
  brand, logo, logoHref = '/', socials = [], email, newsletter, onSubscribe, timeZone = 'Asia/Jakarta',
  timeLabel = 'WIB', navigation, status, sideLinks = [], copyright = '© ' + brand, credit, handle,
  seed = 23, onRepin, className = '', flat = false,
}: PushpinTearFooterProps) {
  const id = useId()
  const root = useRef<HTMLElement>(null)
  const sheet = useRef<SVGPathElement>(null)
  const rim = useRef<SVGPathElement>(null)
  const flaps = useRef<Array<SVGPathElement | null>>([])
  const animation = useRef(0)
  const shape = useRef(makeTear(seed))
  const ridge = useRef(shape.current.ys)
  const activeSeed = useRef(seed)
  const pin = useRef<HTMLButtonElement>(null)
  const toastTimer = useRef(0)
  const [copyMessage, setCopyMessage] = useState('')
  const [subscription, setSubscription] = useState<'idle' | 'pending' | 'sent' | 'error'>('idle')

  useEffect(() => () => {
    cancelAnimationFrame(animation.current)
    window.clearTimeout(toastTimer.current)
  }, [])

  function draw(tear: Tear, ys: number[], progress: number) {
    ridge.current = ys
    sheet.current?.setAttribute('d', sheetD(ys, tear.rim))
    rim.current?.setAttribute('d', sheetD(ys))
    tear.flaps.forEach((flap, index) => {
      const opening = easeTear((progress - tear.lag[flap.at] - .18) / .32)
      flaps.current[index]?.setAttribute('d', flapD(ys, flap, opening))
    })
  }

  function animateTear(tear: Tear, from: number[], opening: boolean) {
    cancelAnimationFrame(animation.current)
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      draw(tear, tear.ys, 1)
      return
    }
    const start = performance.now() + (opening ? 350 : 0)
    function tick(now: number) {
      const progress = clamp01((now - start) / (opening ? 920 : 680))
      const ys = tear.ys.map((y, index) => {
        const lag = tear.lag[index] * (opening ? 1 : .65)
        const ease = easeTear((progress - lag) / .5)
        return from[index] + (y - from[index]) * ease
      })
      draw(tear, ys, progress)
      if (progress < 1) animation.current = requestAnimationFrame(tick)
    }
    draw(tear, from, 0)
    animation.current = requestAnimationFrame(tick)
  }

  useEffect(() => {
    const element = root.current
    if (flat || !element || typeof IntersectionObserver === 'undefined') return
    const observer = new IntersectionObserver(([entry]) => {
      if (entry.intersectionRatio < .12) return
      observer.disconnect()
      if (activeSeed.current !== seed || element.contains(document.activeElement)) return
      if (!window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
        pin.current?.animate([
          { translate: '0 -4rem', rotate: '-20deg', opacity: 0 },
          { translate: '0 0', rotate: '0deg', opacity: 1 },
        ], { duration: 350, easing: 'ease-in' })
      }
      animateTear(shape.current, Array(RIDGE_N).fill(START), true)
    }, { threshold: .12 })
    observer.observe(element)
    return () => observer.disconnect()
  }, [])

  function repin() {
    activeSeed.current += 1
    shape.current = makeTear(activeSeed.current)
    animateTear(shape.current, ridge.current, false)
    if (!window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      pin.current?.getAnimations().forEach(item => item.cancel())
      pin.current?.animate([
        { transform: 'translate(-50%, -100%) rotate(5deg)' },
        { transform: 'translate(-50%, -126%) rotate(-11deg)' },
        { transform: 'translate(-50%, -100%) rotate(5deg)' },
      ], { duration: 530, easing: 'ease-in-out' })
    }
    onRepin?.(activeSeed.current)
  }

  async function copyEmail() {
    if (!email) return
    window.clearTimeout(toastTimer.current)
    try {
      await navigator.clipboard.writeText(email)
      setCopyMessage('Email disalin')
    } catch {
      setCopyMessage('Alamat email: ' + email)
    }
    toastTimer.current = window.setTimeout(() => setCopyMessage(''), 2400)
  }

  async function subscribe(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (!onSubscribe || subscription === 'pending' || subscription === 'sent') return
    const value = String(new FormData(event.currentTarget).get('email') ?? '').trim()
    if (!value) return
    setSubscription('pending')
    try {
      await onSubscribe(value)
      setSubscription('sent')
    } catch {
      setSubscription('error')
    }
  }

  const initial = shape.current
  return (
    <footer ref={root} className={['tpf', flat && 'tpf-flat', className].filter(Boolean).join(' ')}>
      <div className='tpf-sheet-content'>
        <div className='tpf-wrap'>
          <div className='tpf-top'>
            <div className='tpf-links'>
              <button type='button' aria-label='Kembali ke atas' title='Kembali ke atas' onClick={() =>
                window.scrollTo({ top: 0, behavior: window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' })}>
                <ArrowUp aria-hidden size={18} />
              </button>
              {socials.map(link => <a href={link.href} key={link.href} aria-label={link.label}><SocialIcon href={link.href} /></a>)}
            </div>
            <a href={logoHref} className='tpf-logo' aria-label={brand + ', Beranda'}>{logo ?? brand}</a>
            <div className='tpf-contact'>
              {email && <>
                <a href={'mailto:' + email}>{email}</a>
                <button type='button' aria-label='Salin alamat email' title='Salin alamat email' onClick={() => void copyEmail()}>
                  <Copy aria-hidden size={17} />
                </button>
              </>}
              {timeZone && <Clock zone={timeZone} label={timeLabel} />}
              {copyMessage && <span className='tpf-toast' role='status'>{copyMessage}</span>}
            </div>
          </div>
          {navigation}
          {status && <a className='tpf-status' href={status.href}>{status.label}</a>}
          {newsletter && onSubscribe && (
            <form className='tpf-news' onSubmit={subscribe}>
              <label htmlFor={id + '-email'}>{newsletter.label}</label>
              <div>
                <input id={id + '-email'} name='email' type='email' autoComplete='email' required placeholder={newsletter.placeholder}
                  disabled={subscription === 'pending' || subscription === 'sent'} />
                <button type='submit' disabled={subscription === 'pending' || subscription === 'sent'}>
                  {subscription === 'pending' ? 'Mendaftar…' : 'Daftar'}
                </button>
              </div>
              {subscription === 'sent' && <p role='status'>Pendaftaran berhasil.</p>}
              {subscription === 'error' && <p role='alert'>Pendaftaran belum berhasil. Silakan coba lagi.</p>}
            </form>
          )}
        </div>
      </div>

      {!flat && <div className='tpf-edge'>
        <svg viewBox={'0 0 ' + WIDTH + ' ' + HEIGHT} preserveAspectRatio='none' aria-hidden='true'>
          <defs>
            <linearGradient id={id + '-fold'} x1='0' y1='0' x2='.2' y2='1'>
              <stop offset='0' className='tpf-fold-dark' />
              <stop offset='1' className='tpf-fold-light' />
            </linearGradient>
          </defs>
          <path className='tpf-rim' ref={rim} d={sheetD(initial.ys)} />
          <path className='tpf-tear' ref={sheet} d={sheetD(initial.ys, initial.rim)} />
          {initial.flaps.map((flap, index) => <path key={index} ref={node => { flaps.current[index] = node }}
            fill={'url(#' + id + '-fold)'} d={flapD(initial.ys, flap, 1)} />)}
        </svg>
        <button ref={pin} className='tpf-pin' type='button' aria-label='Tarik pin untuk menyobek ulang' title='Tarik pin untuk menyobek ulang' onClick={repin}>
          <svg viewBox='0 0 100 200' aria-hidden='true'>
            <defs>
              <linearGradient id={id + '-pin'}>
                <stop offset='0' className='tpf-pin-shadow' />
                <stop offset='.43' className='tpf-pin-glint' />
                <stop offset='.65' className='tpf-pin-body' />
                <stop offset='1' className='tpf-pin-shadow' />
              </linearGradient>
            </defs>
            <path className='tpf-needle' d='M48.3 112h3.4l-.7 76-1 4-1-4z' />
            <g fill={'url(#' + id + '-pin)'}>
              <path d='M28 103v6.5a22 7 0 0 0 44 0V103zM41.5 38c1.6 16 4.6 26 3 36-1.8 10-13 19-14.6 29h40.2c-1.6-10-12.8-19-14.6-29-1.6-10 1.4-20 3-36zM16 22v14a34 13 0 0 0 68 0V22z' />
              <ellipse cx='50' cy='22' rx='34' ry='13' />
            </g>
            <ellipse cx='37' cy='17.5' rx='12' ry='4' className='tpf-highlight' />
          </svg>
        </button>
      </div>}

      <div className='tpf-paper-footer tpf-wrap'>
        {!flat && <a href={logoHref} className='tpf-word'>{brand}</a>}
        {sideLinks.length > 0 && <nav aria-label='Informasi situs'>{sideLinks.map(link =>
          <a href={link.href} key={link.href}>{link.label}</a>)}</nav>}
        <div className='tpf-colophon'>
          <small>{copyright}</small>
          {credit && <small>{credit}</small>}
          {handle && <a href={handle.href}>{handle.label}</a>}
        </div>
      </div>
    </footer>
  )
}
