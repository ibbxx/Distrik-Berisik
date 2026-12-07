// Scroll ranges and per-plate travel adapted from the 8B museum template (MIT).
import { useEffect, type RefObject } from 'react'

export function useMuseumMotion(root: RefObject<HTMLDivElement | null>, menuOpen: boolean) {
  useEffect(() => {
    const museum = root.current
    if (!museum) return
    const motion = matchMedia('(prefers-reduced-motion: no-preference)')
    const supported = CSS.supports('animation-timeline: view()')
    const finePointer = matchMedia('(pointer: fine)')
    const gallery = museum.querySelector<HTMLElement>('#halls')!
    const stage = gallery.querySelector<HTMLElement>('.hl-stage')!
    const track = gallery.querySelector<HTMLElement>('.hl-track')!
    const halls = [...gallery.querySelectorAll<HTMLElement>('.hl-hall')]
    let wheelFrame = 0
    let target = 0
    let current = 0
    let lastTime = 0

    function layout() {
      const live = motion.matches && supported && !gallery.matches(':has(:focus-visible)')
      museum!.toggleAttribute('data-8b-live', live)
      if (!live) return

      const view = stage.clientWidth
      const origin = track.getBoundingClientRect()
      let reach = origin.width
      for (const hall of halls) {
        const box = hall.getBoundingClientRect()
        const left = box.left - origin.left
        const plate = hall.querySelector<HTMLElement>('.hl-plate')!
        const end = left + box.width / 2 - view * .8
        const from = left - view * 1.05
        const strokeFrom = left - view * .8
        const start = Math.max(0, from)
        const strokeStart = Math.max(0, strokeFrom)
        hall.style.setProperty('--halls-from', start + 'px')
        hall.style.setProperty('--halls-to', Math.max(end, start + 1, strokeStart + 1) + 'px')
        hall.style.setProperty('--halls-share', String(end <= 0 ? 0 : (end - start) / (end - from)))
        hall.style.setProperty('--halls-stroke-from', strokeStart + 'px')
        hall.style.setProperty('--halls-stroke-share', String(end <= 0 ? 0 : (end - strokeStart) / (end - strokeFrom)))
        reach = Math.max(reach, left + plate.offsetLeft + plate.offsetWidth * 1.24)
      }
      gallery.style.setProperty('--halls-distance', Math.max(1, Math.round(reach - view)) + 'px')
    }

    function wheelStep(now: number) {
      current += (target - current) * (1 - Math.exp(-5.3 * Math.min(.05, (now - lastTime) / 1000)))
      lastTime = now
      if (Math.abs(target - current) < .5) current = target
      window.scrollTo({ top: current, behavior: 'instant' })
      wheelFrame = current === target ? 0 : requestAnimationFrame(wheelStep)
    }

    function onWheel(event: WheelEvent) {
      if (!museum!.hasAttribute('data-8b-live') || !finePointer.matches || menuOpen
        || event.defaultPrevented || event.ctrlKey || event.shiftKey || Math.abs(event.deltaX) > Math.abs(event.deltaY)) return
      for (let node = event.target instanceof Element ? event.target : null; node && node !== document.body; node = node.parentElement) {
        if (node.scrollHeight > node.clientHeight && /auto|scroll/.test(getComputedStyle(node).overflowY)) return
      }
      event.preventDefault()
      if (!wheelFrame) target = current = scrollY
      const unit = event.deltaMode === 1 ? 40 : event.deltaMode === 2 ? innerHeight : 1
      target = Math.max(0, Math.min(document.documentElement.scrollHeight - innerHeight, target + event.deltaY * unit * .95))
      if (!wheelFrame) {
        lastTime = performance.now()
        wheelFrame = requestAnimationFrame(wheelStep)
      }
    }

    const strokes = new IntersectionObserver(entries => {
      for (const entry of entries) if (entry.isIntersecting) {
        entry.target.classList.add('is-in')
        strokes.unobserve(entry.target)
      }
    }, { rootMargin: '0px 0px -12% 0px' })
    museum.querySelectorAll('[data-8b-motion~="stroke"]').forEach(element => strokes.observe(element))
    const opening = museum.querySelector('#opening')
    const visibility = new IntersectionObserver(([entry]) => entry.target.toggleAttribute('data-paused', !entry.isIntersecting))
    if (opening) visibility.observe(opening)
    const resize = new ResizeObserver(layout)
    resize.observe(stage)
    const focusLayout = () => {
      cancelAnimationFrame(wheelFrame)
      wheelFrame = 0
      queueMicrotask(() => { if (museum.isConnected) layout() })
    }
    layout()
    motion.addEventListener('change', focusLayout)
    gallery.addEventListener('focusin', focusLayout)
    gallery.addEventListener('focusout', focusLayout)
    window.addEventListener('wheel', onWheel, { passive: false })
    window.addEventListener('hashchange', focusLayout)
    return () => {
      cancelAnimationFrame(wheelFrame)
      resize.disconnect()
      strokes.disconnect()
      visibility.disconnect()
      motion.removeEventListener('change', focusLayout)
      gallery.removeEventListener('focusin', focusLayout)
      gallery.removeEventListener('focusout', focusLayout)
      window.removeEventListener('wheel', onWheel)
      window.removeEventListener('hashchange', focusLayout)
    }
  }, [root, menuOpen])
}
