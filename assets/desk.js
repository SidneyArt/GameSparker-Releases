// Live examples operate on the public sample assets. No API key or account is used.
(() => {
  'use strict'
  const $ = (s, root = document) => root.querySelector(s)
  const all = s => [...document.querySelectorAll(s)]
  const zh = document.documentElement.lang === 'zh-CN'
  const t = (en, cn) => zh ? cn : en
  const press = (buttons, active) => buttons.forEach(button =>
    button.setAttribute('aria-pressed', String(active === button)))
  const time = seconds => '00:' + String(Math.floor(seconds)).padStart(2, '0')

  // Visitors see a layer-by-layer example, with no inference or uploads.
  const toggles = all('[data-visibility]')
  const reset = $('[data-restore]')
  function plane(button, visible) {
    button.setAttribute('aria-pressed', String(visible))
    const key = button.dataset.visibility
    const planes = key === 'scene' ? ['scene', 'front'] : [key]
    for (const id of planes) {
      all('[data-plane="' + id + '"]').forEach(img => { img.hidden = !visible })
    }
    reset.disabled = toggles.every(b => b.getAttribute('aria-pressed') === 'true')
  }
  toggles.forEach(button => button.addEventListener('click', () => {
    plane(button,button.getAttribute('aria-pressed') !== 'true')
  }))
  reset.addEventListener('click', () => toggles.forEach(b => plane(b,true)))

  // Search the small, local selection by title or supplied keywords.
  const input = $('[data-find]')
  const items = all('[data-match]')
  const presets = all('[data-query]')
  const previous = $('[data-back]')
  const more = $('[data-forward]')
  let offset = 0
  function find(page) {
    const query = input.value.trim().toLowerCase()
    const terms = query.split(/\s+/)
    const results = items.filter(a => terms.every(term => a.dataset.match.toLowerCase().includes(term)))
    const pages = Math.max(1, Math.ceil(results.length / 6))
    offset = (page + pages) % pages
    const shown = results.slice(offset * 6, offset * 6 + 6)
    items.forEach(a => { a.hidden = !shown.includes(a) })
    $('.hit-count').textContent = String(results.length)
    $('.no-hits').hidden = Boolean(results.length)
    press(presets, presets.find(btn => btn.dataset.query.toLowerCase() === query))
    $('[data-tally]').textContent = results.length ? (offset + 1) + ' / ' + pages : ''
    more.disabled = previous.disabled = pages < 2
  }
  input.addEventListener('input', () => find(0))
  previous.onclick = () => find(offset - 1)
  more.onclick = () => find(offset + 1)
  presets.forEach(btn => {
    btn.onclick = () => {
      input.value = input.value.trim().toLowerCase() === btn.dataset.query.toLowerCase() ? '' : btn.dataset.query
      find(0)
    }
  })
  find(0)

  const rooms = all('[data-room]')
  const scene = $('.room-image')
  let change = 0
  rooms.forEach(button => {
    button.onclick = () => {
      const shot = new Image()
      const order = ++change
      scene.setAttribute('aria-busy', 'true')
      shot.onload = () => {
        if (order !== change) return
        const art = $('img', scene)
        art.src = scene.href = shot.src
        art.alt = scene.dataset.title = t('Seaside studio · ', '海边工作室 · ') + button.textContent
        press(rooms, button)
        scene.removeAttribute('aria-busy')
      }
      shot.onerror = () => { if (order === change) scene.removeAttribute('aria-busy') }
      shot.src = button.dataset.image
    }
  })

  // The supplied turntable is a full revolution in ten seconds.
  const turn = $('.turntable video')
  const angle = $('.turntable input')
  const degrees = $('.turntable output')
  const spin = $('[data-spin]')
  let grab
  function showAngle(value) {
    angle.value = Math.round(value) % 360
    degrees.value = angle.value + '°'
  }
  function scrub(value) {
    turn.pause()
    showAngle((value + 3600) % 360)
    if (turn.readyState) turn.currentTime = Math.min(turn.duration - .045, Number(angle.value) * turn.duration / 360)
    else if (turn.preload === 'none') {
      turn.preload = 'auto'
      turn.load()
    }
  }
  turn.onloadedmetadata = () => { if (turn.paused) scrub(Number(angle.value)) }
  angle.oninput = () => scrub(Number(angle.value))
  spin.onclick = () => turn.paused ? turn.play().catch(() => {}) : turn.pause()
  const spinState = () => {
    spin.setAttribute('aria-pressed', String(!turn.paused))
    spin.setAttribute('aria-label', turn.paused ? t('Spin the model','播放手办转台') : t('Pause the turntable','暂停转台'))
    spin.title = spin.getAttribute('aria-label')
  }
  turn.onpause = spinState
  turn.onplay = spinState
  turn.ontimeupdate = () => { if (!turn.paused) showAngle(turn.currentTime * 360 / turn.duration) }
  turn.onpointerdown = e => {
    if (!e.isPrimary || e.button !== 0) return
    turn.setPointerCapture(e.pointerId)
    grab = { x: e.clientX, value: Number(angle.value), id: e.pointerId }
  }
  turn.onpointermove = e => {
    if (grab?.id === e.pointerId && Math.abs(e.clientX - grab.x) > 2) {
      grab.moved = true
      scrub(grab.value + (e.clientX - grab.x) / turn.clientWidth * 360)
    }
  }
  turn.onpointerup = e => { if (grab?.id === e.pointerId && !grab.moved) spin.click() }
  turn.onlostpointercapture = () => { grab = null }
  spinState()

  const pages = all('.leaf')
  const book = $('#book')
  let page = 0
  function openSpread(by = 0) {
    page = (page + by + pages.length) % pages.length
    const pad = n => String(n).padStart(2, '0')
    pages.forEach((entry, index) => { entry.hidden = index !== page })
    $('.position').textContent = pad(page + 1) + ' / 06'
  }
  openSpread()
  all('[data-page]').forEach(b => { b.onclick = () => openSpread(Number(b.dataset.page)) })
  $('.narrative').addEventListener('keydown', e => {
    if (!['ArrowRight', 'ArrowLeft'].includes(e.key)) return
    e.preventDefault()
    openSpread(e.key === 'ArrowRight' ? 1 : -1)
    if (book.contains(e.target)) pages[page].focus({preventScroll:true})
  })
  let touch
  book.addEventListener('touchstart', e => { touch = e.touches.length === 1 ? e.touches[0] : null }, { passive:true })
  book.addEventListener('touchend', e => {
    if (!touch) return
    const dx = e.changedTouches[0].clientX - touch.clientX
    const dy = e.changedTouches[0].clientY - touch.clientY
    if (Math.abs(dx) > Math.max(40, 1.6 * Math.abs(dy))) openSpread(dx < 0 ? 1 : -1)
    touch = null
  }, { passive:true })

  // Cue positions are taken from the editable sequences. Peaks come from each final mix.
  const cuts = {"sunset":{"frames":[[0,3,"cut-sunset-0"],[3,3,"cut-sunset-1"],[6,1.5,"cut-sunset-2"],[7.5,1.5,"cut-sunset-3"],[9,3,"cut-sunset-4"],[12,3,"cut-sunset-5"],[15,3,"cut-sunset-6"],[18,3,"cut-sunset-7"],[21,3,"cut-sunset-8"]],"wave":[21,32,57,45,39,36,30,27,21,26,12,12,12,74,67,36,33,32,39,34,29,24,23,31,98,53,41,28,23,16,13,23,21,16,7,96,75,50,49,39,34,29,26,23,24,12,11,11,22,31,68,66,39,40,36,29,25,89,59,47,40,37,30,23,21,20,93,48,22,13,99,70,51,44,40,33,28,30,27,29,21,13,17,70,75,40,33,30,38,33,28,26,25,31,88,53,39,29,24,15,14,22,23,17,9,97,86,55,42,36,36,32,27,24,30,18,16,13,20,32,58,71,37,42,36,30,25,86,56,40,36,34,25,21,13,12,83,52,27,13,100,52,59,48,37,36,30,26,21,27,11,10,10,62,75,41,31,29,40,37,30,25,25,34,93,60,39,29,24,24,18,24,23,17,12,96,70,56,50,41,35,31,30,26,26,14,12,11,19,33,57,76,41,41,35,31,25,82,69,47,41,40,30,25,16,13,89,53,26,12,78,75,56,49,40,40,34,29,26,28,15,14,13,49,79,41,32,27,40,35,29,26,21,34,90,63,42,31,24,18,15,24,25,21,11,90,91,60,45,39,36,30,28,25,28,15,11,11,16,33,48,78,40,42,38,31,25,80,60,36,29,25,16,12,7,5,21,12,4,1]},"midnight":{"frames":[[0,4.5,"cut-midnight-0"],[4.5,3,"cut-midnight-1"],[7.5,1.5,"cut-midnight-2"],[9,4.5,"cut-midnight-3"],[13.5,3,"cut-midnight-4"],[16.5,3,"cut-midnight-5"],[19.5,4.5,"cut-midnight-6"]],"wave":[13,56,78,76,77,74,71,67,82,87,77,74,68,70,67,66,62,76,77,58,61,54,58,61,60,61,86,82,62,65,60,56,57,54,54,83,69,55,55,61,59,61,59,70,75,65,64,54,62,65,64,66,86,89,75,81,79,74,75,77,78,97,89,76,80,75,80,81,79,77,93,89,72,68,75,70,69,71,78,96,81,78,72,67,66,63,61,78,81,58,63,55,58,56,56,58,78,69,51,48,53,48,45,49,54,82,77,68,67,71,70,70,70,76,93,78,77,71,76,75,76,78,89,89,72,77,68,67,69,69,66,92,86,71,73,77,76,73,72,73,87,78,74,70,69,65,70,71,76,89,74,66,61,50,53,47,48,67,69,58,52,55,59,62,57,55,77,73,62,60,59,56,63,64,66,94,77,71,66,67,67,65,61,65,90,72,70,72,75,77,78,76,88,91,81,78,79,76,77,77,80,94,91,82,81,71,69,71,66,61,88,77,60,59,54,64,62,64,61,86,64,64,56,58,57,59,59,74,79,72,64,66,62,59,56,56,76,72,59,59,60,58,65,65,70,90,82,72,71,70,72,73,76,77,100,92,81,87,82,86,77,80,86,90,78,72,70,68,64,56,54,55,49,37,30,22,18,13,7,2]},"voice":{"frames":[[0,6,"cut-voice-0"],[6,6,"cut-voice-1"],[12,6,"cut-voice-2"],[18,6,"cut-voice-3"]],"wave":[11,42,55,45,52,51,40,33,30,74,55,33,43,42,20,58,37,21,15,15,15,16,55,54,34,38,16,52,48,39,67,54,27,26,47,31,82,60,45,60,41,33,55,56,39,65,29,29,30,16,23,59,21,31,38,32,31,27,21,20,18,18,17,17,17,16,14,14,14,14,29,37,32,29,57,44,38,73,37,25,54,48,59,39,42,36,18,21,27,24,34,78,46,43,54,13,40,46,17,64,50,24,15,38,54,60,49,33,47,35,60,42,34,54,34,18,13,11,8,6,6,6,11,13,11,10,12,19,16,14,13,11,10,8,7,7,6,6,5,5,23,34,31,27,68,100,56,24,66,53,28,18,17,14,39,62,21,57,39,21,89,46,18,45,33,17,57,43,31,16,15,17,17,15,17,19,20,20,16,23,24,21,19,16,15,11,9,8,7,6,4,5,17,27,24,21,19,22,61,55,15,56,52,21,68,48,37,59,33,23,23,22,20,23,85,43,25,65,32,30,61,59,28,52,66,24,52,28,34,60,32,28,39,57,34,14,12,12,10,10,11,10,10,11,11,39,67,62,53,60,64,54,48,39,32,27,21,17,14,11,10,10,29,53,47,41,39,63,51,42,32,24,18,13,9,7,4,3,2,0]}}
  const film = $('#film')
  const timeline = $('.tracks')
  const scrubber = $('.tracks input')
  const wave = $('.tracks canvas')
  const note = $('.direction p')
  const copy = $('[data-copy]')
  let timer
  function layout(button) {
    const cut = cuts[button.dataset.cut]
    const clips = cut.frames.map(([start,duration,key], index) => {
      const shot = new Image()
      shot.alt = ''
      shot.loading = 'lazy'
      shot.src = '/media/works/' + key + '.webp'
      shot.style.left = (start / 24 * 100) + '%'
      shot.style.width = ((cut.frames[index+1]?.[0] ?? (start+duration)) - start) / 24 * 100 + '%'
      return shot
    })
    $('.shotlist').replaceChildren(...clips)
    const ctx = wave.getContext('2d')
    ctx.clearRect(0, 0, wave.width, wave.height)
    const dx = wave.width / cut.wave.length
    ctx.fillStyle = '#95dfca'
    cut.wave.forEach((level, i) => {
      const h = Math.max(2, level * .56)
      ctx.fillRect(i * dx, (wave.height-h)/2, dx*.74, h)
    })
    resetCopy()
    note.textContent = button.dataset.prompt
    film.setAttribute('aria-label', button.getAttribute('aria-label'))
    if (!film.currentTime) film.poster = button.dataset.cut === 'sunset' ? '/media/tide-radio-cover.webp' : '/media/works/film-' + button.dataset.cut + '.webp'
    renderTime(0)
  }
  function renderTime(sec) {
    scrubber.value = sec
    timeline.style.setProperty('--cursor', Math.min(100, sec / 24 * 100)+'%')
    scrubber.setAttribute('aria-valuetext', time(sec))
  }
  let activeCut, waiting
  scrubber.addEventListener('input', () => {
    waiting = Number(scrubber.value)
    if (film.readyState) { film.currentTime = waiting; waiting = undefined }
    else if (film.preload === 'none') { film.preload = 'auto'; film.load() }
    renderTime(Number(scrubber.value))
  })
  film.addEventListener('loadedmetadata', () => {
    if (waiting !== undefined) { film.currentTime = waiting; waiting = undefined }
  })
  film.addEventListener('timeupdate', () => renderTime(film.currentTime))
  all('[data-cut]').forEach(btn => btn.addEventListener('click', () => {
    if (btn.dataset.cut === activeCut) return
    waiting = undefined
    activeCut = btn.dataset.cut
    layout(btn)
  }))
  function resetCopy() {
    clearTimeout(timer)
    $('span',copy).textContent = t('Copy','复制')
  }
  copy.onclick = async () => {
    const text = note.textContent
    try {
      await navigator.clipboard.writeText(text)
      if (note.textContent !== text) return
      $('span',copy).textContent = t('Copied','已复制')
    } catch {
      const range = document.createRange()
      range.selectNodeContents(note)
      const selected = getSelection()
      selected.removeAllRanges()
      selected.addRange(range)
      $('span',copy).textContent = t('Select & copy','已选中，请复制')
    }
    clearTimeout(timer)
    timer = setTimeout(resetCopy, 2200)
  }
  activeCut = 'sunset'
  layout($('.takes [data-cut]'))
  document.addEventListener('visibilitychange', () => {
    if (document.hidden) { film.pause(); turn.pause() }
  })
  document.addEventListener('play', e => {
    if (e.target.tagName === 'VIDEO') all('video').forEach(v => { if (v !== e.target) v.pause() })
  }, true)
  $('#viewer').addEventListener('beforetoggle', e => {
    if (e.newState === 'open') { film.pause(); turn.pause() }
  })
  if ('IntersectionObserver' in window) {
    const observer = new IntersectionObserver(list => list.forEach(e => {
      if (!e.isIntersecting) e.target.pause()
    }))
    observer.observe(turn)
    observer.observe(film)
  }
})()
