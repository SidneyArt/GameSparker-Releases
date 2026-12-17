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

  const reduced = matchMedia('(prefers-reduced-motion: reduce)')
  function play(node, frames, duration, delay = 0) {
    if (reduced.matches || !node.animate) return
    return node.animate(frames, { duration, delay, easing: 'cubic-bezier(.22,.68,.32,1)', fill: 'backwards' })
  }

  // Bring the artwork into place without hiding content before the first scroll.
  if ('IntersectionObserver' in window && !reduced.matches) {
    const incoming = new IntersectionObserver(entries => {
      for (const entry of entries) {
        if (!entry.isIntersecting) continue
        incoming.unobserve(entry.target)
        entry.target.classList.add('entering')
        entry.target.addEventListener('animationend', () => entry.target.classList.remove('entering'), {once:true})
      }
    }, {rootMargin:'0px 0px -4% 0px'})
    all('.post-visual, .print-bench, .screening, .lighting, .sample-row').forEach(el => incoming.observe(el))
  }

  // Visitors see a layer-by-layer example, with no inference or uploads.
  const toggles = all('[data-visibility]')
  const reset = $('[data-restore]')
  const separate = $('[data-lift]')
  function syncLayers(open) {
    separate.setAttribute('aria-pressed', String(open))
    $('.proof-strip').classList.toggle('lifted', open)
    reset.disabled = !open && toggles.every(b => b.getAttribute('aria-pressed') === 'true')
  }
  function plane(button, visible) {
    button.setAttribute('aria-pressed', String(visible))
    const key = button.dataset.visibility
    const planes = key === 'scene' ? ['scene', 'front'] : [key]
    for (const id of planes) {
      all('[data-plane="' + id + '"]').forEach(img => { img.hidden = !visible })
    }
    syncLayers(separate.getAttribute('aria-pressed') === 'true')
  }
  toggles.forEach(button => button.addEventListener('click', () => {
    plane(button,button.getAttribute('aria-pressed') !== 'true')
  }))
  separate.onclick = () => syncLayers(separate.getAttribute('aria-pressed') !== 'true')
  reset.onclick = () => {
    toggles.forEach(b => plane(b, true))
    syncLayers(false)
  }

  // Search the small, local selection by title or supplied keywords.
  const input = $('[data-find]')
  const items = all('[data-match]')
  const presets = all('[data-query]')
  const previous = $('[data-back]')
  const more = $('[data-forward]')
  const hues = all('[data-hue]')
  let offset = 0, hue
  hues.forEach(button => {
    button.onclick = () => {
      hue = hue === button ? null : button
      press(hues, hue)
      find(0)
    }
  })
  $('[data-clear]').onclick = () => {
    hue = null
    press(hues, hue)
    input.value = ''
    find(0)
    input.focus({preventScroll:true})
  }
  function find(page) {
    const query = input.value.trim().toLowerCase()
    const terms = query.split(/\s+/)
    const results = items.filter(a => (!hue || a.dataset.colors.includes(hue.dataset.hue)) &&
      terms.every(term => a.dataset.match.toLowerCase().includes(term)))
    const pages = Math.max(1, Math.ceil(results.length / 6))
    offset = (page + pages) % pages
    const shown = results.slice(offset * 6, offset * 6 + 6)
    items.forEach(a => {
      const index = shown.indexOf(a)
      const entering = a.hidden && index !== -1
      a.hidden = index < 0
      if (entering) play(a, [{opacity:.35, transform:'translateY(10px)'}, {opacity:1, transform:'none'}], 245, index * 24)
    })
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
  const lighting = $('.lighting')
  all('[data-pin]').forEach(pin => {
    const id = pin.dataset.pin
    const target = $(id === 'tea' ? '[data-room="tea"]' : '[data-object="' + id + '"]')
    pin.onclick = () => {
      if (id === 'tea') target.focus({ preventScroll:true })
      target.click()
    }
  })
  let change = 0
  rooms.forEach(button => {
    button.onclick = () => {
      const shot = new Image()
      const order = ++change
      scene.setAttribute('aria-busy', 'true')
      shot.onload = () => {
        if (order !== change) return
        const art = $('img', scene)
        const old = art.cloneNode(false)
        art.src = scene.href = shot.src
        lighting.dataset.angle = button.dataset.room
        if (!reduced.matches && old.src !== shot.src && old.animate) {
          old.setAttribute('aria-hidden','true')
          old.className = 'crossfade'
          scene.append(old)
          const motion = play(old, [{opacity:1},{opacity:0}], 380)
          motion.oncancel = motion.onfinish = () => old.remove()
        }
        art.alt = scene.dataset.title = t('Seaside studio · ', '海边工作室 · ') + button.textContent
        press(rooms, button)
        scene.removeAttribute('aria-busy')
      }
      shot.onerror = () => { if (order === change) scene.removeAttribute('aria-busy') }
      shot.src = button.dataset.image
    }
  })

  const pages = all('.leaf')
  const book = $('#book')
  const passage = $('#tab-post-book-hint')
  passage.setAttribute('aria-live','polite')
  let page = 0
  function openSpread(by = 0) {
    const last = pages[page]
    page = (page + by + pages.length) % pages.length
    const pad = n => String(n).padStart(2, '0')
    pages.forEach((entry, index) => { entry.hidden = index !== page })
    passage.textContent = pages[page].dataset.story
    $('.position').textContent = pad(page + 1) + ' / ' + pad(pages.length)
    if (!by || reduced.matches || !book.animate) return
    book.querySelector('.turning')?.remove()
    const leaf = last.cloneNode(true)
    leaf.hidden = false
    leaf.className = 'leaf turning'
    leaf.inert = true
    leaf.removeAttribute('href')
    leaf.removeAttribute('data-preview')
    leaf.setAttribute('aria-hidden','true')
    leaf.style.transformOrigin = by > 0 ? 'left center' : 'right center'
    book.append(leaf)
    const swing = by > 0 ? 1 : -1
    const turn = play(leaf, [
      { transform:'perspective(1400px) rotateY(0)', filter:'brightness(1)' },
      { transform:'perspective(1400px) rotateY('+swing*50+'deg)', filter:'brightness(.94)', offset:.62 },
      { transform:'perspective(1400px) rotateY('+swing*95+'deg)', filter:'brightness(.7)' }
    ], 430)
    turn.onfinish = turn.oncancel = () => leaf.remove()
    play(pages[page], [{filter:'brightness(.8)'},{filter:'brightness(1)'}], 475)
  }
  openSpread()
  book.addEventListener('readpage', event => openSpread(pages.indexOf(event.target) - page))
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
  const cuts = {"sunset":{"frames":[[0,3,"cut-sunset-0"],[3,3,"cut-sunset-1"],[6,1.5,"cut-sunset-2"],[7.5,1.5,"cut-sunset-3"],[9,3,"cut-sunset-4"],[12,3,"cut-sunset-5"],[15,3,"cut-sunset-6"],[18,3,"cut-sunset-7"],[21,3,"cut-sunset-8"]],"wave":[53,53,48,40,36,31,30,21,16,16,71,42,34,39,37,32,27,33,76,45,34,26,19,26,25,15,72,64,47,42,36,31,28,26,16,16,30,40,67,41,39,33,41,72,46,40,37,29,26,66,52,24,67,66,49,41,36,32,32,32,20,19,60,60,36,34,38,34,30,30,62,56,39,30,21,20,27,23,53,78,53,42,38,35,31,31,24,20,19,35,62,48,43,36,30,69,48,40,37,29,21,17,69,38,19,78,53,47,39,35,29,30,21,15,15,71,42,33,40,39,32,28,36,75,45,33,28,25,28,25,18,72,64,48,42,37,33,29,27,18,16,30,41,68,42,39,33,41,72,46,41,38,29,20,65,52,23,61,65,49,43,41,35,31,30,19,18,57,57,35,33,39,35,29,30,69,56,39,30,22,22,30,24,53,79,55,43,38,34,31,30,20,15,18,36,63,49,43,37,31,69,50,41,36,25,17,11,32,12,3]},"midnight":{"frames":[[0,4.5,"cut-midnight-0"],[4.5,3,"cut-midnight-1"],[7.5,1.5,"cut-midnight-2"],[9,4.5,"cut-midnight-3"],[13.5,3,"cut-midnight-4"],[16.5,3,"cut-midnight-5"],[19.5,4.5,"cut-midnight-6"]],"wave":[44,70,65,65,61,59,72,67,64,60,60,58,55,70,53,54,51,54,53,63,69,54,56,51,51,50,65,59,50,53,53,53,60,61,59,52,56,56,58,73,66,68,66,63,65,67,79,64,67,66,66,67,73,71,61,62,62,60,61,77,68,61,60,57,54,65,61,56,51,53,50,53,64,53,46,46,45,47,60,64,60,60,60,60,60,74,64,64,63,63,64,69,73,63,63,60,59,60,73,68,63,65,63,62,63,72,63,59,60,59,60,70,66,57,53,49,46,47,64,53,50,51,55,50,59,64,56,53,52,56,58,72,64,60,59,57,56,63,67,62,63,64,65,66,75,69,66,65,66,65,68,78,68,64,61,60,57,68,63,55,53,56,55,55,67,57,53,51,52,53,64,63,57,57,53,52,51,67,55,55,54,55,58,67,70,62,61,63,62,64,77,72,69,70,69,66,67,73,65,61,61,61,60,64,55,43,32,25,16,4]},"voice":{"frames":[[0,3,"cut-voice-0"],[3,3,"cut-voice-1"],[6,2.25,"cut-voice-2"],[8.25,1.5,"cut-voice-3"],[9.75,2.25,"cut-voice-4"],[12,2.25,"cut-voice-5"],[14.25,2.25,"cut-voice-6"],[16.5,1.5,"cut-voice-7"],[18,3,"cut-voice-8"],[21,3,"cut-voice-9"]],"wave":[21,31,24,24,21,18,38,39,25,40,17,43,38,25,12,13,12,11,16,42,32,32,19,55,57,46,69,57,29,19,19,31,35,37,39,49,19,52,68,63,23,36,20,29,34,18,37,31,25,15,9,10,13,22,30,53,43,67,37,27,39,57,54,43,30,24,19,18,16,32,47,41,31,24,66,45,32,33,28,24,18,20,48,57,47,41,25,25,38,44,18,20,25,10,8,15,15,15,14,12,10,9,8,6,6,19,20,19,65,43,51,46,45,26,14,11,11,11,16,35,31,20,50,35,45,27,31,29,12,43,59,44,15,12,17,17,18,17,15,12,10,8,7,6,22,21,15,21,79,40,56,53,30,49,49,33,32,25,16,12,14,15,14,12,17,19,27,40,22,43,37,44,25,61,30,35,17,22,37,15,29,26,10,10,23,26,28,37,35,29,23,19,15,12,10,8,15,28,24,20,29,25,21,17,12,9,6,4,3,1]}}
  const film = $('#film')
  const timeline = $('.tracks')
  const scrubber = $('.tracks input')
  const wave = $('.tracks canvas')
  const note = $('.direction p')
  const copy = $('[data-copy]')
  let timer
  const watch = $('[data-watch]')
  function showPlayer() {
    watch.hidden = true
    film.controls = true
  }
  watch.onclick = () => {
    showPlayer()
    film.focus({preventScroll:true})
    film.play().catch(() => { film.controls = true })
  }
  film.addEventListener('play', showPlayer)
  film.addEventListener('error', showPlayer)
  function layout(button, playing = false) {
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
    if (!playing) {
      film.poster = button.dataset.cut === 'sunset' ? cover : '/media/works/film-' + button.dataset.cut + '.webp'
      $('b', watch).textContent = button.getAttribute('aria-label')
      watch.setAttribute('aria-label',t('Play ', '播放') + button.getAttribute('aria-label'))
    }
    watch.hidden = film.controls = playing
    renderTime(0)
  }
  const timeHead = $('.time-head')
  function renderTime(sec) {
    const stamp = time(sec)
    if (scrubber.getAttribute('aria-valuetext') !== stamp) {
      timeHead.textContent = stamp
      scrubber.setAttribute('aria-valuetext', stamp)
    }
    scrubber.value = sec
    timeline.style.setProperty('--cursor', Math.min(100, sec / 24 * 100)+'%')
  }
  let waiting
  scrubber.addEventListener('input', () => {
    showPlayer()
    waiting = Number(scrubber.value)
    if (film.readyState) { film.currentTime = waiting; waiting = undefined }
    else if (film.preload === 'none') { film.preload = 'auto'; film.load() }
    renderTime(Number(scrubber.value))
  })
  film.addEventListener('loadedmetadata', () => {
    if (waiting !== undefined) { film.currentTime = waiting; waiting = undefined }
  })
  film.addEventListener('timeupdate', () => renderTime(film.currentTime))
  if (film.requestVideoFrameCallback) {
    let tick
    function update(_, frame) {
      if (film.paused) return
      renderTime(frame.mediaTime)
      tick = film.requestVideoFrameCallback(update)
    }
    film.addEventListener('playing', () => {
      if (tick !== undefined) film.cancelVideoFrameCallback(tick)
      tick = film.requestVideoFrameCallback(update)
    })
  }
  film.addEventListener('cutchange', ({detail}) => {
    waiting = undefined
    layout(detail.button, detail.playing)
  })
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
  const cover = film.poster
  layout($('.takes [data-cut]'))
  document.addEventListener('visibilitychange', () => {
    if (document.hidden) film.pause()
  })
  document.addEventListener('play', e => {
    if (e.target.tagName === 'VIDEO') all('video').forEach(v => { if (v !== e.target) v.pause() })
  }, true)
  document.addEventListener('beforetoggle', e => {
    if (e.target instanceof HTMLDialogElement && e.newState === 'open') film.pause()
  }, true)
  if ('IntersectionObserver' in window) {
    const observer = new IntersectionObserver(list => list.forEach(e => {
      if (!e.isIntersecting) e.target.pause()
    }))
    observer.observe(film)
  }
})()
