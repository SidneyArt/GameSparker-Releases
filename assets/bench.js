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
    let override, resume, comparison
    let readSky
    if (farm) {
      const original = climate
      climate = ms => ({ ...original(ms), ...override })
      readSky = () => {
        const {night,warm,cloud,rain,snow} = climate(clock)
        const tag = Object.keys(weather).find(key=>weather[key] === override)
        const name = tag || (snow>.3?'snow':rain>.3?'rain':cloud>.28?'cloud':
          warm>.3 && timeOfDay(clock)>12?'dusk':night>.5?'night':'clear')
        return {name, state:{night,warm,cloud,rain,snow}, plots:plots.length, planted:plots.filter(p=>p.crop).length}
      }
    }
    function setup(event) {
      if (event.source !== parent || event.data !== 'open-demo') return
      removeEventListener('message', setup)
      const port = event.ports[0]
      const look = () => farm ? readSky() : {level,score,target:orders[level].target}
      const report = (action,before) => port.postMessage({action,before,after:look()})
      for (const type of ['pointerdown','keydown']) addEventListener(type,()=>port.postMessage({action:'interact'}),true)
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
        } else if (farm && (data==='before' || data==='after') && comparison) {
          override = comparison[data]
          report(data)
        } else if (farm && Object.hasOwn(weather, data)) {
          const before=look()
          override=weather[data]
          comparison={before:before.state,after:override}
          startPlay()
          report(data,before)
        } else if (!farm && ['move','order','restart'].includes(data)) {
          if (busy) return report('busy')
          const before=look()
          level = data === 'order' ? 1 : 0
          reset()
          if (data === 'move') await attemptSwap(1, 1 + size)
          report(data,before)
        }
      }
      report('ready')
    }
    addEventListener('message', setup)
  }
  const sessions = new Map()
  const weatherNames = {
    dusk:t('黄昏','Dusk'), clear:t('晴天','Clear'), rain:t('小雨','Rain'),
    snow:t('雪天','Snow'), cloud:t('多云','Cloudy'), night:t('夜晚','Night')
  }
  function gameSession(id,box,session,note) {
    const {port}=session
    const panel=find('[data-thread="'+id+'"]')
    const farm=id==='pixel-farm'
    const skyName=state=>weatherNames[state.name]
    const levelName=state=>t('第 '+(state.level+1)+' 关','Level '+(state.level+1))
    const goal=state=>state.level===0?t(state.target+' 分',state.target+' points'):
      state.target+t(state.level===1?' 颗爱心':' 颗星星',state.level===1?' hearts':' stars')
    const compare=find('.weather-compare',box)
    if (farm) {
      for (const button of compare.children) button.onclick=()=>port.postMessage(button.dataset.weatherView)
    }
    function select(which) {
      for (const button of compare.children) pressed(button,button.dataset.weatherView===which)
    }
    port.onmessage = ({data:{action,before,after}}) => {
      if (action==='interact') {
        if (!box.hidden) cancelRead()
        return
      }
      if (action==='busy') {
        note.textContent=t('消除中，请稍后再试','Wait for the board to settle and try again')
        return
      }
      session.state=after
      if (action==='ready') {
        session.ready=true
        note.textContent=t('点画面试玩，或试试一条指令','Play or try a prompt')
        if (session.pending) port.postMessage(session.pending)
        else if (reading?.panel!==panel) log(panel,[
          [t('打开预览','Open preview'),names[id]],
          farm?[t('读取天气','Read weather'),skyName(after)]:[levelName(after),goal(after)]
        ])
        if (box.hidden) port.postMessage('hide')
        return
      }
      if (action==='before' || action==='after') {
        select(action)
        return
      }
      const question=find('[data-example="'+action+'"]',panel)
      if (!question) return
      find('.brief',panel).textContent=question.textContent.trim()
      let steps, answer
      if (farm) {
        const was=skyName(before),now=skyName(after)
        steps=[
          [t('读取农田','Inspect plots'),t(before.plots+' 个地块',before.plots+' plots')],
          [t('切换天气','Set weather'),was,now],
          [t('核对作物','Check crops'),t(after.planted?'保留 '+after.planted+' 块作物':'没有种植',after.planted?after.planted+' planted':'Empty fields')]
        ]
        compare.hidden=was===now
        compare.children[0].textContent=t('之前','Before')+' · '+was
        compare.children[1].textContent=t('现在','After')+' · '+now
        select('after')
        note.hidden=!compare.hidden
        const status={
          dusk:t('已切到黄昏光线','Dusk lighting'),
          clear:t('已恢复晴天','Clear skies'),
          rain:t('已加上小雨','Rain on')
        }[action]
        note.textContent=status
        answer=was===now?t('已经是'+now+'了，农场可以继续玩。','The weather is already set to '+now.toLowerCase()+'.'):
          status+t('。可以在画面下方切回原来的天气。','. Use the controls below the game to compare the two looks.')
      } else {
        steps=[
          [t('载入关卡','Load level'),levelName(before),levelName(after)],
          [t('过关目标','Goal'),goal(before),goal(after)]
        ]
        if (action==='move') {
          steps.push([t('蓝糖下移一格','Move blue down'),t('0 分','0 pts'),t(after.score+' 分',after.score+' pts')])
        }
        answer=action==='move'?t('第一排的三颗星消掉了，试试下一步。','Three stars cleared. Your turn.'):
          action==='order'?t('新目标是收集 9 颗爱心。','Collect nine hearts to win.'):t('已重置第一关。','Level one reset.')
        note.textContent=answer
      }
      find('.reply p',panel).textContent=answer
      turn(panel,steps)
    }
  }

  async function loadGame(id) {
    const box = find('[data-pane="' + id + '"]')
    const frame = find('iframe', box)
    const note = find('[role=status]', box)
    const channel = new MessageChannel()
    const port = channel.port1
    const session = { port }
    sessions.set(id, session)
    gameSession(id,box,session,note)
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
        else if (!active && session) delete session.pending
      }
      el.hidden = !active
    }
    pressed(files, key === 'library')
    pressed(current, key === project)
    pressed(extra, key === extras[project]?.[0])
    if (key === 'library') filter()
  }
  function choose(id, target = id) {
    cancelRead()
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
    const panel=find('[data-thread="'+id+'"]')
    if (!panel.dataset.inspected && !['pixel-farm','cartoon-match','sky-post'].includes(id)) {
      panel.dataset.inspected='true'
      const details={
        'yuzu-campaign':[t('画幅','Format'),artboard()],
        'tide-radio':[t('剪辑时长','Duration'),'00:24'],
        'realistic-interior':[t('单件模型','Objects'),String(all('[data-object]').length)]
      }
      log(panel,[[t('打开预览','Open preview'),filename.textContent],details[id]])
    }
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
  find('.open-board').onclick = () => {
    if (desk.classList.contains('expanded')) toggleSize()
  }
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
  // Read the visible document first. A manual change, a different project or
  // another prompt cancels this phase before it can touch the document.
  let reading
  function cancelRead() {
    if (!reading) return
    const {timeout,panel,question,previous,trace,old,point,command}=reading
    reading=null
    clearTimeout(timeout)
    point?.removeAttribute('data-inspecting')
    command.removeAttribute('data-pending-command')
    find('.brief',panel).textContent=question
    stopStream()
    trace.replaceWith(old)
    panel.removeAttribute('data-reading')
    find('.exchange',panel).scrollTop=previous
  }
  const activeName=selector=>find(selector+'[aria-pressed=true]')?.textContent.trim()
  const artboard=()=>activeName('#editions [data-format]')
  const composition=()=>activeName('#editions [data-composition]')
  const lighting=()=>activeName('[data-room]')
  function firstStep(key) {
    const filename=names[project]
    const read=t('读取文件','Read file')
    if (project==='pixel-farm') return [t('读取场景','Read scene'),filename,'.sandbox:not([hidden])',t('先看农场当前的光线和作物。','Checking the light and crops on this farm.')]
    if (project==='cartoon-match') return [t('读取棋盘','Read board'),filename,'.sandbox:not([hidden])',t('先检查当前关卡的目标。','Checking the current level and goal.')]
    if (project==='yuzu-campaign') return [t('读取图层','Read layers'),artboard()+' · '+composition(),'.proof-surface',t('沿用人物、商品和题字，重新安排位置。','I’ll reframe the existing portrait, product and lettering.')]
    if (project==='realistic-interior') return [t('检查场景','Inspect scene'),filename,key==='night'?'.room-image':'[data-object="'+(key==='cup'?'cup':'sofa')+'"]',key==='night'?t('我来载入工作室的雨夜画面。','I’ll preview the studio on a rainy night.'):t('从场景里找出对应的单件。','Looking up the individual object.')]
    if (project==='tide-radio') return [t('读取时间线','Read timeline'),filename,'.tracks', key==='replace'?t('选中第 6 至 10 秒，保留音轨。','Selecting 00:06–00:10. I’ll keep the audio.'):t('查看项目里的其他剪辑版本。','Finding alternate cuts in the project.')]
    if (key==='sky') return [t('定位背景层','Find background'),find('[data-sky][aria-pressed=true]').getAttribute('aria-label'),'.skies',t('我只换背景，保留刚才的构图。','I’ll keep your layout and change just the sky.')]
    if (key==='pose') return [t('定位角色层','Find character'),t('海鹦阿岚','Puffin'),'.sprite.soar',t('我来调整海鹦的姿势和位置。','Adjusting the puffin’s pose and position.')]
    return [read,filename,key==='game'?'.print-area':'.playable',key==='game'?t('取出角色和背景，用在新游戏里。','Reusing the character and background for the game.'):t('查看收信规则。','Checking the game rules.')]
  }
  function commandPreview(command) {
    cancelRead()
    if (desk.hasAttribute('aria-busy')) return
    const panel=command.closest('[data-thread]')
    if (panel.hidden) return
    const key=command.dataset.example || command.dataset.request || (command.hasAttribute('data-extra')?'extra':'breeze')
    const before={size:artboard(),layout:composition(),light:lighting(),cut:names['tide-radio']}
    const apply=()=>command.dispatchEvent(new CustomEvent('demo-apply',{detail:before}))
    if (reduced.matches) return apply()
    const [name,value,selector,statement]=firstStep(key)
    const point=find(selector)
    const prompt=find('.brief',panel)
    const question=prompt.textContent
    const previous=find('.exchange',panel).scrollTop
    const old=find('.work-trace',panel)
    const trace=old.cloneNode(true)
    old.replaceWith(trace)
    panel.setAttribute('data-reading','')
    prompt.textContent=command.textContent.trim()
    log(panel,[[name,value]])
    trace.setAttribute('data-acting','')
    find('strong',trace).textContent=t('正在读取','Inspecting')
    find('li',trace).setAttribute('data-working','')
    point?.setAttribute('data-inspecting','')
    command.setAttribute('data-pending-command','')
    beginStream(panel)
    const time=performance.now()
    function tick(now) {
      sayLine(statement,(now-time)/740)
      if (speaking && now-time<740) speaking.frame=requestAnimationFrame(tick)
    }
    speaking.frame=requestAnimationFrame(tick)
    const timeout=setTimeout(()=>{
      cancelRead()
      if (panel.hidden || !command.isConnected || desk.hasAttribute('aria-busy')) return
      apply()
    },1050)
    reading={timeout,panel,question,previous,trace,old,point,command}
  }
  for (const b of all('.followups button:not([data-undo])')) {
    b.addEventListener('click',()=>commandPreview(b))
  }
  // Record the actual editor settings after their normal handlers have run.
  function results(key,before) {
    if (['close','tall','banner'].includes(key)) return [
      [t('画幅','Format'),before.size,artboard()],
      [t('构图','Layout'),before.layout,composition()],
      [t('分层源稿','Layered file'),names['yuzu-campaign']]]
    if (key==='night') return [[t('读取场景','Read scene'),names['realistic-interior']],[t('场景光线','Lighting'),before.light,lighting()]]
    if (key==='cup' || key==='plan') return [[t('定位单件','Locate object'),key==='cup'?t('咖啡杯','Cup'):t('沙发','Sofa')],
      key==='cup'?[t('打开模型','Open model'),'GLB']:[t('视图','Views'),t('正面 · 右侧 · 俯视','Front · Right · Top')]]
    if (key==='replace') return [
      [t('选中画面','Select range'),'00:06 – 00:10'],
      [t('替换镜头','Replace shot'),t('原镜头','Original'),t('窗边特写','Close-up')],
      [t('保留音轨','Keep audio'),'00:00 – 00:24']]
    return [[t('切换剪辑','Switch cut'),before.cut.replace(/\.scut$/,''),filename.textContent.replace(/\.scut$/,'')],
      [t('配乐','Sound'),key==='voice'?t('钢琴与独白','Piano & voice'):t('低频电流声','Radio hum')]]
  }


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
    button.addEventListener('demo-apply', ({detail}) => {
      const key = button.dataset.example
      const thread = button.closest('[data-thread]')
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
      if (answer[key]) {
        find('.brief', thread).textContent = button.textContent.trim()
        find('.reply p', thread).textContent = answer[key]
        turn(thread,results(key,detail))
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

  function tool(trace, name, output, nextValue) {
    const item = document.createElement('li')
    const label = document.createElement('span')
    const result = document.createElement('small')
    label.textContent = name
    if (nextValue != null && output!==nextValue) {
      const value=document.createElement('b')
      value.textContent=nextValue
      result.append(output+' → ',value)
      item.setAttribute('data-change','')
    } else result.textContent = output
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
    details.open = true
    find('.exchange',panel).scrollTop=0
    find('ol',trace).replaceChildren()
    for (const step of steps) tool(trace,...step)
    find('strong',trace).textContent = t('工作记录 · '+steps.length+' 步','Work log · '+steps.length+' steps')
    find('summary small',trace).textContent = t('收起','Hide')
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
  desk.addEventListener('campaign-open',({detail:{fixed,name,layout}})=>{
    if (project!=='yuzu-campaign') return
    const panel=find('[data-thread="yuzu-campaign"]')
    find('.brief',panel).textContent=t('打开组图里的'+name+'。','Open the '+name.toLowerCase()+' from this set.')
    find('.reply p',panel).textContent=fixed
      ? t('这张已锁定。可以查看图层，试排不会改到定稿。','This one is locked. Inspect the layers or try a layout without changing the approved art.')
      : t('可以单独换构图。选好后点“采用此构图”，另外三张会保留。','Pick a composition and choose “Use layout” to change just this size.')
    turn(panel,[[t('打开分层稿','Open PSD'),name],[t('当前构图','Layout'),layout]])
  })

  desk.addEventListener('postcard-edit',({detail}) => {
    cancelRead()
    if (speaking?.reply.closest('[data-thread]') === thread) stopStream()
    setPlayer()
    const task = detail.task
    const steps = {
      sky:[[t('打开源稿','Open file'),names['sky-post']],[t('背景层','Background'),detail.fromSky,detail.sky]],
      pose:[[t('定位角色','Find layer'),detail.actor],[t('动作','Pose'),detail.fromPose,detail.pose]],
      game:[[t('复用素材','Reuse assets'),detail.actor+' + '+detail.sky],[t('生成游戏','Build game'),detail.file]],
      extra:[[t('读取规则','Read rules'),detail.file],[t('收信目标','Letters'),detail.count===5?'3':'5',String(detail.count)]],
      breeze:[[t('读取规则','Read rules'),detail.file],[t('信封位置','Motion'),detail.wind?t('固定','Fixed'):t('随风','Drift'),detail.wind?t('随风','Drift'):t('固定','Fixed')]]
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
    if (reading && e.isTrusted) cancelRead()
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
  window.addEventListener('hashchange',()=>{cancelRead();release(false);stopStream();setPlayer()})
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
      cancelRead()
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
