// Browser demo. Each project owns its working document and conversation.
// Only published sample files are used. No prompts are sent to a service.
(() => {
  'use strict'
  const desk = document.getElementById('workspace')
  const find = (selector, root = desk) => root.querySelector(selector)
  const all = selector => Array.from(desk.querySelectorAll(selector))
  const t = (zh, en) => document.documentElement.lang === 'zh-CN' ? zh : en
  const pressed = (el, on) => el.setAttribute('aria-pressed', String(on))
  const choice = find('.project-choose')
  const picker = find('#picker')
  const current = find('[data-current]')
  const extra = find('[data-extra-doc]')
  const files = find('[data-files]')
  const filename = find('.filename b')
  const search = find('.cabinet-tools input')
  const film = find('#film')
  const names = {
    'sky-post': filename.textContent,
    'pixel-farm': 'index.html',
    'cartoon-match': 'index.html',
    'yuzu-campaign': t('柚光气泡.psd', 'Yuzu.psd'),
    'tide-radio': t('落日假期.scut', 'Sunset.scut'),
    'realistic-interior': t('工作室.blend', 'Studio.blend')
  }
  const extras = {
    'sky-post': ['storybook', t('绘本', 'Storybook')],
    'yuzu-campaign': ['campaign', t('交付', 'Output')]
  }
  let project = desk.dataset.projectOpen
  const currentProject = () => find('[data-project="' + project + '"]')
  const folder = () => find('[data-cabinet="' + project + '"]')
  function filter() {
    const query = search.value.trim().toLowerCase()
    let count = 0
    for (const item of folder().children) {
      item.hidden = !item.textContent.toLowerCase().includes(query)
      if (!item.hidden) count++
    }
    find('.cabinet-tools span').textContent = String(count)
    find('.no-files').hidden = count > 0
  }
  search.oninput = filter
  function showPicker(open) {
    picker.hidden = !open
    choice.setAttribute('aria-expanded', String(open))
  }
  choice.onclick = () => showPicker(picker.hidden)
  document.addEventListener('pointerdown', e => {
    if (!e.target.closest('#picker,.project-choose')) showPicker(false)
  })
  desk.addEventListener('focusout', e => {
    if (!e.relatedTarget?.closest('#picker,.project-choose')) showPicker(false)
  })

  // This adapter runs in an opaque-origin frame, alongside the original game.
  // Frames retain separate sessions and cannot see the standalone game's saves.
  function gameControls(farm) {
    const weather = {
      dusk: { night:.32, warm:1, cloud:.08, rain:0, snow:0 },
      rain: { night:.05, warm:0, cloud:.82, rain:1, snow:0 },
      clear: { night:0, warm:0, cloud:0, rain:0, snow:0 }
    }
    let override, resume
    if (farm) {
      const original = climate
      climate = ms => ({ ...original(ms), ...override })
    }
    function setup(event) {
      if (event.source !== parent || event.data !== 'open-demo') return
      removeEventListener('message', setup)
      const port = event.ports[0]
      port.onmessage = async ({data}) => {
        if (data === 'hide') {
          const sound = document.getElementById('sound')
          if (sound.getAttribute('aria-pressed') === 'false') sound.click()
          if (farm && started) {
            resume = true
            started = false
          }
        } else if (data === 'show') {
          if (farm && resume) startPlay()
        } else if (farm && Object.hasOwn(weather, data)) {
          override = weather[data]
          startPlay()
          port.postMessage(data)
        } else if (!farm && ['move','order','restart'].includes(data) && !busy) {
          level = data === 'order' ? 1 : 0
          reset()
          if (data === 'move') await attemptSwap(1, 1 + size)
          port.postMessage(data)
        }
      }
      port.postMessage('ready')
    }
    addEventListener('message', setup)
  }
  const sessions = new Map()
  async function loadGame(id) {
    const box = find('[data-pane="' + id + '"]')
    const frame = find('iframe', box)
    const note = find('[role=status]', box)
    const channel = new MessageChannel()
    const port = channel.port1
    const session = { port }
    sessions.set(id, session)
    const messages = {
      ready:t('点画面试玩，或试试一条指令','Play or try a prompt'),
      dusk:t('已切到黄昏光线','Dusk lighting'),
      clear:t('已恢复晴天','Clear skies'),
      rain:t('已加上小雨','Rain on'),
      move:t('三颗星消除了，试试下一步','Three stars cleared. Your turn.'),
      order:t('新目标 · 收集 9 颗爱心','New goal · 9 hearts'),
      restart:t('已回到第一关','Level one')
    }
    port.onmessage = ({data}) => {
      note.textContent = messages[data]
      if (data === 'ready') {
        if (session.pending) port.postMessage(session.pending)
        if (box.hidden) port.postMessage('hide')
        session.ready = true
      }
    }
    try {
      const response = await fetch('/play/' + id + '/')
      if (!response.ok) throw Error('Game unavailable')
      const source = await response.text()
      frame.onload = () => frame.contentWindow.postMessage('open-demo', '*', [channel.port2])
      frame.srcdoc = source.replace('</body>', () =>
        '<script>(' + gameControls.toString() + ')(' + (id === 'pixel-farm') + ')</script></body>')
    } catch {
      sessions.delete(id)
      port.close()
      note.textContent = t('游戏未载入，点指令重试','Select a prompt to try loading again')
    }
  }
  function view(key) {
    if (key !== 'tide-radio') film.pause()
    for (const el of all('[data-pane]')) {
      const active = el.dataset.pane === key
      if (el.hidden === active && el.classList.contains('sandbox')) {
        const session = sessions.get(el.dataset.pane)
        if (session?.ready) session.port.postMessage(active ? 'show' : 'hide')
        else if (active && !session) loadGame(key)
      }
      el.hidden = !active
    }
    pressed(files, key === 'library')
    pressed(current, key === project)
    pressed(extra, key === extras[project]?.[0])
    if (key === 'library') filter()
  }
  function choose(id, target = id) {
    const fromPicker = picker.contains(document.activeElement)
    showPicker(false)
    if (fromPicker) choice.focus({preventScroll:true})
    names[project] = filename.textContent
    project = id
    desk.dataset.projectOpen = project
    const label = currentProject().getAttribute('aria-label')
    choice.setAttribute('aria-label', t('切换项目，当前为', 'Switch project, current project ') + label)
    find('span', choice).textContent = find('.cabinet-tools b').textContent = label
    filename.textContent = names[project]
    extra.hidden = !extras[project]
    if (!extra.hidden) find('span', extra).textContent = extras[project][1]
    search.value = ''
    for (const button of all('[data-project],[data-pick]')) pressed(button, (button.dataset.project || button.dataset.pick) === project)
    for (const link of all('[data-client]')) link.hidden = link.dataset.client !== project
    for (const el of all('[data-thread],[data-cabinet]')) el.hidden = (el.dataset.thread || el.dataset.cabinet) !== project
    view(target)
  }
  // Preserve public links from the handbook and the selected project on language switches.
  const routes = {
    '#demo-farm': ['pixel-farm'], '#demo-match': ['cartoon-match'],
    '#picture': ['sky-post', 'storybook'], '#case': ['yuzu-campaign','campaign'],
    '#editing': ['tide-radio'], '#editions': ['yuzu-campaign'], '#loft': ['realistic-interior']
  }
  function route() {
    if (location.hash.startsWith('#post-')) return routes['#picture']
    if (location.hash.startsWith('#phase-')) return routes['#case']
    return routes[location.hash]
  }
  function openLink() {
    const match = route()
    if (match) {
      choose(...match)
      desk.scrollIntoView({block:'start',behavior:'instant'})
    }
  }
  function syncAddress() {
    const hash = Object.keys(routes).find(hash => routes[hash][0] === project && !routes[hash][1]) || '#workspace'
    history.replaceState(null, '', hash)
    document.querySelectorAll('[data-lang]').forEach(el => el.hash = hash)
  }
  window.addEventListener('hashchange', openLink)
  for (const button of all('[data-project],[data-pick]')) {
    button.onclick = () => {
      choose(button.dataset.project || button.dataset.pick)
      syncAddress()
    }
  }
  files.onclick = () => { syncAddress(); view('library') }
  current.onclick = () => { syncAddress(); view(project) }
  extra.onclick = () => {
    view(extras[project][0])
    const hash = project === 'sky-post' ? '#picture' : '#case'
    history.replaceState(null, '', hash)
    document.querySelectorAll('[data-lang]').forEach(el => el.hash = hash)
  }
  const expand = find('.full-app')
  function toggleSize() {
    const on = desk.classList.toggle('expanded')
    const text = on ? t('退出大图','Exit expanded view') : t('展开工作台','Expand workspace')
    expand.title = text
    expand.setAttribute('aria-label', text)
    pressed(expand, on)
    document.body.classList.toggle('work-open', on)
    if (!on) desk.scrollIntoView({block:'nearest'})
  }
  expand.onclick = toggleSize
  document.addEventListener('keydown', event => {
    if (event.key !== 'Escape' || document.querySelector('dialog[open]')) return
    if (!picker.hidden) {
      showPicker(false)
      choice.focus()
    } else if (desk.classList.contains('expanded')) toggleSize()
  })
  for (const button of all('[data-select]')) {
    button.onclick = () => find('[data-piece="' + button.dataset.select + '"]').focus({preventScroll:true})
  }

  // A prompt always acts on the document of the selected project.
  desk.addEventListener('click', e => {
    if (e.target.closest('.followups button')) {
      syncAddress()
      view(project)
    }
  }, true)
  const answer = {
    close:t('已换成方图，放大冰罐。试试关闭商品层，检查背后的人物。','A square close-up of the can. Hide the product to see the portrait behind it.'),
    tall:t('已换成竖版，人物占比更大，标题留在上方。','Portrait format, with a larger figure below the headline.'),
    banner:t('商品已移到全景中央，两侧留给人物和文案。','The can is centered in the panorama, with the portrait and copy on either side.'),
    cup:t('已取出咖啡杯，拖动模型检查材质。','The cup is ready. Drag to check the materials.'),
    plan:t('这是沙发的正视、右视和俯视图。','Here are the front, right and top views of the sofa.'),
    night:t('已切到雨夜。还可以用下方的机位对比其他光线。','Rain at night. Use the scene controls to compare lighting.'),
    replace:t('只替换了第 6 到 10 秒的画面，音乐不变。可以切回原版对比。','Only the picture from 6 to 10 seconds changed. Play the original to compare.'),
    midnight:t('换成夜景和低频电流声，听听前几秒。','A night cut with a low radio hum. Listen to the opening.'),
    voice:t('换成独白版，镜头停留更久，给旁白留出空间。','Longer shots make space for the voiceover.')
  }
  for (const button of all('[data-example]')) {
    button.addEventListener('click', () => {
      const key = button.dataset.example
      const thread = button.closest('[data-thread]')
      if (answer[key]) {
        find('.brief', thread).textContent = button.textContent.trim()
        find('.reply p', thread).textContent = answer[key]
      }
      if (key === 'night') find('[data-room="rain"]').click()
      if (key === 'replace') {
        find('[data-cut="sunset"]').click()
        const recut = find('[data-recut]')
        if (recut.getAttribute('aria-pressed') !== 'true') recut.click()
        else {
          film.currentTime = 5
          film.play().catch(() => { film.controls = true })
        }
      } else if (key === 'midnight' || key === 'voice') {
        find('[data-cut="' + key + '"]').click()
        find('[data-watch]').click()
      } else if (project === 'pixel-farm' || project === 'cartoon-match') {
        if (!sessions.has(project)) loadGame(project)
        const session = sessions.get(project)
        if (session.ready) session.port.postMessage(key)
        else session.pending = key
      }
    })
  }
  film.addEventListener('cutchange', ({detail}) => {
    filename.textContent = find('b', detail.button).textContent + '.scut'
  })
  choose(project)
  openLink()
})()
