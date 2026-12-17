/* The active page stays in place, including its link and caption, until the sheet lands. */
(() => {
  'use strict'
  const book = document.querySelector('#book')
  const pages = Array.from(book.querySelectorAll('.leaf'))
  const controls = book.closest('.narrative')
  const passage = document.getElementById('tab-post-book-hint')
  const position = controls.querySelector('.position')
  const reduced = matchMedia('(prefers-reduced-motion: reduce)')
  const wrap = n => (n % pages.length + pages.length) % pages.length
  const clamp = t => Math.min(1, Math.max(0, t))
  const number = n => String(n).padStart(2, '0')
  const cn = document.documentElement.lang === 'zh-CN'
  const pi = Math.PI
  let active = 0, turn, drag, frame, queue = 0, lastDrag = 0
  let warm = false

  function show(index) {
    const selected = pages[index]
    const focused = book.contains(document.activeElement)
    active = index
    for (const link of pages) link.hidden = link !== selected
    passage.textContent = selected.dataset.story
    position.textContent = number(index + 1) + ' / ' + number(pages.length)
    if (focused) selected.focus({preventScroll:true})
    if (warm) preload()
  }

  function preload() {
    warm = true
    for (const offset of [-1, 0, 1]) pages[wrap(active + offset)].querySelector('img').loading = 'eager'
  }
  passage.setAttribute('aria-live', 'polite')
  show(0)
  if ('IntersectionObserver' in window) {
    const near = new IntersectionObserver(entries => {
      if (!entries.some(value => value.isIntersecting)) return
      near.disconnect()
      preload()
    }, {rootMargin:'600px'})
    near.observe(book)
  } else preload()

  // Print the same page as in the DOM. English editions use the artwork without
  // the embedded Chinese caption and typeset the translated title in its place.
  function paint(link, w, h, scale) {
    const photo = link.querySelector('img')
    const paper = document.createElement('canvas')
    paper.width = Math.round(w * scale)
    paper.height = Math.round(h * scale)
    const c = paper.getContext('2d')
    c.scale(paper.width / w, paper.height / h)
    c.fillStyle = '#fdf6e4'
    c.fillRect(0, 0, w, h)
    c.drawImage(photo, 0, 0, w, h)
    if (!cn) {
      const top = w / 1.54
      c.fillRect(0, top, w, h - top)
      c.fillStyle = '#1a344b'
      c.font = 'italic 600 ' + w * .055 + 'px Georgia, serif'
      c.fillText(link.querySelector('b').textContent, w * .06, (top + h) / 2 + w * .019, w * .88)
    }
    return paper
  }

  function sheet(front, below) {
    const w = book.clientWidth, h = book.clientHeight
    const scale = Math.min(2, devicePixelRatio || 1, 1500 / w)
    const lower = paint(below, w, h, scale)
    const upper = paint(front, w, h, scale)
    const back = document.createElement('canvas')
    back.width = upper.width
    back.height = upper.height
    const paper = back.getContext('2d')
    paper.fillStyle = '#fff6df'
    paper.fillRect(0, 0, back.width, back.height)
    paper.globalAlpha = .14
    paper.drawImage(upper, 0, 0)
    paper.globalAlpha = .35
    paper.strokeStyle = '#ab754b'
    paper.lineWidth = scale
    paper.strokeRect(6 * scale, 6 * scale, back.width - 12 * scale, back.height - 12 * scale)
    const canvas = document.createElement('canvas')
    canvas.className = 'turning'
    canvas.setAttribute('aria-hidden', 'true')
    canvas.width = upper.width
    canvas.height = upper.height
    const c = canvas.getContext('2d')
    c.scale(canvas.width / w, canvas.height / h)
    const band = (x, width, stops) => {
      if (width < .15) return
      const g = c.createLinearGradient(x, 0, x + width, 0)
      for (const [p, color] of stops) g.addColorStop(p, color)
      c.fillStyle = g
      c.fillRect(x, -w, width, w + h)
    }
    // Unroll a cylinder running along the crease. Draw the flat paper, then
    // the curved face, then its printed-through underside. All three share
    // the same arc length. A previous page uses the identical path in reverse.
    function render(p, slope) {
      c.drawImage(lower, 0, 0, w, h)
      if (p >= 1) return
      if (p <= 0) return c.drawImage(upper, 0, 0, w, h)
      const angle = slope * (1 - p)
      const nx = Math.cos(angle), ny = Math.sin(angle)
      const size = w * nx + h * ny
      const radius = Math.min(.098 * w, .15 * h) * Math.sin(pi * p)
      const start = size * (1 - p) - pi * radius * .5
      const edge = start + radius
      c.save()
      c.transform(nx, ny, -ny, nx, 0, 0)
      const project = (texture, u0, u1, x0, x1) => {
        if (u1 <= u0 || Math.abs(x1 - x0) < .001) return
        const scaleX = (x1 - x0) / (u1 - u0)
        c.save()
        c.beginPath()
        c.rect(Math.min(x0, x1) - .45, -w, Math.abs(x1 - x0) + .9, h + w)
        c.clip()
        c.transform(scaleX * nx, -ny, scaleX * ny, nx, x0 - scaleX * u0, 0)
        c.drawImage(texture, 0, 0, w, h)
        c.restore()
      }
      band(edge - radius, radius * 2.5, [[0,'#321a0d00'],[.4,'#321a0d8c'],[.59,'#321a0d3b'],[1,'#321a0d00']])
      project(upper, 0, start, 0, start)
      const slices = 26
      for (let i = 0; i < slices; i++) {
        const from = i * pi / slices, to = (i + 1) * pi / slices
        project(i < slices / 2 ? upper : back, start + radius * from, start + radius * to,
          start + radius * Math.sin(from), start + radius * Math.sin(to))
      }
      const flat = start + pi * radius
      if (flat < size) {
        c.shadowColor = '#45291f70'
        c.shadowOffsetX = -.17 * radius * scale
        c.shadowOffsetY = .1 * radius * scale
        c.shadowBlur = radius * .42 * scale
        c.save()
        c.beginPath()
        c.rect(-size, -w, start + size + .5, w + h)
        c.clip()
        c.transform(-nx, -ny, -ny, nx, start + flat, 0)
        c.drawImage(back, 0, 0, w, h)
        c.restore()
        c.shadowColor = 'transparent'
      }
      band(start - 1.45 * radius, radius * 2.45, [[0,'#7c4d1e00'],[.37,'#a7692f24'],[.64,'#f2c69123'],[.82,'#fffef6b3'],[.98,'#88562662'],[1,'#4d2a1580']])
      c.restore()
    }
    return { canvas, render }
  }

  function start(dir) {
    const to = wrap(active + dir)
    const top = pages[dir > 0 ? active : to], bottom = pages[dir > 0 ? to : active]
    const motion = turn = {to, dir, progress:0, tilt:.24}
    const draw = () => {
      if (turn !== motion || !book.clientWidth || reduced.matches) return
      motion.fold = sheet(top, bottom)
      book.dataset.turning = dir > 0 ? 'next' : 'previous'
      render()
      book.append(motion.fold.canvas)
    }
    if (!reduced.matches) {
      const imgs = [top, bottom].map(el => el.querySelector('img'))
      if (imgs.every(img => img.naturalWidth)) draw()
      else {
        preload()
        Promise.all(imgs.map(img => img.decode())).then(draw, () => {})
      }
    }
    return motion
  }
  function render() {
    turn.fold?.render(turn.dir > 0 ? turn.progress : 1 - turn.progress, turn.tilt)
  }
  function end(accept) {
    if (!turn) return
    cancelAnimationFrame(frame)
    if (accept) show(turn.to)
    turn.fold?.canvas.remove()
    delete book.dataset.turning
    turn = null
    if (queue) {
      const dir = Math.sign(queue)
      queue -= dir
      next(dir)
    }
  }
  function settle(accept) {
    if (reduced.matches) return end(accept)
    const at = performance.now()
    const from = turn.progress
    const delta = (accept ? 1 : 0) - from
    const duration = Math.max(150, 735 * Math.abs(delta))
    const tick = now => {
      const p = clamp((now - at) / duration)
      turn.progress = from + delta * (.5 - .5 * Math.cos(pi * p))
      render()
      if (p < 1) frame = requestAnimationFrame(tick)
      else end(accept)
    }
    frame = requestAnimationFrame(tick)
  }
  function next(dir) {
    if (drag) return
    if (turn) {
      queue = (queue + dir) % pages.length
      return
    }
    start(dir)
    settle(true)
  }
  function reset() {
    drag = null
    queue = 0
    end(false)
  }
  book.addEventListener('readpage', e => {
    reset()
    show(pages.indexOf(e.target))
  })
  for (const button of controls.querySelectorAll('[data-page]')) {
    button.addEventListener('click', () => next(Number(button.dataset.page)))
  }
  controls.addEventListener('keydown', event => {
    if (event.metaKey || event.altKey || event.ctrlKey) return
    if (event.key === 'Escape') return reset()
    if (!['ArrowRight', 'ArrowLeft'].includes(event.key)) return
    event.preventDefault()
    next(event.key === 'ArrowRight' ? 1 : -1)
  })
  book.addEventListener('dragstart', e => e.preventDefault())
  book.addEventListener('pointerdown', e => {
    if (turn || drag || !e.isPrimary || e.button || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return
    lastDrag = 0
    drag = { x:e.clientX, y:e.clientY, id:e.pointerId, at:e.timeStamp }
  })
  book.addEventListener('pointermove', e => {
    if (drag?.id !== e.pointerId) return
    const x = drag.x - e.clientX, y = drag.y - e.clientY
    if (!turn) {
      if (Math.abs(y) > 9 && Math.abs(y) > Math.abs(x)) { drag = null; return }
      if (Math.abs(x) < 7) return
      book.setPointerCapture(e.pointerId)
      start(Math.sign(x))
    }
    turn.progress = clamp(turn.dir * x / (book.clientWidth * .83))
    turn.tilt = .23 + Math.min(.24, Math.max(-.21, y / book.clientHeight * .6))
    render()
  })
  function release(e) {
    if (drag?.id !== e.pointerId) return
    const elapsed = e.timeStamp - drag.at
    drag = null
    if (!turn) return
    lastDrag = performance.now()
    settle(e.type === 'pointerup' && (turn.progress > .25 || (elapsed < 250 && turn.progress > .095)))
  }
  window.addEventListener('pointerup', release)
  window.addEventListener('pointercancel', release)
  // Touch starts with implicit capture on the image. Its loss bubbles when
  // capture moves to the book and must not be treated as a cancelled drag.
  book.addEventListener('lostpointercapture', e => {
    if (e.target === book) release(e)
  })
  book.addEventListener('click', e => {
    if (turn || (lastDrag && performance.now() - lastDrag < 400 && e.detail)) {
      e.preventDefault()
      e.stopImmediatePropagation()
    }
  }, true)
  window.addEventListener('blur', () => { if (drag) reset() })
  new MutationObserver(() => {
    if (controls.hidden) reset()
  }).observe(controls, {attributes:true, attributeFilter:['hidden']})
})()
