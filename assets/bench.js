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
    const query = search.value.trim().toLowerCase().split(/[,、]/).map(s=>s.trim()).filter(Boolean)
    let count = 0
    for (const item of folder().children) {
      const index = (item.textContent + ' ' + (item.dataset.keyword || '')).toLowerCase()
      const matches = !query.length || query.some(term=>index.includes(term))
      item.hidden = !matches && !playing
      item.toggleAttribute("data-dim",!matches && playing)
      if (matches) count++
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
      if (data !== 'ready' && messages[data]) {
        const panel = find('[data-thread="'+id+'"]')
        const button = find('[data-example="'+data+'"]',panel)
        find('.brief',panel).textContent = button.textContent.trim()
        find('.reply p',panel).textContent = messages[data]
        turn(panel,[[t('打开游戏试玩','Open game'),names[id]],[id==='pixel-farm' ? t('切换天气','Change weather') : t('试玩关卡','Play level'),button.textContent.trim()]])
      }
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
    setPlayer()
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
        const action = {
          close:t('调整构图','Frame product'), tall:t('调整构图','Reframe'), banner:t('调整构图','Reframe'),
          cup:t('打开模型','Open model'), plan:t('查看三视图','View plans'), night:t('切换光线','Change lighting'),
          replace:t('替换镜头','Replace clip'), midnight:t('切换剪辑','Switch cut'), voice:t('切换剪辑','Switch cut')
        }
        turn(thread,[
          [t('读取素材预览','Open preview'),find('.project-choose span').textContent],
          [action[key],key==='replace'?'00:06 – 00:10':button.dataset.short]
        ])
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
  // Guided run on the live workspace. The transcript is scripted. The project
  // filter, input images, layer handles and downloadable result are interactive.
  const reduced = matchMedia('(prefers-reduced-motion: reduce)')
  const play = find('[data-play-demo]')
  const take = find('[data-take]')
  const art = find('[data-pane="sky-post"]')
  const thread = find('[data-thread="sky-post"]')
  const cabinet = find('[data-cabinet="sky-post"]')
  const relay = document.querySelector('.relay')
  const stream = document.createElement('span')
  stream.className = 'agent-stream'
  stream.setAttribute('aria-hidden','true')
  let playing = false, paused = false, inView = false
  let elapsed = 0, frame = 0, at = 0, next = 0, lines = [], speaking
  const timer = find('small', find('.work-trace',thread))

  function tool(trace, name, output) {
    const item = document.createElement('li')
    const label = document.createElement('span')
    const result = document.createElement('small')
    label.textContent = name
    result.textContent = output
    item.append(label,result)
    find('ol',trace).append(item)
    return item
  }
  function log(panel, steps) {
    const trace = find('.work-trace', panel)
    if (!steps.length) { trace.hidden = true; trace.removeAttribute("data-busy"); return }
    trace.hidden = false
    trace.removeAttribute('data-busy')
    const details = find('details',trace)
    details.open = false
    find('ol',trace).replaceChildren()
    for (const [what, file] of steps) tool(trace, what, file)
    find('strong',trace).textContent = t('工作记录 · '+steps.length+' 步','Work log · '+steps.length+' steps')
    find('summary small',trace).textContent = t('展开','Show')
  }
  for (const trace of all('.work-trace')) {
    const details = find('details', trace)
    details.ontoggle = () => {
      if (!trace.hasAttribute('data-busy')) find('summary small',trace).textContent =
        details.open ? t('收起','Hide') : t('展开','Show')
    }
  }
  function stopStream() {
    if (!speaking) return
    cancelAnimationFrame(speaking.frame)
    const {reply} = speaking
    speaking.finishLog?.()
    stream.remove()
    find('p', reply).hidden = false
    reply.removeAttribute('aria-busy')
    speaking = null
  }
  function beginStream(panel) {
    stopStream()
    const reply = find('.reply',panel)
    reply.setAttribute('aria-busy','true')
    find('p',reply).hidden = true
    stream.textContent = ''
    reply.append(stream)
    speaking = {reply}
  }
  function sayLine(value, progress) {
    const text = value.slice(0,Math.ceil(value.length * Math.min(1,Math.max(0,progress))))
    if (stream.textContent !== text) stream.textContent = text
  }
  // Keep the complete answer in the edit history even if a second instruction
  // comes in while the first answer is being displayed.
  function turn(panel, steps) {
    if (panel.hidden) return log(panel,steps)
    stopStream()
    log(panel,steps)
    if (reduced.matches || !steps.length) return
    beginStream(panel)
    const reply = find('.reply p',panel).textContent
    const trace = find('.work-trace',panel)
    const title = find('strong',trace)
    const summary = title.textContent
    const rows = [...find('ol',trace).children]
    const duration = Math.min(2300,Math.max(1400,reply.length*t(56,26)))
    const start = performance.now()
    let current = -1
    function showStep(index) {
      if (index===current) return
      current = index
      title.textContent = steps[index]?.[0] || summary
      trace.toggleAttribute('data-acting',index<steps.length)
      rows.forEach((row,i)=>{
        row.hidden = i>index
        row.toggleAttribute('data-working',i===index)
      })
    }
    speaking.finishLog = ()=>showStep(steps.length)
    const tick = now => {
      const progress = (now-start)/duration
      showStep(Math.floor(progress*steps.length))
      if (progress >= 1 || panel.hidden) return stopStream()
      sayLine(reply,progress)
      speaking.frame = requestAnimationFrame(tick)
    }
    tick(start)
  }
  desk.addEventListener('postcard-edit',({detail}) => {
    if (speaking?.reply.closest('[data-thread]') === thread) stopStream()
    setPlayer()
    const task = detail.task
    const steps = {
      sky:[[t('查找素材','Find assets'),detail.sky],[t('替换背景','Replace background'),names['sky-post']]],
      pose:[[t('读取素材预览','Open asset'),detail.actor],[t('调整图层','Transform layer'),names['sky-post']]],
      game:[[t('读取素材预览','Open assets'),detail.actor+' + '+detail.sky],[t('制作 HTML 游戏','Build HTML game'),detail.file]],
      extra:[[t('修改收信目标','Edit goal'),detail.file]],
      breeze:[[t('调整信封动画','Edit motion'),detail.file]]
    }
    turn(thread, steps[task] || [])
  })
  function setPlayer() {
    const available = project === 'sky-post' && find('.playable').hidden
    play.hidden = !available
    take.hidden = !playing
    const active = playing && !paused
    const action = active ? 'pause' : playing ? 'resume' : 'replay'
    for (const el of play.children) el.hidden = el.dataset.symbol !== action
    play.title = active ? t('暂停演示','Pause demo') : playing ? t('继续演示','Resume demo') : t('播放制作过程','Play the walkthrough')
    play.setAttribute('aria-label',play.title)
    take.title = t('停止演示并接手编辑','Stop the demo and edit')
    desk.dataset.demo = !playing ? 'idle' : active ? 'running' : 'paused'
  }
  function clearStage() {
    delete desk.dataset.stage
    for (const item of cabinet.children) item.removeAttribute('data-chosen')
    for (const item of find('.inputs',thread).children) item.removeAttribute('data-pending')
    if (arranging) position(0)
    search.value = ''
    filter()
    timer.textContent = ''
  }
  let resumeText, arranging = false
  function release(complete) {
    if (!playing) return
    playing = false
    cancelAnimationFrame(frame)
    frame = 0
    stopStream()
    clearStage()
    log(thread,complete ? lines : [])
    if (complete) {
      desk.dispatchEvent(new Event('assembly'))
    } else {
      find('.brief',thread).textContent=resumeText.prompt
      find('.reply p',thread).textContent=resumeText.answer
    }
    setPlayer()
  }
  function interrupt(e) {
    // Touch scrolling over the project and synthetic actions from the same
    // command must leave its transcript running.
    if (!playing && !e.isTrusted) return
    if (e.target.closest('.demo-controls,.work-trace')) return
    if (!e.target.closest('button,a,input,canvas,[tabindex],.sprite,.layer-select')) return
    if (e.type==='pointerdown' && e.pointerType==='touch' && !e.target.closest('.sprite')) return
    if (playing && arranging && e.target.closest('.sprite,.layer-select')) {
      art.dispatchEvent(new Event('keep-puffin'))
      arranging=false
    }
    if (playing) release(false)
    stopStream()
  }
  // Capture before a button reads its current state. A real edit or project
  // switch must never be followed by a delayed step from the example.
  for (const node of [desk,relay]) {
    for (const type of ['pointerdown','keydown','click']) node.addEventListener(type,interrupt,true)
  }
  desk.addEventListener('focusin',e=>{
    if (playing && !e.target.closest('.demo-controls,.work-trace')) interrupt(e)
  })
  window.addEventListener('hashchange',()=>{release(false);stopStream();setPlayer()})
  take.onclick = () => {
    if (arranging) {
      art.dispatchEvent(new Event('keep-puffin'))
      arranging=false
    }
    release(false)
    view(project)
    find('.sprite.soar').focus({preventScroll:true})
  }
  function schedule() {
    const active = playing && !paused && inView && !document.hidden
    if (active && !frame) {
      at = performance.now()
      frame = requestAnimationFrame(run)
    } else if (!active && frame) {
      cancelAnimationFrame(frame)
      frame = 0
    }
  }
  new IntersectionObserver(([entry])=>{
    inView = entry.isIntersecting
    schedule()
  },{threshold:0}).observe(desk)
  document.addEventListener('visibilitychange',schedule)
  reduced.addEventListener('change',()=>{
    if (reduced.matches) {
      if (playing) { release(false);view(project) }
      stopStream()
    }
  })
  play.onclick = () => {
    if (!playing) start()
    else { paused = !paused; setPlayer(); schedule() }
  }

  function position(amount) {
    arranging = amount !== 0
    art.dispatchEvent(new CustomEvent('position-puffin',{detail:amount}))
  }
  let script = [], speech
  function run(now) {
    frame = 0
    elapsed += Math.min(100,now-at)
    at = now
    while(next<script.length && elapsed>=script[next][0]) {
      const [time,action] = script[next++]
      action(time)
      if (!playing) return
    }
    if (speech) sayLine(speech.message,(elapsed-speech.start)/speech.duration)
    const seconds = Math.floor(elapsed/1000)
    if (elapsed<10050 && timer.dataset.seconds !== String(seconds)) {
      timer.dataset.seconds = seconds
      timer.textContent = seconds + t(' 秒','s')
    }
    if (desk.dataset.stage === 'place') {
      const u = Math.min(1,(elapsed-6150)/1250)
      position((1-u)**3)
    }
    frame = requestAnimationFrame(run)
  }
  function start() {
    if (project!=='sky-post' || !find('.playable').hidden || desk.hasAttribute('aria-busy')) return
    showPicker(false)
    const prompt = find('.brief',thread)
    const answer = find('.reply p',thread)
    resumeText = { prompt:prompt.textContent, answer:answer.textContent }
    playing = true
    paused = false
    elapsed = next = 0
    lines = []
    delete timer.dataset.seconds
    setPlayer()
    const input = [...find('.inputs',thread).children]
    const inputNames = input.map(img=>new URL(img.src).pathname.replace('-mini.','.'))
    const selected = inputNames.map(name=>[...cabinet.children].find(a=>new URL(a.href).pathname===name))
    const keys = selected.map(a=>a.dataset.keyword)
    const combined = keys.join(t('、',', '))
    const trace = find('.work-trace',thread)
    const list = find('ol',trace)
    prompt.textContent=t('用海鹦和灯塔做张明信片，留好图层。','Make a postcard with the puffin and lighthouse. Keep the layers.')
    const final = t('做好了。拖动海鹦试试，或导出 7 层 PSD 接着改。','Ready. Move the puffin yourself or download the seven-layer PSD.')
    beginStream(thread)
    for (const img of input) img.setAttribute('data-pending','')
    trace.hidden = false
    trace.setAttribute('data-busy','')
    find('strong',trace).textContent=t('正在调用工具','Calling tools')
    find('details',trace).open=true
    list.replaceChildren()
    function done() { list.lastElementChild?.removeAttribute('data-working') }
    function work(name, output) {
      done()
      lines.push([name,output])
      trace.hidden=false
      tool(trace,name,output).setAttribute('data-working','')
    }
    function say(start,message,duration) { speech={start,message,duration} }
    const mark = index => {
      selected[index].setAttribute('data-chosen','')
      input[index].removeAttribute('data-pending')
    }
    const stage = key => {desk.dataset.stage=key}
    view('library')
    search.value=''
    filter()
    find('[data-pane=library]').scrollTop = 0
    stage('library')
    speech=null
    script=[
      [0, time=>say(time,t('我先在项目里找海鹦、灯塔和云朵。','I’ll look for the puffin, lighthouse and cloud.'),1650)],
      [0, ()=>work(t('查找素材','Find assets'),find('.project-choose span').textContent)],
      [950, ()=>{search.value=keys[0];filter()}],
      [1430, ()=>{search.value=keys.slice(0,2).join(t('、',', '));filter()}],
      [1900, ()=>{search.value=combined;filter()}],
      [2240, ()=>{work(t('读取素材预览','Open assets'),t('3 份原图','3 originals'));mark(0)}],
      [2630, ()=>mark(1)],
      [3030, ()=>mark(2)],
      [3400, time=>say(time,t('我把灯塔放在左下，给海鹦留出飞行的空间。','I’ll leave room above the lighthouse for the puffin.'),2000)],
      [4010, ()=>{
        search.value=''
        filter()
        stage('coast')
        view('sky-post')
        work(t('建立分层稿','Build layers'),names['sky-post'])
      }],
      [4750, ()=>stage('cloud')],
      [5350, ()=>{stage('bird');position(1)}],
      [6150, ()=>{stage('place');work(t('调整图层','Position layer'),t('海鹦阿岚','Puffin'))}],
      [7810, time=>{
        done()
        stage('finish')
        say(time,t('加上题字和邮戳。角色、背景和云朵都能单独改。','The title and postmark go on separate layers.'),2000)
      }],
      [10050,time=>{
        stage('ready')
        log(thread,lines)
        say(time,final,2050)
      }],
      [12400,()=>{answer.textContent=final;release(true)}]
    ]
    schedule()
  }

  choose(project)
  openLink()
  if (!reduced.matches && (!location.hash || location.hash === "#workspace")) start()
})()
