import React, { useCallback, useEffect, useLayoutEffect, useRef, useState } from 'react'
import { createPortal } from 'react-dom'
import s from './Tour.module.scss'

const PAD = 8 // yoritilgan element atrofidagi bo'sh joy
const GAP = 14 // tooltip bilan element orasidagi masofa
const TIP_W = 340

const findTarget = (selector) => {
  if (!selector) return null
  const el = document.querySelector(selector)
  if (!el) return null
  const r = el.getBoundingClientRect()
  return r.width > 0 && r.height > 0 ? el : null
}

const Tour = ({ steps = [], open, onClose }) => {
  const [index, setIndex] = useState(0)
  const [activeSteps, setActiveSteps] = useState([])
  const [rect, setRect] = useState(null)
  const [tipPos, setTipPos] = useState({ top: 0, left: 0 })
  const tipRef = useRef(null)

  // Ochilganda: sahifada mavjud qadamlarni tanlab olamiz
  useEffect(() => {
    if (!open) return
    const available = steps.filter((st) => !st.element || findTarget(st.element))
    if (available.length === 0) {
      onClose('empty')
      return
    }
    setActiveSteps(available)
    setIndex(0)
  }, [open])

  const step = activeSteps[index]

  const measure = useCallback(() => {
    if (!step) return
    const el = findTarget(step.element)
    const vw = window.innerWidth
    const vh = window.innerHeight
    const tipH = tipRef.current?.offsetHeight || 180
    const tipW = Math.min(TIP_W, vw - 24)

    if (!el) {
      setRect(null)
      setTipPos({ top: Math.max(12, (vh - tipH) / 2), left: Math.max(12, (vw - tipW) / 2) })
      return
    }

    const r = el.getBoundingClientRect()
    setRect({ top: r.top - PAD, left: r.left - PAD, width: r.width + PAD * 2, height: r.height + PAD * 2 })

    const spaceBelow = vh - r.bottom
    const spaceAbove = r.top
    let top
    if (spaceBelow >= tipH + GAP + PAD) top = r.bottom + PAD + GAP
    else if (spaceAbove >= tipH + GAP + PAD) top = r.top - PAD - GAP - tipH
    else top = Math.max(12, vh - tipH - 12) // ikkala tomonda joy yo'q — pastga yopishtiramiz

    let left = r.left + r.width / 2 - tipW / 2
    left = Math.min(Math.max(12, left), vw - tipW - 12)

    setTipPos({ top, left })
  }, [step])

  // Qadam o'zgarganda elementni ko'rinadigan joyga olib kelamiz
  useLayoutEffect(() => {
    if (!open || !step) return
    const el = findTarget(step.element)
    if (el) el.scrollIntoView({ block: 'center', behavior: 'auto' })
    measure()
    // tooltip o'lchami render bo'lgach aniqlashadi — yana bir marta hisoblaymiz
    const raf = requestAnimationFrame(measure)
    return () => cancelAnimationFrame(raf)
  }, [open, step, measure])

  // Oyna o'zgarganda/scroll qilganda qayta hisoblash
  useEffect(() => {
    if (!open) return
    window.addEventListener('resize', measure)
    window.addEventListener('scroll', measure, true)
    return () => {
      window.removeEventListener('resize', measure)
      window.removeEventListener('scroll', measure, true)
    }
  }, [open, measure])

  const isLast = index === activeSteps.length - 1
  const next = () => (isLast ? onClose() : setIndex((i) => i + 1))
  const prev = () => setIndex((i) => Math.max(0, i - 1))

  // Klaviatura: Esc, ←, →
  useEffect(() => {
    if (!open) return
    const onKey = (e) => {
      if (e.key === 'Escape') onClose()
      if (e.key === 'ArrowRight' || e.key === 'Enter') next()
      if (e.key === 'ArrowLeft') prev()
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  })

  if (!open || !step) return null

  return createPortal(
    <div className={s.Root} role="dialog" aria-modal="true" aria-label="Qo'llanma">
      {rect ? (
        <div
          className={s.Spotlight}
          style={{ top: rect.top, left: rect.left, width: rect.width, height: rect.height }}
        />
      ) : (
        <div className={s.Backdrop} />
      )}

      <div
        ref={tipRef}
        className={s.Tip}
        style={{ top: tipPos.top, left: tipPos.left, width: Math.min(TIP_W, window.innerWidth - 24) }}
      >
        <button type="button" className={s.Close} onClick={onClose} aria-label="Yopish">
          <i className="bi bi-x-lg"></i>
        </button>

        <h3>{step.title}</h3>
        <p>{step.description}</p>

        <div className={s.Footer}>
          <span className={s.Counter}>
            {index + 1} / {activeSteps.length}
          </span>

          <div className={s.Actions}>
            {!isLast && (
              <button type="button" className={s.Skip} onClick={onClose}>
                O'tkazib yuborish
              </button>
            )}
            {index > 0 && (
              <button type="button" className={s.Back} onClick={prev}>
                Orqaga
              </button>
            )}
            <button type="button" className={s.Next} onClick={next}>
              {isLast ? 'Tushunarli' : 'Keyingi'}
            </button>
          </div>
        </div>
      </div>
    </div>,
    document.body
  )
}

export default Tour