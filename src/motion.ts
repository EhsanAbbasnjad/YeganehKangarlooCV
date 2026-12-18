import { useLayoutEffect } from 'react'
import type { RefObject } from 'react'
import { gsap } from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import type { Language } from './content'

gsap.registerPlugin(ScrollTrigger)

function drawThread(root: HTMLElement, entrance: gsap.core.Timeline) {
  const line = root.querySelector<HTMLElement>('.thread [data-rule]')!
  const thread = root.querySelector<SVGPathElement>('[data-thread]')!
  const needle = root.querySelector<SVGPathElement>('[data-needle]')!
  const svg = thread.ownerSVGElement!

  // Measure both parts in SVG units so the stroke keeps its speed at the join.
  const scale = svg.getBoundingClientRect().width / svg.viewBox.baseVal.width
  const lineLength = scale ? line.getBoundingClientRect().width / scale : 0
  const curveLength = thread.getTotalLength()
  const eye = thread.getPointAtLength(curveLength)
  const pickupLength = 54
  const fade = gsap.parseEase('sine.inOut')
  const stroke = { distance: 0 }

  function draw() {
    const distance = Math.max(0, stroke.distance - lineLength)
    if (lineLength) line.style.transform = `scaleX(${Math.min(stroke.distance / lineLength, 1)})`
    thread.style.strokeDashoffset = String(1 - distance / curveLength)

    // Let the needle pick up the last arc with its eye on the end of the thread.
    const pickup = 1 - (curveLength - distance) / pickupLength
    if (pickup <= 0) return
    const point = thread.getPointAtLength(distance)
    const tilt = 16 * (1 - pickup)
    needle.style.opacity = String(fade(pickup))
    needle.setAttribute('transform', `translate(${point.x - eye.x} ${point.y - eye.y}) rotate(${tilt} ${eye.x} ${eye.y})`)
  }

  function reset() {
    line.style.removeProperty('transform')
    thread.style.removeProperty('stroke-dasharray')
    thread.style.removeProperty('stroke-dashoffset')
    needle.style.removeProperty('opacity')
    needle.removeAttribute('transform')
  }

  needle.style.opacity = '0'
  thread.style.strokeDasharray = '1 1'
  draw()
  entrance.to(stroke, {
    distance: lineLength + curveLength,
    duration: 1.55,
    ease: 'sine.inOut',
    onUpdate: draw,
    onComplete: reset,
  }, .18)

  return reset
}

export function useResumeMotion(sheet: RefObject<HTMLDivElement | null>, language: Language) {
  useLayoutEffect(() => {
    const root = sheet.current
    if (!root) return

    const media = gsap.matchMedia(root)
    media.add('(prefers-reduced-motion: no-preference)', () => {
      let active = true
      const entrance = gsap.timeline({ defaults: { ease: 'power3.out' } })
      const resetThread = drawThread(root, entrance)

      entrance
        .from('.toolbar [data-reveal]', { y: 9, opacity: 0, duration: .42, stagger: .045, clearProps: 'opacity,transform' }, 0)
        .from('.masthead [data-rule]', { scaleX: 0, duration: .58, clearProps: 'transform' }, .04)
        .from('[data-portrait]', { clipPath: 'inset(100% 0% 0% 0%)', y: 13, duration: .84, clearProps: 'clipPath,transform' }, .1)
        .from('.hero [data-role]', { y: 13, opacity: 0, duration: .55, clearProps: 'opacity,transform' }, .22)
        .from('[data-name]', { yPercent: 135, duration: .7, clearProps: 'transform' }, .25)
        .from('.contact [data-reveal]', { y: 10, opacity: 0, duration: .48, stagger: .055, clearProps: 'opacity,transform' }, .59)

      for (const section of root.querySelectorAll('.resume-section')) {
        gsap.timeline({
          defaults: { ease: 'power3.out' },
          scrollTrigger: { trigger: section, start: 'top 94%', once: true },
        })
          .from(section.querySelectorAll('[data-rule]'), { scaleX: 0, duration: .52, clearProps: 'transform' }, 0)
          .from(section.querySelectorAll('[data-reveal]'), {
            opacity: 0, y: 17, duration: .53, stagger: { amount: .21 }, clearProps: 'opacity,transform',
          }, .06)
      }

      void document.fonts.ready.then(() => {
        if (active) ScrollTrigger.refresh()
      })

      return () => {
        active = false
        resetThread()
      }
    })

    return () => media.revert()
  }, [sheet, language])
}
