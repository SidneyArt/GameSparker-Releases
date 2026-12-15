(() => {
  'use strict'
  const $ = (selector, node = document) => node.querySelector(selector)
  const all = selector => Array.from(document.querySelectorAll(selector))
  const zh = document.documentElement.lang === 'zh-CN'
  const t = (en, cn) => zh ? cn : en
  document.body.classList.add('enhanced')

  const header = $('.top')
  const trigger = $('.menu-trigger')
  const toggleNav = open => {
    header.classList.toggle('mobile-open', open)
    trigger.setAttribute('aria-expanded', String(open))
  }
  trigger.addEventListener('click', () => toggleNav(!header.classList.contains('mobile-open')))
  document.addEventListener('click', e => {
    if (!header.contains(e.target) || e.target.closest('a')) toggleNav(false)
  })
  document.addEventListener('keydown', e => {
    if (e.key === 'Escape' && header.classList.contains('mobile-open')) {
      toggleNav(false)
      trigger.focus()
    }
  })
  document.addEventListener('focusin', e => {
    if (!header.contains(e.target)) toggleNav(false)
  })
  window.matchMedia('(max-width:790px)').addEventListener('change', () => toggleNav(false))

  const theme = $('.theme-control')
  if (theme) {
    const chooseTheme = light => {
      document.body.classList.toggle('reading-light', light)
      all('img[data-dark]').forEach(image => {
        const src = light ? image.dataset.light : image.dataset.dark
        image.src = src
        image.closest('a').href = src
      })
      theme.setAttribute('aria-pressed', String(light))
      theme.title = light ? t('Read in dark mode', '切换到深色阅读') : t('Read in light mode', '切换到浅色阅读')
    }
    let pref
    try { pref = localStorage.getItem('gs-guide-theme') } catch {}
    chooseTheme(pref ? pref === 'light' : matchMedia('(prefers-color-scheme:light)').matches)
    theme.addEventListener('click', () => {
      const light = !document.body.classList.contains('reading-light')
      chooseTheme(light)
      try { localStorage.setItem('gs-guide-theme', light ? 'light' : 'dark') } catch {}
    })
    const headings = all('article h2')
    const links = all('.section-links a')
    const updateMarker = () => {
      const offset = header.getBoundingClientRect().bottom + 64
      const selected = headings.filter(h => h.getBoundingClientRect().top <= offset).pop()
      links.forEach((a, i) => {
        if (headings[i] === selected) a.setAttribute('aria-current', 'location')
        else a.removeAttribute('aria-current')
      })
    }
    window.addEventListener('scroll', updateMarker, {passive:true})
    updateMarker()
  }

  const tabs = all('[data-tab]')
  const panels = all('[data-panel]')
  if (tabs.length) {
    const languageLinks = all('[data-lang]')
    const alternate = languageLinks[0].getAttribute('href')
    const switchLanguage = () => {
      const section = ['#features','#templates','#faq'].includes(location.hash) ? location.hash : ''
      const panel = panels.find(item => !item.hidden)
      const hash = section === '#templates' || section === '#faq' ? section :
        panel !== panels[0] || location.hash.startsWith('#feature-') ? '#' + panel.id : section
      languageLinks.forEach(a => a.setAttribute('href', alternate + hash))
    }
    $('.tabbar').setAttribute('role', 'tablist')
    const showTab = active => {
      tabs.forEach((a, i) => {
        a.setAttribute('aria-selected', String(i === active))
        a.tabIndex = i === active ? 0 : -1
        panels[i].hidden = i !== active
      })
      switchLanguage()
    }
    tabs.forEach((a, i) => {
      a.setAttribute('role', 'tab')
      a.setAttribute('aria-controls', panels[i].id)
      panels[i].setAttribute('role', 'tabpanel')
      panels[i].setAttribute('aria-labelledby', a.id)
      panels[i].tabIndex = 0
      a.addEventListener('click', e => {
        if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return
        e.preventDefault()
        history.replaceState(null, '', '#' + panels[i].id)
        showTab(i)
      })
      a.addEventListener('keydown', e => {
        const count = tabs.length
        const index = {ArrowLeft:(i+count-1)%count,ArrowRight:(i+1)%count,Home:0,End:count-1,' ':i}[e.key]
        if (index === undefined) return
        e.preventDefault()
        tabs[index].focus()
        tabs[index].click()
      })
    })
    const followAnchor = () => {
      const id = panels.findIndex(el => '#' + el.id === location.hash)
      if (id >= 0) {
        showTab(id)
        $('#features').scrollIntoView({behavior:'instant', block:'start'})
      } else switchLanguage()
    }
    showTab(0)
    followAnchor()
    window.addEventListener('hashchange', followAnchor)
    window.addEventListener('load', followAnchor, {once:true})
    const slider = $('.compare input')
    slider.addEventListener('input', () => slider.parentElement.style.setProperty('--split', slider.value + '%'))
  }

  const copy = $('[data-copy]')
  if (copy) {
    const label = $('span', copy)
    const initial = label.textContent
    label.setAttribute('aria-live', 'polite')
    let timer
    copy.addEventListener('click', async () => {
      const prompt = $('#prompt')
      try {
        await navigator.clipboard.writeText(prompt.textContent)
        label.textContent = t('Copied', '已复制')
      } catch {
        const range = document.createRange()
        range.selectNodeContents(prompt)
        const selection = window.getSelection()
        selection.removeAllRanges()
        selection.addRange(range)
        label.textContent = t('Selected. Copy to clipboard', '已选中，请手动复制')
      }
      clearTimeout(timer)
      timer = setTimeout(() => { label.textContent = initial }, 3000)
    })
  }

  const viewer = $('#viewer')
  if (viewer && typeof viewer.showModal === 'function') {
    const image = $('.viewer-stage img', viewer)
    const detail = $('.viewer-detail', viewer)
    const stage = image.parentElement
    image.addEventListener('load', () => {
      image.classList.toggle('can-zoom', image.clientWidth < image.naturalWidth)
    })
    image.addEventListener('click', () => {
      if (image.classList.contains('can-zoom')) image.classList.toggle('full')
    })
    $('[data-close]', viewer).addEventListener('click', () => viewer.close())
    viewer.addEventListener('click', e => {
      const b = viewer.getBoundingClientRect()
      if (e.target === viewer && (e.clientX < b.left || e.clientX > b.right || e.clientY < b.top || e.clientY > b.bottom)) viewer.close()
    })
    viewer.addEventListener('close', () => {
      image.removeAttribute('src')
      image.className = ''
      detail.replaceChildren()
    })
    all('a[data-preview]').forEach(a => a.addEventListener('click', e => {
      if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return
      e.preventDefault()
      const data = a.dataset
      $('#viewer-title').textContent = data.title
      image.alt = data.alt || data.title
      image.src = a.href
      viewer.classList.toggle('example-popup', Boolean(data.detail))
      if (data.detail) {
        detail.textContent = data.detail
        const next = document.createElement('a')
        next.className = 'more'
        next.textContent = t('Try it in Game Sparker →', '查看试玩步骤 →')
        next.href = data.url
        detail.append(next)
      }
      viewer.showModal()
      viewer.scrollTop = stage.scrollTop = stage.scrollLeft = 0
    }))
  }

  all('img[src$=".gif"]').forEach(img => {
    const button = document.createElement('button')
    button.className = 'playback'
    button.type = 'button'
    const still = document.createElement('canvas')
    still.width = Number(img.getAttribute('width'))
    still.height = Number(img.getAttribute('height'))
    still.setAttribute('role', 'img')
    still.setAttribute('aria-label', img.alt)
    const drawFrame = () => {
      if (img.naturalWidth && img.hidden) still.getContext('2d').drawImage(img, 0, 0, still.width, still.height)
    }
    const setPaused = paused => {
      img.hidden = paused
      still.hidden = !paused
      button.textContent = paused ? t('Play GIF', '播放动图') : t('Pause GIF', '暂停动图')
      if (paused) {
        img.loading = 'eager'
        drawFrame()
      }
    }
    img.after(still)
    const frame = img.closest('.framed')
    if (frame) frame.parentElement.append(button)
    else still.after(button)
    img.addEventListener('load', drawFrame)
    button.addEventListener('click', () => setPaused(!img.hidden))
    setPaused(matchMedia('(prefers-reduced-motion:reduce)').matches)
  })

  // Keep the ordinary Releases link usable offline or when the public API is rate limited.
  if ($('[data-download]')) {
    const slug = 'SidneyArt/GameSparker-Releases'
    const releases = 'https://github.com/' + slug + '/releases'
    const abort = new AbortController()
    const timer = setTimeout(() => abort.abort(), 6500)
    fetch('https://api.github.com/repos/' + slug + '/releases/latest', {
      credentials: 'omit', signal: abort.signal, referrerPolicy: 'no-referrer'
    }).then(r => {
      if (!r.ok) throw Error('Release unavailable')
      return r.json()
    }).then(data => {
      const tag = data.tag_name
      if (data.draft !== false || data.prerelease !== false || typeof tag !== 'string' ||
          !/^v(0|[1-9]\d*)\.(0|[1-9]\d*)\.(0|[1-9]\d*)$/.test(tag) || !Array.isArray(data.assets)) return
      const file = 'GameSparker-Setup-' + tag.slice(1) + '.exe'
      const url = releases + '/download/' + tag + '/' + file
      const asset = data.assets.find(a => a.name === file && a.browser_download_url === url &&
        a.state === 'uploaded' && Number.isSafeInteger(a.size) && a.size > 0)
      if (!asset) return
      all('[data-download]').forEach(a => { a.href = url })
      all('[data-version]').forEach(a => {
        a.textContent = tag
        a.href = releases + '/tag/' + tag
      })
      all('[data-size]').forEach(el => {
        el.textContent = (asset.size / 1048576).toFixed(1) + ' MiB'
        el.hidden = false
      })
    }).catch(() => {}).finally(() => clearTimeout(timer))
  }
})()
