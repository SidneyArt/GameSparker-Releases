// Interactive examples use published project assets. Changes stay in this document.
(() => {
  'use strict'
  const chinese = document.documentElement.lang.startsWith('zh')
  const t = (zh, en) => chinese ? zh : en
  const reduced = matchMedia('(prefers-reduced-motion: reduce)')
  const saveData = !!navigator.connection?.saveData
  const $ = (root, selector) => root.querySelector(selector)
  const list = (root, selector) => Array.from(root.querySelectorAll(selector))
  const pressed = (el, value) => el.setAttribute('aria-pressed', String(value))
  const current = (items, target) => items.forEach(item => pressed(item, item === target))
  // Each tour owns one clock. Dropping out of view pauses the clock, while
  // interacting cancels all pending steps and leaves the current state intact.
  function tour(root, steps, leave = () => {}, progress) {
    const play = $(root, '[data-tour-run]')
    const label = $(play,'[data-tour-label]')
    let mode = 'ready', index = 0, visible = false, previous, time = 0, raf = 0
    function draw(state) {
      mode = state
      play.dataset.flow = mode
      const caption = {
        ready:t('播放演示','Play demo'), playing:t('暂停演示','Pause demo'),
        paused:t('继续演示','Resume'), ended:t('重播演示','Replay')
      }[state]
      label.textContent = caption
      play.setAttribute('aria-label', caption)
    }
    function tick(now) {
      raf = 0
      time += Math.min(now - previous, 120)
      previous = now
      while (index < steps.length && time >= steps[index][0]) {
        const fn = steps[index++][1]
        fn()
        if (mode !== 'playing') return
      }
      progress?.(time)
      if (index === steps.length) { draw('ended'); return }
      raf = requestAnimationFrame(tick)
    }
    function schedule() {
      cancelAnimationFrame(raf)
      raf = 0
      if (!visible || document.hidden) return
      if (mode === 'ready' && !reduced.matches && !saveData) draw('playing')
      if (mode === 'playing') {
        previous = performance.now()
        raf = requestAnimationFrame(tick)
      }
    }
    function takeover(event) {
      if (event && play.contains(event.target)) return
      if (event?.type==='pointerdown' && event.pointerType==='touch' && !event.target.closest('button,input,a,canvas')) return
      if (mode === 'ended') return
      draw('ended')
      schedule()
      leave()
    }
    for (const type of ['pointerdown','keydown','input','change','focusin','drop','paste','click']) {
      root.addEventListener(type,takeover,true)
    }
    const observer = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting
      schedule()
    },{rootMargin:'-95px 0px -95px 0px'})
    observer.observe(root)
    document.addEventListener('visibilitychange',schedule)
    reduced.addEventListener('change',()=>{ if (reduced.matches) takeover() })
    play.addEventListener('click',()=>{
      if (mode === 'playing') draw('paused')
      else {
        if (mode !== 'paused') index = time = 0
        draw('playing')
        visible = true
      }
      schedule()
    })
    draw('ready')
  }

  function catalogue(root) {
    const get = selector => $(root,selector)
    const many = selector => list(root,selector)
    const cards = many('[data-art-id]')
    const progress = get('.dam-action-note')
    const query = get('[data-dam-q]')
    const input = get('[data-dam-tag]')
    const folders = many('[data-dam-dir]')
    const colors = many('[data-dam-col]')
    const formats = many('[data-dam-ext]')
    const submit = get('[data-dam-form] [type=submit]')
    const undo = get('[data-dam-undo]')
    const pageBar = get('.dam-pages')
    const status = get('.dam-state')
    const all = get('[data-dam-select]')
    const tags = get('.dam-tags')
    const id = el => el.dataset.artId
    const equipment = input.defaultValue
    const mobile = matchMedia('(max-width:680px)')
    const selected = new Set(), stars = new Set(), history = []
    const groups = new Map()
    let scope = 'all', color = '', format = '', tag = '', page = 0, filtered = []
    const applies = (el, key) => key === 'all' || (key === 'stars' ? stars.has(el) : el.dataset.catalogue === key)
    function addTag(key, items) {
      if (!groups.has(key)) {
        groups.set(key, new Set())
        const button = document.createElement('button')
        button.type = 'button'
        button.dataset.tagFilter = key
        button.append(get('.dam-actions label svg').cloneNode(true), document.createElement('span'), document.createElement('small'))
        button.querySelector('span').textContent = key
        button.title = key
        button.addEventListener('click',()=>filter('tag',key))
        tags.prepend(button)
      }
      for (const item of items) groups.get(key).add(item)
    }
    const find = key => cards.find(card => id(card) === key)
    addTag(t('飞行动作','Flight'),[find('flight'),find('dive')])
    addTag(t('绘本插画','Book art'),[find('story'),find('grandpa')])
    function clear() {
      query.value = ''
      page = 0
      scope = 'all'
      format = color = tag = ''
      selected.clear()
    }
    function refresh(message='') {
      const text = query.value.trim().toLowerCase()
      const labels = new Map(cards.map(card=>[card,[]]))
      for (const [key,items] of groups) for (const card of items) labels.get(card).push(key)
      filtered = cards.filter(el =>
        applies(el,scope) && (!color || el.dataset.tones.split(' ').includes(color)) &&
        (!format || el.dataset.filetype === format) &&
        (!tag || groups.get(tag)?.has(el)) &&
        (!text || [$(el,'b').textContent,el.dataset.filetype,...labels.get(el)].some(name=>name.toLowerCase().includes(text))))
      const pageSize = mobile.matches ? 9 : 10
      const total = Math.max(1, Math.ceil(filtered.length / pageSize))
      page = Math.min(page,total-1)
      const visible = new Set(filtered.slice(page*pageSize,(page+1)*pageSize))
      pageBar.hidden = total < 2
      get('.dam-pages span').textContent = (page+1) + ' / ' + total
      get('[data-dam-prev]').disabled = !page
      get('[data-dam-next]').disabled = page+1 === total
      for (const card of cards) {
        card.hidden = !visible.has(card)
        if (!filtered.includes(card)) selected.delete(card)
        pressed($(card,'[data-dam-mark]'),selected.has(card))
        pressed($(card,'.dam-star'),stars.has(card))
        const badge = $(card,'.dam-tagged')
        badge.hidden = !labels.get(card).length
        badge.title = labels.get(card).join(', ')
      }
      for (const dir of folders) {
        const key = dir.dataset.damDir
        pressed(dir,scope === key && !tag)
        $(dir,'small').textContent = cards.filter(card=>applies(card,key)).length
      }
      for (const dir of many('[data-tag-filter]')) {
        const key = dir.dataset.tagFilter
        pressed(dir,tag===key)
        $(dir,'small').textContent = groups.get(key).size
      }
      current(colors,colors.find(b=>b.dataset.damCol===color))
      current(formats,formats.find(b=>b.dataset.damExt===format))
      const n = filtered.length, count = selected.size
      get('.dam-no').hidden = !!n
      get('[data-dam-count]').textContent = t(n+' 份素材',n+(n===1?' asset':' assets'))
      updateOptions()
      for (const b of many('[data-dam-all]')) b.disabled = !tag && !color && !format && !text && scope === 'all'
      all.hidden = !n
      all.textContent = count===n ? t('取消选择','Deselect all') : t('全选','Select all')
      undo.disabled = !history.length
      get('[data-to-agent]').disabled = !count
      submit.disabled = !count || !input.value.trim()
      status.textContent = message || (count ? t('已选 '+count+' 份素材',count+' selected') : tag ? t('标签「'+tag+'」 · '+n+' 份素材',tag+' · '+n+(n===1?' asset':' assets')) : t('选择素材，批量添加标签','Select assets to tag together'))
      progress.textContent = message || (count ? t('已选 '+count+' 份素材',count+' selected') : format ? t('按格式筛选 · ','Format · ')+format.toUpperCase() : '')
      root.dataset.selection = count
    }
    function filter(kind,value) {
      page=0
      if (kind==='tag') {
        const active=tag===value
        clear()
        if (!active) tag=value
      }
      if (kind==='dir') { scope=value;tag='' }
      if (kind==='color') color=color===value ? '' : value
      if (kind==='format') format=format===value ? '' : value
      refresh()
    }
    function applyTag(name) {
      if (!name || !selected.size) return
      const added = [...selected].filter(item=>!groups.get(name)?.has(item))
      if (!added.length) return refresh(t('所选素材已有此标签','All selected assets already have this tag'))
      history.push({name,added})
      addTag(name,added)
      const count = added.length
      const chosen = [...selected]
      clear()
      chosen.forEach(card=>selected.add(card))
      refresh(t('已为 '+count+' 份素材添加「'+name+'」',count+' tagged “'+name+'”'))
      progress.textContent=t('已标记 · ','Tagged · ')+name
    }
    for (const dir of folders) dir.onclick=()=>filter('dir',dir.dataset.damDir)
    for (const b of colors) b.onclick=()=>filter('color',b.dataset.damCol)
    for (const b of formats) b.onclick=()=>filter('format',b.dataset.damExt)
    for (const el of cards) bindCard(el)
    function bindCard(el) {
      for (const [selector,group] of [['[data-dam-mark]',selected],['.dam-star',stars]]) {
        $(el,selector).onclick=()=>{
          if (group.has(el)) group.delete(el)
          else group.add(el)
          refresh()
        }
      }
    }
    for (const b of many('[data-dam-all],[data-dam-clear]')) b.onclick=()=>{ clear(); refresh() }
    query.oninput=()=>{page=0;refresh()}
    input.oninput=()=>{submit.disabled=!selected.size || !input.value.trim()}
    all.onclick=()=>{
      if (selected.size===filtered.length) selected.clear()
      else for(const card of filtered) selected.add(card)
      refresh()
    }
    get('[data-dam-prev]').onclick=()=>{page--;refresh()}
    get('[data-dam-next]').onclick=()=>{page++;refresh()}
    get('[data-dam-form]').onsubmit=event=>{
      event.preventDefault()
      applyTag(input.value.trim())
    }
    undo.onclick=()=>{
      const action=history.pop()
      if (!action) return
      const group=groups.get(action.name)
      for (const el of action.added) group.delete(el)
      if (!group.size) {
        groups.delete(action.name)
        many('[data-tag-filter]').find(el=>el.dataset.tagFilter===action.name).remove()
        if (tag===action.name) tag=''
      }
      refresh(t('已撤销添加「'+action.name+'」','Undid tag “'+action.name+'”'))
    }
    const facets=get('[data-facets]')
    function updateOptions(){
      const choices=[...folders,...many('[data-tag-filter]')].filter(el=>!el.hidden)
      const options=choices.map(el=>{
        const value=el.dataset.damDir || 'tag-'+el.dataset.tagFilter
        return new Option($(el,'span').textContent+'  ('+$(el,'small').textContent+')',
          value,false,el.getAttribute('aria-pressed')==='true')
      })
      facets.replaceChildren(...options)
    }
    facets.onchange=()=>{
      const value=facets.value
      if (value.startsWith('tag-')) filter('tag',value.slice(4))
      else filter('dir',value)
    }
    // Browsing a second project is isolated from the working selection.
    // Only explicit confirmation creates a separate preview copy.
    const picker=get('.source-dialog')
    const sourceOptions=many('[data-dam-source]')
    const sourceProject=get('[data-source-project]')
    let picked, serial=0
    function preview(button) {
      picked=button
      current(sourceOptions,button)
      get('[data-source-name]').textContent=$(button,'span').textContent+'.'+button.dataset.filetype
      get('[data-source-image]').src=$(button,'img').src
      get('[data-source-image]').alt=$(button,'span').textContent
    }
    for(const source of sourceOptions) source.onclick=()=>preview(source)
    sourceProject.onchange=()=>{
      for(const source of sourceOptions) source.hidden=source.dataset.sourceGroup!==sourceProject.value
      preview(sourceOptions.find(el=>!el.hidden))
    }
    get('[data-bring]').onclick=()=>{
      if(!picked) sourceProject.onchange()
      picker.showModal()
    }
    get('[data-leave-source]').onclick=()=>picker.close()
    picker.addEventListener('click',event=>{
      if(event.target!==picker) return
      const r=picker.getBoundingClientRect()
      if (event.clientX<r.left || event.clientX>r.right ||event.clientY<r.top || event.clientY>r.bottom) picker.close()
    })
    get('[data-dam-copy]').onclick=()=>{
      const title=$(picked,'span').textContent
      const names=new Set(cards.map(el=>$(el,'b').textContent))
      let n=2,name=title
      while(names.has(name)) name=title+' ('+(n++)+')'
      const card=find('flight').cloneNode(true)
      card.hidden=false
      card.dataset.artId='import-'+(++serial)
      card.dataset.filetype=picked.dataset.filetype
      card.dataset.catalogue='borrow'
      card.dataset.tones=picked.dataset.tones
      $(card,'b').textContent=name
      $(card,'img').src=$(picked,'img').src
      $(card,'.dam-star').setAttribute('aria-label',t('收藏','Favorite ')+name)
      $(card,'small').textContent=card.dataset.filetype==='png'?'PNG':'WebP'
      $(card,'[data-dam-mark]').title=name+'.'+card.dataset.filetype
      $(card,'[data-dam-mark]').setAttribute('aria-label',$(card,'[data-dam-mark]').title)
      bindCard(card)
      cards.unshift(card)
      get('.dam-thumbs').prepend(card)
      get('[data-dam-dir="borrow"]').hidden=false
      sheet.home()
      picker.close()
      page=0
      scope='all'
      tag=format=color=query.value=''
      selected.add(card)
      refresh(t('已复制「'+name+'」，共选中 '+selected.size+' 份','Copied '+name+' · '+selected.size+' selected'))
    }

    mobile.addEventListener('change',()=>{page=0;refresh()})
    refresh()
    const select = key => {
      selected.add(find(key))
      refresh()
    }
    const sheet=contactSheet(root,selected)
    tour(root,[
      [0,()=>{sheet.home();clear();input.value=equipment;refresh(t('在所有文件夹中筛选 PNG','Filter PNGs across all folders'));progress.textContent=t('筛选 PNG 素材','Find PNGs')}],
      [1160,()=>filter('format','png')],
      [1500,()=>select('flight')],
      [1810,()=>select('letter')],
      [2120,()=>select('pouch')],
      [2430,()=>select('scarf')],
      [3180,()=>applyTag(equipment)],
      [4420,()=>sheet.start(true)],
      [4730,()=>sheet.phaseAt(1)],
      [5210,()=>sheet.phaseAt(2)],
      [5820,sheet.finish]
    ],sheet.finish,time=>{if (time>=4420 && time<5210) sheet.type(time-4420)})
  }

  // Rasterize each thumbnail independently and keep names on a separate
  // layer. The download and the visible proof use the same canvas stack.
  function contactSheet(root, selected) {
    const get=selector=>$(root,selector)
    const browse=get('.dam-shelf')
    const panel=get('.dam-folio')
    const libTab=get('[data-shelf-tab]')
    const docTab=get('[data-sheet-tab]')
    const proof=get('.dam-paper canvas')
    const brief=get('.dam-result')
    const steps=list(panel,'.dam-trace li')
    const tone=get('[data-sheet-color]')
    const captions=get('[data-sheet-names]')
    const controls=list(panel,'.proof-controls button')
    const thumbs=get('.dam-sources')
    const w=proof.width, h=proof.height
    const instruction=get('.dam-request')
    const defaultPrompt=instruction.textContent
    let prompt=defaultPrompt
    let drawing, sources=[], revision=0, dark=false, names=true, phase=0
    let task=0, pending=false
    const paused=()=>{clearTimeout(task);task=0}
    const lock=flag=>controls.forEach(b=>b.disabled=flag)
    function page(active) {
      browse.hidden=active
      panel.hidden=!active
      root.dataset.area=active?'sheet':'files'
      get('.dam-top label').hidden=active
      docTab.hidden=!sources.length
      pressed(docTab,active)
      pressed(libTab,!active)
    }
    function createDoc() {
      const children=[]
      function plane(name,left,top,width,height,paint) {
        const canvas=document.createElement('canvas')
        canvas.width=width
        canvas.height=height
        paint(canvas.getContext('2d'))
        children.push({name,left,top,canvas})
      }
      const n=sources.length
      const cols=n<=3?n:n<=6?3:n<=8?4:n<=9?3:5
      const rows=Math.ceil(n/cols)
      const feature=n===4
      const gap=32, colWidth=(w-152-(cols-1)*gap)/cols
      const height=(h-263)/rows
      const ink=dark?'#ffedc6':'#16375a'
      const orange=dark?'#ffa477':'#bd4123'
      const soft=dark?'#bbcfdf':'#556879'
      const legend=rows>2?36:54
      const positions=sources.map((item,i)=>{
        if(feature) {
          const ratio=Math.min((i?216:788)/item.image.naturalWidth,(i?208:612)/item.image.naturalHeight)
          const width=Math.round(ratio*item.image.naturalWidth), bh=Math.round(ratio*item.image.naturalHeight)
          const cx=i?1090:497,cy=i?305+(i-1)*248:503
          return {cx,cy,left:Math.round(cx-width/2),top:Math.round(cy-bh/2),width,bh}
        }
        const count=Math.min(cols,n-Math.floor(i/cols)*cols)
        const cx=Math.round(w/2+((i%cols)-(count-1)*.5)*(gap+colWidth))
        const cy=Math.round(181+(Math.floor(i/cols)+.5)*height-legend*.5-(rows===1?32:0))
        const maxW=colWidth*(n<3 ? .85 : .96), maxH=(height-legend)*(rows===1 ? .77 : .86)
        const ratio=Math.min(maxW/item.image.naturalWidth,maxH/item.image.naturalHeight)
        const width=Math.round(ratio*item.image.naturalWidth)
        const bh=Math.round(ratio*item.image.naturalHeight)
        return {cx,cy,left:Math.round(cx-width*.5),top:Math.round(cy-bh*.5),width,bh}
      })
      plane(t('纸张与边饰','Paper and trim'),0,0,w,h,ctx=>{
        ctx.fillStyle=dark?'#163658':'#fff9eb'
        ctx.fillRect(0,0,w,h)
        // Air-mail edging and register marks are part of the paper.
        ctx.save()
        ctx.transform(1,0,-.55,1,0,0)
        for(let x=448,i=0;x<2300;x+=82,i++){
          ctx.fillStyle=i%2?ink:orange
          ctx.fillRect(x,970,48,30)
        }
        ctx.restore()
        ctx.fillStyle=ink
        ctx.fillRect(76,153,w-152,3)
        if (feature) {
          ctx.globalAlpha=.32
          ctx.fillRect(926,199,2,706)
          ctx.fillRect(977,429,542,2)
          ctx.fillRect(977,677,542,2)
          ctx.globalAlpha=1
        }
        ctx.font='italic bold 89px Georgia, serif'
        ctx.fillText('Sky Post',76,114)
        ctx.fillStyle=orange
        ctx.font='600 26px Inter, sans-serif'
        ctx.textAlign='right'
        ctx.fillText('FIELD NOTES    /    01',w-76,82)
        ctx.fillStyle=soft
        ctx.font='500 24px Inter, sans-serif'
        ctx.fillText(t('云端邮差     素材选集','Windbell Island     •     Asset selection'),w-76,119)
      })
      sources.forEach(({image,label},i)=>{
        const {left,top,width,bh}=positions[i]
        plane(label,left,top,width,bh,ctx=>{
          ctx.imageSmoothingQuality='high'
          ctx.drawImage(image,0,0,width,bh)
        })
      })
      if (names) plane(t('文件名','File labels'),0,0,w,h,ctx=>{
        ctx.textAlign='center'
        sources.forEach(({label},i)=>{
          if(feature) {
            const {cy}=positions[i]
            ctx.textAlign=i?'left':'center'
            ctx.fillStyle=orange
            ctx.font='italic 28px Georgia, serif'
            ctx.fillText('Fig. 0'+(i+1),i?1252:497,i?cy-7:851)
            ctx.fillStyle=ink
            ctx.font='500 32px Inter, "Microsoft YaHei", sans-serif'
            ctx.fillText(label,i?1252:497,i?cy+43:906,i?266:790)
            return
          }
          const x=positions[i].cx, y=Math.round(171+(Math.floor(i/cols)+1)*height)-(rows>1?14:24)
          ctx.fillStyle=ink
          ctx.font=(rows>2?'500 20px':rows===2?'500 26px':'500 34px')+' Inter, "Microsoft YaHei", sans-serif'
          ctx.fillText(label,x,y,colWidth-8)
          if(rows===1){
            ctx.font='italic 27px Georgia,serif'
            ctx.fillStyle=orange
            ctx.fillText('Fig. 0'+(i+1),x,y-58)
          }
        })
      })
      return {width:w,height:h,children,canvas:proof}
    }
    function draw() {
      if (!drawing) return
      const ctx=proof.getContext('2d')
      ctx.clearRect(0,0,w,h)
      const limit=phase>=3?drawing.children.length:phase<2?1:1+sources.length
      for(const {canvas,left,top} of drawing.children.slice(0,limit)) ctx.drawImage(canvas,left,top)
    }
    function phaseAt(step) {
      if (step<=phase || (panel.hidden && step<3)) return
      phase=step
      steps.forEach((li,i)=>li.hidden=i>=step)
      if (step===3) {
        instruction.textContent=prompt
        if (drawing) {
          brief.textContent=t('排好了。可以换底色、隐藏文件名，或下载分层 PSD。','Ready. Change the paper, hide the labels or save the layered PSD.')
          lock(false)
        }
      }
      draw()
    }
    function updateControls() {
      pressed(captions,names)
      $(tone,'span').textContent=dark?t('换浅色底','Light paper'):t('换深色底','Dark paper')
      $(steps[2],'small').textContent=(sources.length+(names?2:1))+t(' 个图层',' layers')
    }
    function refresh() {
      drawing=createDoc()
      updateControls()
      draw()
    }
    function type(time) {
      instruction.textContent=prompt.slice(0,Math.ceil(prompt.length*Math.min(1,time/320)))
    }
    function start(automatic=false) {
      if (!selected.size) return
      paused()
      const token=++revision
      sources=[...selected].map(el=>({
        image:$(el,'.dam-thumb img'),
        label:$(el,'b').textContent+'.'+el.dataset.filetype
      }))
      thumbs.replaceChildren(...sources.slice(0,5).map(({image,label})=>{
        const copy=new Image()
        copy.src=image.src
        copy.alt=label
        return copy
      }))
      if (sources.length>5) {
        const rest=document.createElement('small')
        rest.textContent='+'+(sources.length-5)
        thumbs.append(rest)
      }
      prompt=sources.length===4
        ? t('第一张做主图，另外三件放在右边。标好文件名，各留一层。','Put the first asset on the left and the other three on the right. Keep names and layers separate.')
        : defaultPrompt
      page(true)
      dark=false
      names=true
      drawing=null
      phase=0
      for(const li of steps) li.hidden=true
      updateControls()
      $(steps[0],'small').textContent=sources.length+t(' 份素材',' assets')
      $(steps[1],'small').textContent=w+' × '+h
      lock(true)
      const ctx=proof.getContext('2d')
      ctx.clearRect(0,0,w,h)
      brief.textContent=t('正在排版…','Creating the layout…')
      let typed=0
      function stream(){
        if(token!==revision||phase===3)return
        typed+=chinese?3:8
        instruction.textContent=prompt.slice(0,typed)
        if (typed<prompt.length) task=setTimeout(stream,27)
      }
      if(automatic) type(0)
      else if(reduced.matches) instruction.textContent=prompt
      else stream()
      pending=true
      for(const {image} of sources) image.loading='eager'
      Promise.all([document.fonts.ready,...sources.map(o=>o.image.decode())]).then(()=>{
        if (token!==revision) return
        pending=false
        refresh()
        if (phase===3) {
          brief.textContent=t('排好了。可以换底色、隐藏文件名，或下载分层 PSD。','Ready. Change the paper, hide the labels or save the layered PSD.')
          lock(false)
        }
      }).catch(()=>{
        if(token!==revision)return
        pending=false
        brief.textContent=t('预览载入失败，请返回资产库重新选择。','A preview failed to load. Return to the library and try again.')
      })
    }
    const finish=()=>{paused();if(sources.length) phaseAt(3)}
    const home=()=>{finish();page(false)}
    get('[data-choose-again]').onclick=libTab.onclick=home
    docTab.onclick=()=>{finish();page(true)}
    get('[data-to-agent]').onclick=()=>{
      start()
      if (reduced.matches) finish()
      else {
        const token=revision
        for (const i of [1,2,3]) setTimeout(()=>{if (token===revision) phaseAt(i)},i*340)
      }
    }
    tone.onclick=()=>{dark=!dark;refresh()}
    captions.onclick=()=>{names=!names;refresh()}
    for (const button of list(panel,'[data-save-sheet]')) button.onclick=async()=>{
      if (!drawing || pending) return
      const token=revision
      const doc=drawing
      const format=button.dataset.saveSheet
      lock(true)
      try {
        const content=format==='png'?await new Promise(resolve=>doc.canvas.toBlob(resolve,'image/png')):
          new Blob([(await import(document.querySelector('#formats').dataset.writer)).encode(doc)],{type:'image/vnd.adobe.photoshop'})
        if (!content || token!==revision) return
        const link=document.createElement('a')
        link.download='Sky-Post-Selection.'+format
        link.href=URL.createObjectURL(content)
        link.click()
        setTimeout(()=>URL.revokeObjectURL(link.href),30000)
      } catch {
        if (token===revision) brief.textContent=t('导出失败，请重试。','Could not export. Try again.')
      } finally {if (token===revision) lock(false)}
    }
    return {home,start,type,phaseAt,finish}
  }


  catalogue(document.querySelector('#library'))


  function sourceLayers(root) {
    const parts = list(root,'[data-dam-part]')
    const buttons = list(root,'[data-dam-solo]')
    const showAll = $(root,'[data-show-all]')
    const save = $(root,'[data-get-part]')
    const note = $(root,'[data-note-part]')
    const layer = el => el.dataset.damSolo
    const stage = $(root,'.cutout-preview')
    const isolated = document.createElement('canvas')
    stage.append(isolated)
    const original=new Map()
    const isolate = async part=>{
      part.loading='eager'
      await part.decode()
      const w=part.naturalWidth,h=part.naturalHeight
      const canvas=document.createElement('canvas')
      canvas.width=w
      canvas.height=h
      const ctx=canvas.getContext('2d',{willReadFrequently:true})
      ctx.drawImage(part,0,0)
      const rgba=ctx.getImageData(0,0,w,h).data
      let left=w,top=h,right=-1,bottom=-1
      for (let y=0;y<h;y++) for (let x=0;x<w;x++) {
        if (!rgba[(y*w+x)*4+3]) continue
        left=Math.min(x,left); right=Math.max(x,right)
        top=Math.min(y,top); bottom=Math.max(y,bottom)
      }
      if (right<left) throw Error('No pixels')
      const crop=ctx.getImageData(left,top,right-left+1,bottom-top+1)
      canvas.width=crop.width
      canvas.height=crop.height
      ctx.putImageData(crop,0,0)
      return canvas
    }
    const cached=part=>{
      if (!original.has(part)) original.set(part,isolate(part).catch(e=>{original.delete(part);throw e}))
      return original.get(part)
    }
    let solo
    async function pick(button) {
      solo = button
      isolated.hidden=true
      for (const part of parts) part.hidden = !!solo
      current(buttons,solo)
      pressed(showAll,!solo)
      note.textContent = solo
        ? t('正在单独查看「'+solo.textContent+'」 · 导出时裁到图层边界','Isolated '+solo.textContent+' · Export cropped to content')
        : t('点下方缩略图，单独取出一组图层','Choose a thumbnail to isolate a layer group')
      if (!button) return
      const part=parts.find(item=>item.dataset.damPart===layer(button))
      try {
        const image=await cached(part)
        if (solo!==button) return
        isolated.width=image.width
        isolated.height=image.height
        isolated.getContext('2d').drawImage(image,0,0)
        isolated.hidden=false
        note.textContent=button.textContent+' · '+image.width+' × '+image.height+t(' 像素 · 按图层边界导出',' px · Export cropped to content')
      } catch {
        if (solo===button) note.textContent=t('预览无法载入，请重试。','Could not load the preview.')
      }
    }
    buttons.forEach(button=>{button.onclick=()=>pick(solo===button?null:button)})
    showAll.onclick=()=>pick(null)
    pick(null)
    // Use the same six composited groups as the interactive PSD proof.
    // Crop the selected group to its alpha bounds at source resolution.
    save.onclick=async()=>{
      const target=solo
      save.disabled=true
      try {
        let canvas
        if (target) {
          canvas=await cached(parts.find(part=>part.dataset.damPart===layer(target)))
        } else {
          await Promise.all(parts.map(part=>part.decode()))
          canvas=document.createElement('canvas')
          canvas.width=parts[0].naturalWidth
          canvas.height=parts[0].naturalHeight
          const ctx=canvas.getContext('2d')
          for (const part of parts) ctx.drawImage(part,0,0,canvas.width,canvas.height)
        }
        const blob=await new Promise(resolve=>canvas.toBlob(resolve,'image/png'))
        if (!blob) throw Error('PNG')
        const link=document.createElement('a')
        link.download='Yuzu-'+(target?layer(target):'banner')+'.png'
        link.href=URL.createObjectURL(blob)
        link.click()
        setTimeout(()=>URL.revokeObjectURL(link.href),30000)
      } catch {
        note.textContent=t('图层载入失败，请重新选择后再试。','Could not load this layer. Select it and try again.')
      } finally {save.disabled=false}
    }
    const show=name=>pick(buttons.find(button=>layer(button)===name))
    tour(root,[
      [0,()=>pick(null)],[960,()=>show('product')],[2340,()=>show('person')],[3710,()=>pick(null)]
    ])
  }
  sourceLayers(document.querySelector('#layers'))

  function models(root) {
    const get = selector=>$(root,selector)
    const choices = list(root,'[data-dam-mesh]')
    const styles = list(root,'[data-dam-style]')
    const canvas = get('canvas')
    const image = get('[data-dam-poster]')
    const note = get('[data-note-mesh]')
    const trigger = get('[data-dam-load]')
    const home = get('[data-dam-home]')
    const link = get('[data-get-mesh]')
    const lib = document.getElementById('prop').dataset
    let chosen=choices[0], active, job, viewer, mode='normal', pending
    const label=()=>chosen.querySelector('span').textContent
    function screen() {
      current(choices,chosen)
      current(styles,styles.find(b=>b.dataset.damStyle===mode))
      get('[data-glb-file]').textContent=label()+'.glb'
      link.href=chosen.dataset.file
      link.download=chosen.dataset.damMesh+'.glb'
      const plan=mode==='plan', ready=active===chosen && !plan
      image.hidden=ready
      home.hidden=!ready
      canvas.hidden=!ready
      if (ready) viewer.setMode(mode==='wire')
      trigger.hidden=ready || plan || !!pending
      if (!ready) {
        image.src=plan ? chosen.dataset.view : $(chosen,'img').src
        image.alt=label()+(plan?t('三视图',' three views'):t('效果图',' render'))
      }
      note.textContent=plan ? t('正面、侧面和俯视图','Front, side and top views') :
        ready ? viewer.triangles().toLocaleString(chinese?'zh-CN':'en-US')+t(' 个三角面 · ',' triangles · ')+(mode==='wire'?t('拖动查看布线','Drag to inspect the wireframe') :
          t('拖动或用方向键旋转','Drag or use arrow keys to rotate')) :
        pending ? t('正在载入模型…','Loading model…') : t('选择模型，查看材质、线框或三视图','Choose a model to inspect its materials and wireframe')
    }
    async function display(style) {
      mode=style
      if (mode==='plan' || active===chosen || pending===chosen) return screen()
      job?.abort()
      job=new AbortController()
      const {signal}=job
      pending=chosen
      active=null
      viewer?.release()
      screen()
      try {
        const [factory,T,data]=await Promise.all([
          import(lib.viewer),import(lib.engine),
          fetch(chosen.dataset.file,{signal}).then(r=>{
            if (!r.ok) throw Error('GLB')
            return r.arrayBuffer()
          })
        ])
        if (signal.aborted) return
        viewer ??= factory.createViewer(T,canvas,home,true)
        // Give the camera a real viewport even when a poster covers the canvas.
        canvas.hidden=false
        await viewer.show(data,signal)
        if (signal.aborted) return
        active=chosen
        pending=null
        screen()
      } catch {
        if (signal.aborted) return
        pending=null
        mode='plan'
        screen()
        note.textContent=t('3D 暂不可用，当前显示三视图。','3D unavailable. Showing the reference views.')
      }
    }
    for(const button of choices) button.onclick=()=>{
      if (chosen!==button) {
        job?.abort()
        pending=null
        chosen=button
      }
      display(mode)
    }
    for(const button of styles) button.onclick=()=>display(button.dataset.damStyle)
    trigger.onclick=()=>display('normal')
    screen()
    tour(root,[
      [0,()=>display('normal')],
      [1820,()=>{if (active===chosen) display('wire')}],
      [3110,()=>display('plan')],
      [4470,()=>display('normal')]
    ])
  }
  models(document.querySelector('#models'))

  // Freeze a version comparison for review. The PNG is an actual snapshot,
  // and the two prompts stay in a local draft. Nothing is sent to an API.
  function reviewComparison(root) {
    const get = selector => $(root,selector)
    const panel = get('.proof-review')
    const stage = get('.ver-scene')
    const capture = get('[data-mark-view]')
    const range = get('[data-ver-slider]')
    const inputs = list(panel,'[data-mark-text]')
    const note = get('[data-ver-note]')
    const attach = get('[data-mark-attach]')
    const save = get('[data-mark-save]')
    const copy = get('[data-mark-copy]')
    const draft = get('.pin-message')
    const prompt = get('[data-mark-prompt]')
    const thumb = $(draft,'img')
    const back = get('[data-mark-back]')
    const rail = get('.ver-rail')
    const actions = get('.ver-actions')
    const play = get('[data-tour-run]')
    const view = get('.version-space')
    const label = get('.dam-project')
    const file = label.textContent
    const surface = document.createElement('div')
    surface.hidden = true
    surface.className = 'pin-layer'
    stage.append(surface)
    let active = 0, serial = 0, mix = 0, description, source, memo = ''
    const clamp = (n,min,max) => Math.max(min,Math.min(max,n))
    function place(mark,x,y) {
      const {clientWidth:w,clientHeight:h} = stage
      const gap = 17
      mark.x = clamp(x,gap/w,1-gap/w)
      mark.y = clamp(y,gap/h,1-gap/h)
      mark.pin.style.left = mark.x*100+'%'
      mark.pin.style.top = mark.y*100+'%'
    }
    function point(mark,event) {
      const box = stage.getBoundingClientRect()
      place(mark,(event.clientX-box.left)/box.width,(event.clientY-box.top)/box.height)
    }
    function select(i) {
      active = i
      current(marks.map(m=>m.pin),marks[i].pin)
      inputs.forEach((el,k)=>el.parentElement.classList.toggle('selected',i===k))
    }
    const marks = inputs.map((field,index)=>{
      const pin = document.createElement('button')
      pin.type = 'button'
      pin.textContent = index+1
      pin.setAttribute('aria-label',t('移动批注 ','Move pin ')+(index+1))
      const mark = {pin,field}
      field.onfocus = ()=>select(index)
      field.oninput = ()=>{attach.disabled = !inputs.some(el=>el.value.trim())}
      pin.onfocus = ()=>select(index)
      pin.onpointerdown = event=>{
        if (!event.isPrimary || event.button!==0) return
        select(index)
        pin.setPointerCapture(event.pointerId)
      }
      pin.onpointermove = event=>{
        if (pin.hasPointerCapture(event.pointerId)) point(mark,event)
      }
      pin.onkeydown = event=>{
        const d = {ArrowLeft:[-1,0],ArrowRight:[1,0],ArrowUp:[0,-1],ArrowDown:[0,1]}[event.key]
        if (!d) return
        event.preventDefault()
        const step=event.shiftKey ? .05 : .01
        place(mark,mark.x+d[0]*step,mark.y+d[1]*step)
      }
      surface.append(pin)
      return mark
    })
    surface.onclick = event=>{
      if(event.target===surface && draft.hidden) point(marks[active],event)
    }
    function edit() {
      serial++
      if (save.href.startsWith('blob:')) URL.revokeObjectURL(save.href)
      thumb.removeAttribute('src')
      save.removeAttribute('href')
      draft.hidden = save.hidden = copy.hidden = true
      attach.hidden = get('.pin-editor').hidden = false
      attach.disabled = !inputs.some(el=>el.value.trim())
      for (const mark of marks) mark.pin.disabled=false
      note.textContent = t('拖动编号，或选中批注后点画面定位。','Drag a pin or select a note and tap the image.')
      view.dataset.review = 'edit'
      label.lastChild.textContent = t('画面批注','Annotate')+' · '+source
    }
    capture.onclick = ()=>{
      mix = Number(range.value)
      const v = get('.ver-from').textContent
      source = range.hidden ? 'V'+stage.dataset.currentView : v+' / V2'
      description = note.textContent
      rail.hidden = actions.hidden = play.hidden = range.disabled = true
      panel.hidden = surface.hidden = false
      const key = source+'-'+mix
      if (memo!==key) {
        memo = key
        place(marks[0],.185,.55)
        place(marks[1],.926,.615)
        inputs[0].value = t('保留窗外的海景。','Keep the sea view.')
        inputs[1].value = t('把书架下方的光调暖一点。','Use warmer shelf lights.')
      }
      select(0)
      edit()
      marks[0].pin.focus({preventScroll:true})
    }
    back.onclick = ()=>{
      const editing = draft.hidden
      edit()
      if (editing) {
        panel.hidden = surface.hidden = true
        rail.hidden = actions.hidden = play.hidden = range.disabled = false
        delete view.dataset.review
        label.lastChild.textContent = file
        note.textContent = description
        capture.focus({preventScroll:true})
      } else attach.focus({preventScroll:true})
    }
    panel.addEventListener('keydown',event=>{
      if(event.key==='Escape' && !event.isComposing) back.click()
    })
    async function snapshot() {
      const day=get('[data-dam-morning]'), night=get('[data-dam-night]')
      await Promise.all([day.decode(),night.decode()])
      const canvas=document.createElement('canvas')
      const w=canvas.width=day.naturalWidth
      const h=canvas.height=day.naturalHeight
      const ctx=canvas.getContext('2d')
      const x=Math.round(w*mix/100)
      ctx.drawImage(night,0,0,w,h)
      if(x>0) ctx.drawImage(day,0,0,x,h,0,0,x,h)
      if(!range.hidden) {
        ctx.fillStyle='#fff'
        ctx.fillRect(x-2,0,4,h)
      }
      ctx.textAlign='center'
      ctx.textBaseline='middle'
      marks.forEach((mark,i)=>{
        ctx.beginPath()
        ctx.arc(mark.x*w,mark.y*h,w*.021,0,Math.PI*2)
        ctx.fillStyle='#d33d1f'
        ctx.fill()
        ctx.lineWidth=w*.0026
        ctx.strokeStyle=ctx.fillStyle='#fff'
        ctx.stroke()
        ctx.font='bold '+w*.025+'px Arial, sans-serif'
        ctx.fillText(i+1,mark.x*w,mark.y*h)
      })
      return new Promise(resolve=>canvas.toBlob(resolve,'image/png'))
    }
    attach.onclick = async()=>{
      const id=++serial
      attach.disabled=true
      for (const mark of marks) mark.pin.disabled=true
      view.dataset.review='capture'
      try {
        const blob=await snapshot()
        if (id!==serial) return
        if (!blob) throw Error('PNG')
        thumb.src = save.href = URL.createObjectURL(blob)
        prompt.textContent=[file+' · '+source,...marks.map(({field,x,y},i)=>{
          const pct=n=>Math.round(n*100)+'%'
          return (i+1)+'. ('+pct(x)+', '+pct(y)+') '+field.value.trim()
        }).filter((_,i)=>inputs[i].value.trim())].join('\n')
        label.lastChild.textContent = t('Agent · 会话草稿','Agent · Draft message')
        attach.hidden = get('.pin-editor').hidden = true
        draft.hidden = save.hidden = copy.hidden = false
        view.dataset.review='draft'
        note.textContent=t('批注图和要求已放进草稿。网页演示不会发送。','Image and notes attached. This demo does not send messages.')
        copy.focus({preventScroll:true})
      } catch {
        if (id!==serial) return
        edit()
        note.textContent=t('无法生成批注图，请重试。','Could not create the annotation. Try again.')
      }
    }
    copy.onclick=async()=>{
      try {
        await navigator.clipboard.writeText(prompt.textContent)
        note.textContent=t('已复制修改要求。','Notes copied.')
      } catch {
        const selection=getSelection()
        selection.selectAllChildren(prompt)
        note.textContent=t('已选中修改要求，可手动复制。','Notes selected for copying.')
      }
    }
  }


  function versions(root) {
    const get=selector=>$(root,selector)
    const rail=list(root,'[data-dam-ver]')
    const compare=get('[data-ver-compare]')
    const restore=get('[data-ver-restore]')
    const reset=get('[data-ver-reset]')
    const draft=get('.dam-draft')
    const range=get('[data-ver-slider]')
    const stage=get('.ver-scene')
    const note=get('[data-ver-note]')
    let from=0
    function move(value) {
      range.value=value
      stage.style.setProperty('--mix',range.value+'%')
      range.setAttribute('aria-valuetext','V'+(from+1)+' '+range.value+'%, V2 '+(100-range.value)+'%')
    }
    function select(index) {
      if (index!==1 && index>=0) from=index
      const comparing=index===-1
      range.hidden=!comparing
      stage.classList.toggle('single',!comparing)
      current(rail,rail[index])
      pressed(compare,comparing)
      get('.ver-from').textContent='V'+(from+1)
      move(comparing ? 53 : index===1 ? 0 : 100)
      note.textContent=comparing
        ? t('左右拖动，查看两版的光影差异','Drag the divider to compare the lighting')
        : [t('V1 · 历史版，恢复时将新建草稿','V1 · Restore this version as a separate draft'),
           t('V2 · 库内当前版','V2 · Current library version'),
           t('V3 · 已从 V1 新建草稿，V2 保持不变','V3 · New draft from V1. V2 is still current.')][index]
      stage.dataset.currentView=comparing?'wipe':String(index+1)
    }
    const initial=()=>{
      from=0
      draft.hidden=reset.hidden=true
      restore.hidden=false
      select(-1)
    }
    for (const [index,button] of rail.entries()) button.onclick=()=>select(index)
    compare.onclick=()=>select(range.hidden ? -1 : 1)
    range.oninput=()=>move(range.value)
    restore.onclick=()=>{
      draft.hidden=reset.hidden=false
      restore.hidden=true
      select(2)
    }
    reset.onclick=initial
    reviewComparison(root)
    initial()
    const glide = (start,min,max)=>Array.from({length:42},(_,i)=>{
      const u=(1-Math.cos((i+1)/42*Math.PI))/2
      return [start+i*20,()=>move(Math.round(min+(max-min)*u))]
    })
    tour(root,[
      [0,initial],...glide(420,53,92),...glide(1510,92,8),...glide(2670,8,53)
    ])
  }
  versions(document.querySelector('#versions'))


  function searchToEdit(root) {
    const get=selector=>$(root,selector)
    const videos=list(root,'[data-clip]')
    const btn=get('[data-use-clip]')
    const tracks=get('.splice-tracks')
    const play=get('[data-dam-listen]')
    const download=get('[data-fetch-cut]')
    const film=get('video')
    const error=get('[data-cut-error]')
    const cut=get('[data-source-cut]')
    const filmTitle=get('.splice-title b').textContent
    const originalLabel=play.innerHTML
    const resultsHeading=get('.results-head span').textContent
    let currentShot=get('[data-clip][aria-pressed=true]')
    let request=0, applied, template, previewing=false
    function available() {
      btn.disabled=!currentShot || currentShot===applied
    }
    function original() {
      if (!previewing) return
      previewing=false
      film.pause()
      film.muted=true
      film.controls=false
      film.removeAttribute('src')
      film.load()
      film.hidden=!currentShot
      get('[data-preview-clip]').hidden=!currentShot
      play.innerHTML=originalLabel
      get('.results-head span').textContent=resultsHeading
    }
    root.addEventListener('select-shot',event=>{
      request++
      currentShot=event.detail
      original()
      available()
      error.hidden=true
    })
    for(const clip of videos) clip.addEventListener('click',original,true)
    const revoke=()=>{
      if(download.href.startsWith('blob:')) URL.revokeObjectURL(download.href)
      download.removeAttribute('href')
    }
    async function use() {
      if (!currentShot) return
      const id=++request
      const shot=currentShot
      btn.disabled=true
      error.hidden=true
      original()
      try {
        if (!template) {
          const response=await fetch(cut.dataset.sourceCut)
          if (!response.ok) throw Error('SCUT')
          template=await response.json()
        }
        if (id!==request) return
        const edit=structuredClone(template)
        const changed=edit.tracks[0].clips.find(c=>c.id==='window' && c.start===6 && c.duration===4)
        const title=$(shot,'b').textContent
        edit.name=filmTitle.replace(/\.scut$/i,'')+' · '+title.replace(/\.mp4$/i,'')
        changed.source='原片/'+shot.dataset.original
        changed.sha256=shot.dataset.digest
        const output=new Blob([JSON.stringify(edit,null,2)+'\n'],{type:'application/json'})
        revoke()
        download.href=URL.createObjectURL(output)
        download.download=edit.name+'.scut'
        applied=shot
        get('[data-dam-cut] img').src=$(shot,'img').src
        get('[data-cut-source]').textContent='6–10s · '+title
        tracks.hidden=false
      } catch {
        if (id!==request) return
        error.textContent=t('无法读取示例工程，请重试。','The sample cut could not be opened. Please retry.')
        error.hidden=false
      } finally { if (id===request) available() }
    }
    get('[data-dam-discard]').onclick=()=>{
      request++
      original()
      applied=null
      tracks.hidden=true
      error.hidden=true
      revoke()
      available()
    }
    btn.onclick=use
    play.onclick=()=>{
      if (!applied) return
      if (previewing) return original()
      previewing=true
      play.textContent=t('返回原片','Back to source')
      film.hidden=false
      film.muted=false
      film.src=applied.dataset.editMovie
      film.controls=true
      get('[data-preview-clip]').hidden=true
      get('.results-head span').textContent=filmTitle
      const movie=film.getBoundingClientRect()
      if (movie.top<74 || movie.bottom>innerHeight) {
        film.scrollIntoView({block:'center',behavior:reduced.matches?'instant':'smooth'})
      }
      film.play().catch(()=>{
        if (!previewing) return
        original()
        error.hidden=false
        error.textContent=t('无法播放这段预览。','Preview could not be played.')
      })
    }
    available()
    const input=get('[data-find]')
    const hints=list(root,'[data-query]')
    function describe(hint) {
      input.value=hint.dataset.query
      input.oninput()
    }
    // A preset query uses the very same local search as typed text.
    tour(root,[
      [0,()=>{original();get('[data-method=text]').onclick();describe(hints[0])}],
      [1080,()=>describe(hints[2])],
      [2480,()=>describe(hints[3])],
      [3800,()=>describe(hints[0])]
    ])
  }
  searchToEdit(document.querySelector('#explore'))
})()
