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
    function advance() {
      while (index < steps.length && time >= steps[index][0]) {
        const fn = steps[index++][1]
        fn()
        if (mode !== 'playing') return
      }
      progress?.(time)
      if (index === steps.length) draw('ended')
    }
    function tick(now) {
      raf = 0
      time += Math.min(now - previous, 120)
      previous = now
      advance()
      if (mode === 'playing') raf = requestAnimationFrame(tick)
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
      if (event && (play.contains(event.target) || event.target.closest('[data-tour-step]'))) return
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
    // A chapter opens on its settled frame. Resume from there only on request.
    return position => {
      index = 0
      time = position
      draw('playing')
      advance()
      if (mode === 'playing') draw('paused')
      schedule()
    }
  }

  function catalogue(root) {
    const get = selector => $(root,selector)
    const many = selector => list(root,selector)
    const cards = many('[data-art-id]')
    const find = key => cards.find(el=>el.dataset.artId === key)
    const icon = n => get('[data-icons]').content.children[n].cloneNode(true)
    const filename = card => $(card,'b').textContent+'.'+card.dataset.filetype
    const imageCard = card => ['png','webp'].includes(card.dataset.filetype)
    const progress = get('.dam-action-note')
    const chapters = many('[data-tour-step]')
    function describe(chapter, note, highlight = '') {
      chapters.forEach((button,i)=>{
        if (chapter === i) button.setAttribute('aria-current','step')
        else button.removeAttribute('aria-current')
      })
      root.dataset.cue = highlight
      progress.textContent = note
    }

    const query = get('[data-dam-q]')
    const input = get('[data-dam-tag]')
    const folders = many('[data-dam-dir]')
    const folderMenu = get('[data-facets]')
    const colors = many('[data-dam-col]')
    const formats = many('[data-dam-ext]')
    const form = get('[data-dam-form]')
    const undo = get('[data-dam-undo]')
    const status = get('.dam-state')
    const clearSelection = get('[data-dam-select]')
    const tags = get('.dam-tags')
    const tools = many('[data-tool]')
    const grid = get('.dam-thumbs')
    const details = get('.dam-details')
    const single = get('.dam-single')
    const agent = get('.dam-agent')
    const shell = get('.library-shell')
    const shelf = get('.dam-shelf')
    const assist = get('[data-assist-drag]')
    const send = get('[data-send-draft]')
    const file = get('[data-open-sheet]')
    const delivery = get('.dam-delivery')
    const outputs = new Map()
    const refs = new Set(), selected = new Set(), stars = new Set()
    const aran = t('海鹦阿岚','Aran the puffin')
    const example = ['flight','letter','pouch','scarf'].map(find)
    const groups = new Map([
      [aran, new Set(['flight','letter','pouch','plan','scarf','dive'].map(find))],
      [t('飞行动作','Flight'),new Set([find('flight'),find('dive')])],
      [t('绘本插画','Book art'),new Set([find('story'),find('grandpa')])],
      [t('待确认','For review'),new Set([find('plan')])]
    ])
    let scope = 'all', color = '', format = '', tag = '', filtered = [], previousEdit, anchor
    const applies = (el,key) => key==='all' || (key==='stars' ? stars.has(el) : el.dataset.catalogue===key)
    const tagNames = card => [...groups.keys()].filter(key=>groups.get(key).has(card))
    const labels = card => [filename(card),...tagNames(card)]
    const usable = items => items.length && items.every(imageCard)
    const options = many('.dam-popup')
    function showMenu(menu) {
      for (const popup of options) {
        popup.hidden=popup!==menu
        popup.previousElementSibling.setAttribute('aria-expanded',String(!popup.hidden))
      }
    }
    const openMenu = menu => showMenu(menu.hidden ? menu : null)
    for (const button of [...tools,get('[data-add-ref]')]) button.onclick=()=>openMenu(button.nextElementSibling)
    document.addEventListener('pointerdown',event=>{
      if (!event.target.closest('.dam-tool,.dam-popup,[data-add-ref]')) showMenu(null)
    })
    root.addEventListener('focusout',event=>{
      if(event.relatedTarget && !event.relatedTarget.closest('.dam-tool,.dam-popup,[data-add-ref]')) showMenu(null)
    })
    root.addEventListener('keydown',event=>{
      if(event.key!=='Escape' || picker.open) return
      const open=options.find(el=>!el.hidden)
      if(open) {
        showMenu(null)
        open.previousElementSibling.focus()
      } else if(!details.hidden) {
        showDetails(false)
        get('[data-details]').focus()
      } else if(!shelf.hidden) {
        selected.clear()
        refresh()
      }
    })

    for (const key of groups.keys()) {
      const button=document.createElement('button')
      button.type='button'
      button.dataset.tagFilter=key
      button.append(icon(2),document.createElement('span'),document.createElement('small'))
      $(button,'span').textContent=key
      button.onclick=()=>{tag=tag===key?'':key;updateFilter()}
      tags.append(button)
      input.add(new Option(key,key))
    }
    for(const button of folders) {
      const key=button.dataset.damDir
      folderMenu.add(new Option($(button,'span').textContent,key))
      button.onclick=()=>{scope=key;updateFilter()}
    }
    folderMenu.onchange=()=>{scope=folderMenu.value;updateFilter()}
    for(const b of colors) {
      b.append(b.title)
      b.onclick=()=>{color=color===b.dataset.damCol?'':b.dataset.damCol;updateFilter()}
    }
    for(const b of formats) b.onclick=()=>{format=format===b.dataset.damExt?'':b.dataset.damExt;updateFilter()}
    query.oninput=()=>updateFilter()
    function clear() {
      scope='all'
      format=color=tag=query.value=''
      selected.clear()
      anchor=null
    }
    function updateFilter() {
      showMenu(null)
      selected.clear()
      anchor=null
      grid.scrollTop=0
      refresh()
    }
    get('[data-dam-clear]').onclick=()=>{clear();updateFilter()}
    get('[data-dam-all]').onclick=()=>{format=color=tag=query.value='';updateFilter()}

    function refresh(message) {
      const text=query.value.trim().toLowerCase()
      const isMatch=card=>applies(card,scope) && (!color || card.dataset.tones.split(' ').includes(color)) &&
        (!format || card.dataset.filetype===format) && (!tag || groups.get(tag).has(card)) &&
        (!text || labels(card).some(name=>name.toLowerCase().includes(text)))
      filtered=cards.filter(isMatch)
      for(const card of cards) {
        card.hidden=!filtered.includes(card)
        if(card.hidden) selected.delete(card)
        pressed($(card,'.dam-star'),stars.has(card))
        const checkbox=$(card,'[data-dam-toggle]')
        pressed(checkbox,selected.has(card))
        checkbox.setAttribute('aria-label',(selected.has(card)?t('取消选择 ','Deselect '):t('选择 ','Select '))+filename(card))
        pressed($(card,'[data-dam-mark]'),selected.has(card))
        const marker=$(card,'.dam-tagged')
        marker.hidden=!tagNames(card).length
        marker.title=tagNames(card).join(' · ')
      }
      folders.forEach((button,i)=>{
        const key=button.dataset.damDir
        pressed(button,key===scope)
        if(key===scope) get('.dam-location').textContent=$(button,'span').textContent
        $(button,'small').textContent=cards.filter(card=>applies(card,key)).length
        folderMenu.options[i].hidden=button.hidden
      })
      folderMenu.value=scope
      for(const b of many('[data-tag-filter]')) {
        pressed(b,b.dataset.tagFilter===tag)
        $(b,'small').textContent=groups.get(b.dataset.tagFilter).size
      }
      for(const b of colors) pressed(b,b.dataset.damCol===color)
      for(const b of formats) pressed(b,b.dataset.damExt===format)
      for(const b of tools) b.classList.toggle('is-filtered',!!{color,tag,format}[b.dataset.tool])
      const n=selected.size
      root.dataset.selection=n
      get('[data-dam-count]').textContent=filtered.length
      get('.dam-no').hidden=filtered.length!==0
      get('[data-dam-all]').disabled=!(color || format || tag || text)
      clearSelection.hidden=n<2
      const criteria=[colors.find(b=>b.dataset.damCol===color)?.title,tag,format.toUpperCase(),query.value.trim()].filter(Boolean)
      get('.dam-match').hidden=!criteria.length && n<2
      status.textContent=[...criteria,n>1 ? t('已选择 '+n+' 项素材',n+' selected') : ''].filter(Boolean).join('  ·  ')
      status.title=status.textContent

      updateDetails()
      aids()
      if(message) describe(0,message)
      else if(!shelf.hidden && !refs.size && !pending) {
        if(n===1 && outputs.has([...selected][0])) describe(3,t('双击分层稿，或按回车键再次打开。','Double-click the PSD or press Enter to open it.'))
        else if(n && !usable([...selected])) describe(0,t('这次排版演示请选 PNG 或 WebP 图片。','Choose PNG or WebP images for this layout demo.'))
        else describe(n?1:0,n?t('把选中的图片拖入 Agent 对话。','Drag the selected images into Agent chat.'):t('按标签筛选，选中海鹦和三件随身物品。','Filter by tag and select the puffin and three accessories.'))
      }
    }
    const selectAll=()=>{
      selected.clear()
      for(const card of filtered) selected.add(card)
      refresh()
    }
    clearSelection.onclick=()=>{selected.clear();anchor=null;refresh()}
    grid.onclick=event=>{if(event.target===grid) clearSelection.onclick()}
    shelf.addEventListener('keydown',event=>{
      if ((event.ctrlKey || event.metaKey) && event.key.toLowerCase()==='a' && !event.target.matches('input,select')) {
        event.preventDefault()
        selectAll()
      }
    })
    function showDetails(active) {
      details.hidden=!active
      get('[data-details]').setAttribute('aria-expanded',String(active))
    }
    get('[data-details]').onclick=()=>showDetails(details.hidden)
    get('[data-close-details]').onclick=()=>showDetails(false)
    function updateDetails() {
      const n=selected.size
      get('[data-selection-note]').textContent=n?t('已选 '+n+' 项素材',n+' selected'):t('请选择素材','Select an asset')
      single.hidden=n!==1
      form.hidden=n<2 && !previousEdit
      for(const b of list(form,'select,button:not([data-dam-undo])')) b.disabled=n<2
      undo.hidden=!previousEdit
      const [card]=selected
      get('[data-reference-current]').disabled=n!==1 || !imageCard(card)
      if (n===1) {
        $(single,'img').src=$(card,'img').src
        $(single,'strong').textContent=filename(card)
        $(single,'span').textContent=tagNames(card).join(' · ')
        get('[data-reference-one]').hidden=outputs.has(card)
        get('[data-reference-one]').disabled=!imageCard(card)
        get('[data-preview-result]').hidden=!outputs.has(card)
        get('[data-preview-result]').onclick=()=>openSheet(card)
      }
    }
    function editTag(add) {
      if(selected.size<2) return
      const label=input.value, members=groups.get(label)
      const changed=[...selected].filter(card=>members.has(card)!==add)
      if(changed.length) previousEdit={members,changed,add}
      for(const card of changed) add ? members.add(card) : members.delete(card)
      $(form,'small').textContent=t('已更新 '+changed.length+' 项 · ',changed.length+' updated · ')+label
      refresh()
    }
    form.onsubmit=event=>{event.preventDefault();editTag(true)}
    get('[data-remove-tag]').onclick=()=>editTag(false)
    undo.onclick=()=>{
      if(!previousEdit) return
      const {members,changed,add}=previousEdit
      for(const card of changed) add ? members.delete(card) : members.add(card)
      previousEdit=null
      $(form,'small').textContent=t('已撤销','Undone')
      refresh()
    }

    // The browser selection can change independently of the references in a draft.
    const draft=get('.dam-draft'), welcome=get('.dam-welcome'), chat=get('.dam-chat')
    const request=get('.dam-request'), result=get('.dam-result'), log=many('.dam-trace li')
    const thumbnails=get('.dam-sources')
    const ghost=get('.dam-drag')
    let payload, dragAnimation, guided=false, pending=false, revision=0, deadline, saved=false, autoOpen=false
    const examplePrompt=t('用海鹦做主图，信、邮包和围巾排在右侧。标上文件名，每张图单独一层。',
      'Puffin on the left, accessories on the right. One layer per image, with filenames.')
    const promptFor=items=>items.length===4 && items.every((x,i)=>x===example[i]) ? examplePrompt :
      items.length===4 ? t('第一张做主图，另三张排在右侧。标上文件名，每张图单独一层。','Feature the first image and stack the others to its right. Name each image and keep its layer separate.') :
      t('把这些图片排成一页，标出文件名。每张图单独一层，保存为 PSD。','Lay out the images on one page. Label each one and save a PSD with separate layers.')
    const preview=card=>{
      const img=document.createElement('img')
      img.src=$(card,'img').src
      img.alt=''
      img.title=filename(card)
      img.draggable=false
      return img
    }
    function aids() {
      assist.hidden=guided || pending || shelf.hidden || !usable([...selected]) || [...selected].every(card=>refs.has(card))
      get('[data-legend]').textContent=shelf.hidden ?
        t('拖动画面里的图片，或用图层旁的眼睛查看每一层。','Drag an image or toggle a layer with its eye icon.') :
        t('勾选多张图片，一起拖入 Agent 对话。','Select several images and drag them into the Agent chat together.')
    }
    function draftView() {
      const items=[...refs]
      get('.dam-refs').replaceChildren(...items.map(card=>{
        const chip=document.createElement('span')
        const name=document.createElement('b')
        const remove=document.createElement('button')
        name.textContent=filename(card)
        chip.title=name.textContent
        remove.type='button'
        remove.setAttribute('aria-label',t('移除引用 ','Remove reference ')+name.textContent)
        remove.append(icon(0))
        remove.onclick=()=>{
          refs.delete(card)
          draftView()
          if(refs.size) describe(1,t('已更新引用。确认后发送。','Check the remaining images, then send.'),'refs')
          else describe(1,t('请将要用的图片拖入对话。','Drag images into the chat.'))
        }
        chip.append(preview(card),name,remove)
        return chip
      }))
      draft.classList.toggle('is-empty',!items.length && !chat.hidden)
      draft.textContent=items.length ? promptFor(items) : chat.hidden ? examplePrompt : t('拖入图片继续排版…','Drag in images for a new layout…')
      $(welcome,'span').textContent=items.length?t('想怎么处理这些素材？','What would you like to do with these assets?'):
        t('从资产库拖入素材','Drag assets here from the library')
      send.disabled=!items.length || pending
      aids()
    }
    function attach(items) {
      showMenu(null)
      if(!usable(items)) {
        describe(0,t('这次示例只用 PNG 和 WebP 排版，请重新选图。','For this example, select only PNG and WebP images.'))
        return
      }
      for(const item of items) refs.add(item)
      draftView()
      describe(1,t('已引用 '+refs.size+' 张图，确认后点发送。',refs.size+' images attached. Check the draft and press Send.'),'refs')
    }
    get('[data-reference-current]').onclick=get('[data-reference-one]').onclick=()=>attach([...selected])
    function bindCard(card) {
      const mark=$(card,'[data-dam-mark]')
      mark.draggable=!outputs.has(card)
      const checkbox=$(card,'[data-dam-toggle]')
      checkbox.onclick=()=>{
        if(selected.has(card)) selected.delete(card)
        else selected.add(card)
        anchor=card
        refresh()
      }
      mark.onkeydown=event=>{
        if(event.key===' ') {
          event.preventDefault()
          checkbox.onclick()
        }
      }
      mark.ondblclick=event=>{
        if(outputs.has(card) && !(event.ctrlKey || event.metaKey || event.shiftKey)) openSheet(card)
      }
      $(card,'b').dataset.ext='.'+card.dataset.filetype
      mark.onclick=event=>{
        if(event.detail===0 && outputs.has(card)) {openSheet(card);return}
        const toggle=event.ctrlKey || event.metaKey
        if(event.shiftKey && selected.size && filtered.includes(anchor)) {
          const a=filtered.indexOf(anchor), b=filtered.indexOf(card)
          if(!toggle) selected.clear()
          for(const item of filtered.slice(Math.min(a,b),Math.max(a,b)+1)) selected.add(item)
        } else {
          if(!toggle) selected.clear()
          if(selected.has(card)) selected.delete(card)
          else selected.add(card)
          anchor=card
        }
        refresh()
      }
      mark.ondragstart=event=>{
        if(!event.dataTransfer) return
        payload=selected.has(card)?[...selected]:[card]
        event.dataTransfer.effectAllowed='copy'
        event.dataTransfer.setData('text/plain',payload.map(filename).join('\n'))
        agent.classList.add('is-target')
      }
      mark.ondragend=release
      $(card,'.dam-star').onclick=()=>{
        if(stars.has(card)) stars.delete(card)
        else stars.add(card)
        refresh()
      }
    }
    function release() {
      payload=null
      agent.classList.remove('is-target')
      ghost.hidden=true
      cancelAnimationFrame(dragAnimation)
    }
    agent.ondragover=event=>{
      event.preventDefault()
      if(event.dataTransfer) event.dataTransfer.dropEffect=payload?'copy':'none'
    }
    agent.ondrop=event=>{
      event.preventDefault()
      if(payload) attach(payload)
      release()
    }
    for(const card of cards) bindCard(card)
    function dragFrame(items,fraction) {
      const from=$(items[0],'.dam-thumb').getBoundingClientRect(), to=get('.dam-composer').getBoundingClientRect()
      const frame=shell.getBoundingClientRect()
      if(ghost.hidden) {
        $(ghost,'span').replaceChildren(preview(items[0]))
        $(ghost,'b').textContent=items.length
        agent.classList.add('is-target')
        ghost.hidden=false
      }
      const f=fraction*fraction*(3-2*fraction)
      const x=(from.left+from.width*.5)*(1-f)+(to.left+to.width*.5)*f-frame.left
      const y=(from.top+from.height*.5)*(1-f)+(to.top+22)*f-frame.top-28*Math.sin(Math.PI*f)
      ghost.style.transform='translate('+Math.round(x)+'px,'+Math.round(y)+'px)'
    }
    // An explicit substitute for dragging, outside the mock desktop, for touch and keyboard.
    assist.onclick=()=>{
      release()
      const items=[...selected]
      const start=performance.now()
      function frame(now) {
        const f=(now-start)/850
        if(reduced.matches || f>=1) { release();attach(items);return }
        dragFrame(items,Math.max(0,f))
        dragAnimation=requestAnimationFrame(frame)
      }
      frame(start)
    }
    root.addEventListener('pointerdown',()=>{if(!ghost.hidden && !guided) release()},true)
    // Only explicit confirmation creates a separate preview copy.
    const picker=get('.source-dialog')
    const sourceOptions=many('[data-dam-source]')
    const sourceProject=get('[data-source-project]')
    let picked, serial=0
    function previewSource(button) {
      picked=button
      current(sourceOptions,button)
      get('[data-source-name]').textContent=$(button,'span').textContent+'.'+button.dataset.filetype
      get('[data-source-image]').src=$(button,'img').src
      get('[data-source-image]').alt=$(button,'span').textContent
    }
    for(const source of sourceOptions) source.onclick=()=>previewSource(source)
    sourceProject.onchange=()=>{
      for(const source of sourceOptions) source.hidden=source.dataset.sourceGroup!==sourceProject.value
      previewSource(sourceOptions.find(el=>!el.hidden))
    }
    get('[data-bring]').onclick=()=>{
      showMenu(null)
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
      showShelf()
      picker.close()
      grid.scrollTop=0
      scope='all'
      tag=format=color=query.value=''
      selected.add(card)
      refresh(t('已复制「'+name+'」，共选中 '+selected.size+' 份','Copied '+name+' · '+selected.size+' selected'))
    }
    const layered=contactSheet(root,icon,describe)
    // The file in the reply and the library entry refer to the same editable sheet.
    // Keep only source images and edits for older results, not full-size canvases.
    let latest, opened, featured
    function remember() {
      if(!opened) return
      const state=outputs.get(opened)
      layered.store(state)
      $(opened,'img').src=state.preview
      if(opened===latest) {
        const thumb=$(file,'canvas')
        const ctx=thumb.getContext('2d')
        ctx.clearRect(0,0,thumb.width,thumb.height)
        ctx.drawImage(get('.dam-page canvas'),0,0,thumb.width,thumb.height)
      }
    }
    function loadSheet(card) {
      if(opened!==card) {
        remember()
        opened=card
        layered.create(outputs.get(card))
      }
      get('[data-doc-name]').textContent=filename(card)
    }
    function saveResult(entry) {
      const card=find('flight').cloneNode(true)
      card.dataset.artId='sheet-'+(++serial)
      card.dataset.catalogue='root'
      card.dataset.filetype='psd'
      card.dataset.tones='red blue gold'
      const title=entry.example?t('角色设定','Character sheet'):t('素材选集','Asset selection')
      const names=new Set(cards.map(el=>filename(el)))
      let name=title
      for(let n=2;names.has(name+'.psd');n++) name=title+' ('+n+')'
      $(card,'b').textContent=name
      $(card,'small').textContent='PSD'
      const mark=$(card,'[data-dam-mark]')
      mark.title=filename(card)
      mark.setAttribute('aria-label',mark.title)
      $(card,'.dam-star').setAttribute('aria-label',t('收藏','Favorite ')+name)
      outputs.set(card,entry)
      latest=card
      if(entry.guided) featured=card
      bindCard(card)
      cards.unshift(card)
      grid.prepend(card)
      loadSheet(card)
      remember()
      $(file,'strong').textContent=filename(card)
      file.title=t('预览资源 · ','Preview asset · ')+filename(card)
      file.setAttribute('aria-label',file.title)
      refresh()
    }
    const tone=get('[data-sheet-color]')
    const tab=get('[data-shelf-tab]')
    const panel=get('.dam-folio')
    const view=active=>{
      shelf.hidden=active
      panel.hidden=tone.hidden=!active
      get('[data-details]').hidden=active
      shell.dataset.area=active?'sheet':'files'
      showMenu(null)
      aids()
    }
    function showShelf() {
      remember()
      view(false)
      if(saved) describe(0,t('可重新选图。点会话里的 PSD 能回到刚才的图层。','Select other images, or reopen the PSD from chat.'))
    }
    tab.onclick=get('[data-choose-again]').onclick=showShelf
    function openSheet(card=latest) {
      if(!outputs.has(card) || pending) return
      loadSheet(card)
      view(true)
      describe(3,t('拖动一张图，看看其他图层有没有变。','Drag one image. The other layers stay in place.'))
    }
    file.onclick=()=>openSheet()
    get('[data-locate-sheet]').onclick=()=>{
      showShelf()
      clear()
      selected.add(latest)
      anchor=latest
      refresh()
      showDetails(false)
      grid.scrollTop=0
      $(latest,'[data-dam-mark]').focus({preventScroll:true})
    }
    const scrollChat=()=>{ chat.scrollTop=chat.scrollHeight }
    function showProgress(n) {
      log.forEach((el,i)=>{el.hidden=i>=n})
      if(n===1) result.textContent=t('正在排列图片…','Arranging the images…')
      if(n===2) result.textContent=t('正在保存分层稿…','Saving the layered file…')
      scrollChat()
    }
    let ready
    function finish() {
      if(!pending) return
      const token=revision
      ready.then(entry=>{
        if(token!==revision || !pending) return
        pending=false
        if(!entry) {
          result.textContent=t('图片载入失败，请重新发送。','An image failed to load. Please send again.')
          for(const card of sent) refs.add(card)
          draftView()
          scrollChat()
          return
        }
        saveResult(entry)
        saved=true
        showProgress(3)
        result.textContent=t('排好了。每张图都能单独移动。','Each image has its own layer.')
        delivery.hidden=false
        scrollChat()
        send.disabled=!refs.size
        aids()
        describe(2,t('点击会话中的 PSD，打开分层稿。','Open the PSD in the conversation to edit it.'),'saved')
        if(autoOpen) openSheet()
      })
    }
    let sent=[]
    function submit() {
      if(pending || !refs.size) return
      clearTimeout(deadline)
      revision++
      showShelf()
      pending=true
      saved=autoOpen=false
      sent=[...refs]
      const isExample=sent.length===4 && sent.every((card,i)=>card===example[i])
      const title=isExample ? t('角色设定','Character sheet') : t('素材选集','Asset selection')
      get('[data-session-label]').textContent=title
      delivery.hidden=welcome.hidden=true
      chat.hidden=false
      thumbnails.replaceChildren(...sent.map(preview))
      request.textContent=draft.textContent
      refs.clear()
      draftView()
      result.textContent=t('正在读取图片…','Reading images…')
      $(log[0],'small').textContent=t(sent.length+' 张图',sent.length+' images')
      $(log[1],'small').textContent='1600 × 1000'
      $(log[2],'small').textContent=t((sent.length+2)+' 个图层',(sent.length+2)+' layers')
      showProgress(0)
      describe(2,t('Agent 按你发送的图片和要求制作分层稿。','Agent is laying out the images from your message.'))
      const inputs=sent.map(card=>({image:preview(card),label:filename(card),dx:0,dy:0}))
      const entry={inputs,example:isExample,guided}
      ready=Promise.all(inputs.map(({image})=>image.decode())).then(()=>entry,()=>null)
      if(!guided) {
        deadline=setTimeout(()=>{
          showProgress(1)
          deadline=setTimeout(()=>{
            showProgress(2)
            deadline=setTimeout(finish,450)
          },450)
        },310)
      }
    }
    send.onclick=submit

    const guideStart=()=>describe(0,t('在资产库打开「标签」，筛选海鹦阿岚。','In the library, open Tags and choose Aran the puffin.'))
    const resetGuide=()=>{
      remember()
      revision++
      clearTimeout(deadline)
      release()
      clear()
      guided=true
      pending=saved=autoOpen=false
      sent=[]
      refs.clear()
      chat.hidden=delivery.hidden=true
      // Replaying an unedited example should not fill the library with duplicate copies.
      if(featured && !stars.has(featured) && !tagNames(featured).length && !outputs.get(featured).modified) {
        if(opened===featured) opened=null
        cards.splice(cards.indexOf(featured),1)
        outputs.delete(featured)
        featured.remove()
      }
      featured=latest=null
      welcome.hidden=false
      get('[data-session-label]').textContent=t('草稿 · 角色设定','Draft · Character sheet')
      draftView()
      view(false)
      showDetails(false)
      grid.scrollTop=0
      refresh()
      guideStart()
    }
    const choose=card=>{
      selected.add(card)
      const n=selected.size
      refresh(t('勾选海鹦、信、邮包和围巾。','Select the puffin, letter, bag and scarf.')+'  '+n+'/4')
    }
    const dragStart=7350, dragEnd=8870
    const seek=tour(root,[
      [0,resetGuide],
      [1450,()=>{showMenu(get('[data-options=tag]'));root.dataset.cue='tag'}],
      [2900,()=>{
        showMenu(null)
        // Do not silently rewrite a tag the visitor has edited.
        if(example.every(card=>groups.get(aran).has(card))) tag=aran
        else format='png'
        refresh(t('勾选海鹦、信、邮包和围巾。','Select the puffin, letter, bag and scarf.'))
      }],
      ...example.map((card,i)=>[3970+710*i,()=>choose(card)]),
      [dragStart,()=>describe(1,t('将 4 张图一起拖入 Agent 对话。','Drag the four images into Agent chat together.'))],
      [dragEnd,()=>{release();attach([...selected])}],
      [11450,submit],
      [12300,()=>showProgress(1)],
      [13300,()=>showProgress(2)],
      [14400,finish],
      [17100,()=>{guided=false;autoOpen=true;openSheet()}]
    ],()=>{
      guided=autoOpen=false
      release()
      root.dataset.cue=''
      aids()
      // Once a message has been sent, finish that request even if the user takes over.
      if(pending) finish()
    },time=>{
      if(time>=dragStart && time<dragEnd) dragFrame(example,(time-dragStart)/(dragEnd-dragStart))
    })
    chapters.forEach((button,i)=>{
      button.onclick=()=>seek([6550,9450,15000,17100][i])
    })
    refresh()
    draftView()
    guideStart()
  }

  function contactSheet(root,icon,describe) {
    const get=selector=>$(root,selector)
    const panel=get('.dam-folio')
    const proof=get('.dam-page canvas')
    const pixels=canvas=>canvas.getContext('2d',{willReadFrequently:true})
    const composite=pixels(proof)
    const reset=get('[data-reset-positions]')
    const paper=proof.parentElement
    const tone=get('[data-sheet-color]')
    const layerList=get('.dam-layer-list')
    const preview=document.createElement('canvas')
    preview.width=320
    preview.height=200
    const fields=list(panel,'[data-offset]')
    const w=proof.width, h=proof.height
    let drawing, sources=[], revision=0, dark=false, example=false, selected=1, pending=false
    const refreshPosition=()=>{
      fields.forEach(input=>{
        input.disabled=selected===0 || selected>sources.length || drawing.children[selected].hidden
        input.value=drawing.children[selected][input.dataset.offset]
      })
    }
    function chooseLayer(index) {
      selected=index
      for(const row of layerList.children) {
        const active=Number(row.dataset.index)===index
        row.classList.toggle('is-selected',active)
        pressed(row.lastElementChild,active)
      }
      sources.forEach((o,i)=>{o.handle.hidden=!!drawing.children[i+1].hidden})
      refreshPosition()
    }
    const layerViews=[]
    function layers() {
      layerViews.length=0
      layerList.replaceChildren()
      drawing.children.forEach((layer,index)=>{
        const row=document.createElement('div')
        const eye=document.createElement('button')
        const select=document.createElement('button')
        const label=document.createElement('span')
        const thumbnail=document.createElement('canvas')
        thumbnail.width=56
        thumbnail.height=48
        row.className='dam-layer-row'
        row.dataset.index=index
        eye.type=select.type='button'
        eye.append(icon(1))
        eye.setAttribute('aria-label',t('显示图层 ','Show layer ')+layer.name)
        if(index===sources.length+1) eye.dataset.sheetNames=''
        pressed(eye,true)
        eye.onclick=()=>{
          const item=drawing.children[index]
          item.hidden=!item.hidden
          pressed(eye,!item.hidden)
          draw()
          chooseLayer(index)
          describe(3,t(item.hidden?'已隐藏图层 · ':'已显示图层 · ',item.hidden?'Layer hidden · ':'Layer visible · ')+item.name)
        }
        label.textContent=select.title=layer.name
        select.onclick=()=>chooseLayer(index)
        layerViews.push(thumbnail)
        select.append(thumbnail,label)
        row.append(eye,select)
        layerList.prepend(row)
      })
      layerList.scrollTop=0
    }
    function refreshThumbnails() {
      drawing.children.forEach(({canvas},i)=>{
        const ctx=pixels(layerViews[i])
        const ratio=Math.min(56/canvas.width,48/canvas.height)
        const width=ratio*canvas.width, height=ratio*canvas.height
        ctx.clearRect(0,0,56,48)
        ctx.drawImage(canvas,(56-width)/2,(48-height)/2,width,height)
      })
    }
    fields.forEach(input=>{
      input.onchange=()=>{
        if(!input.disabled && Number.isFinite(input.valueAsNumber)) {
          const item=drawing.children[selected]
          const next={left:item.left,top:item.top,[input.dataset.offset]:input.valueAsNumber}
          sources[selected-1].move(next.left,next.top)
        }
        refreshPosition()
      }
    })
    function draw() {
      composite.clearRect(0,0,w,h)
      for(const {canvas,left,top,hidden} of drawing.children) {
        if(!hidden) composite.drawImage(canvas,left,top)
      }

    }
    function updateTone() {
      pressed(tone,dark)
      $(tone,'span').textContent=dark?t('换浅色底','Light paper'):t('换深色底','Dark paper')
    }
    tone.onclick=()=>{
      dark=!dark
      const next=createDoc()
      next.children.forEach((item,i)=>{ item.hidden=!!drawing.children[i].hidden })
      drawing=next
      refreshThumbnails()
      draw()
      updateTone()
      describe(3,dark?t('已切换为深色底。','Switched to dark paper.'):t('已切换为浅色底。','Switched to light paper.'))
    }
    function lock(active) {
      pending=active
      for(const button of list(panel,'[data-save-sheet]')) button.disabled=active
      reset.disabled=active || !sources.some(o=>o.dx || o.dy)
      for(const box of [paper,layerList,get('.dam-position')]) box.inert=active
      tone.disabled=active
    }
    function store(record) {
      record.inputs=sources.map(({image,label,dx,dy})=>({image,label,dx,dy}))
      record.dark=dark
      record.hidden=drawing.children.map(layer=>!!layer.hidden)
      record.modified=dark || record.hidden.some(Boolean) || sources.some(s=>s.dx || s.dy)
      const ctx=pixels(preview)
      ctx.clearRect(0,0,preview.width,preview.height)
      ctx.drawImage(proof,0,0,preview.width,preview.height)
      record.preview=preview.toDataURL('image/webp',.92)
    }
    function create(record) {
      revision++
      example=record.example
      dark=!!record.dark
      sources=record.inputs.map(item=>({...item}))
      for(const handle of list(paper,'button')) handle.remove()
      drawing=createDoc()
      sources.forEach(addHandle)
      layers()
      record.hidden?.forEach((hidden,i)=>{
        drawing.children[i].hidden=hidden
        pressed(layerList.children[record.hidden.length-1-i].firstElementChild,!hidden)
      })
      chooseLayer(1)
      refreshThumbnails()
      draw()
      updateTone()
      lock(false)
    }
    function createDoc() {
      const children=[]
      function plane(name,left,top,width,height,paint) {
        const canvas=document.createElement('canvas')
        canvas.width=width
        canvas.height=height
        paint(pixels(canvas))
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
        ctx.fillText(example?t('云端邮差     角色设定','Sky Post     •     Character sheet')
          :t('云端邮差     素材选集','Sky Post     •     Asset selection'),w-76,119)
      })
      sources.forEach(({image,label,dx,dy},i)=>{
        const {left,top,width,bh}=positions[i]
        plane(label,left+dx,top+dy,width,bh,ctx=>{
          ctx.imageSmoothingQuality='high'
          ctx.drawImage(image,0,0,width,bh)
        })
      })
      plane(t('文件名','File labels'),0,0,w,h,ctx=>{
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
    // Handles sit outside the pixels. The preview and PSD share each layer's
    // position in document coordinates even after a resize or a paper change.
    function addHandle(source,index) {
      const handle=document.createElement('button')
      const layer=()=>drawing.children[index+1]
      const {width,height}=layer().canvas
      const x=layer().left-source.dx, y=layer().top-source.dy
      handle.type='button'
      handle.title=t('拖动或用方向键移动 ','Drag or use arrow keys to move ')+source.label
      handle.setAttribute('aria-label',handle.title)
      handle.style.width=(width/w*100)+'%'
      handle.style.height=(height/h*100)+'%'
      function place(left,top) {
        const item=layer()
        item.left=Math.max(0,Math.min(w-width,Math.round(left)))
        item.top=Math.max(0,Math.min(h-height,Math.round(top)))
        source.dx=item.left-x
        source.dy=item.top-y
        handle.style.left=(item.left/w*100)+'%'
        handle.style.top=(item.top/h*100)+'%'
      }
      function move(left,top) {
        place(left,top)
        draw()
        reset.disabled=!sources.some(o=>o.dx || o.dy)
        progressNote()
      }
      function progressNote() {
        refreshPosition()
        get('.dam-action-note').textContent=source.label+'  ·  X '+layer().left+'   Y '+layer().top
      }
      let drag
      handle.onfocus=()=>chooseLayer(index+1)
      handle.onpointerdown=event=>{
        if (!event.isPrimary || event.button!==0) return
        chooseLayer(index+1)
        const rect=proof.getBoundingClientRect()
        drag={id:event.pointerId, startX:event.clientX, startY:event.clientY,
          left:layer().left,top:layer().top,sx:w/rect.width,sy:h/rect.height}
        handle.setPointerCapture(event.pointerId)
        progressNote()
      }
      handle.onpointermove=event=>{
        if (drag?.id!==event.pointerId) return
        move(drag.left+(event.clientX-drag.startX)*drag.sx, drag.top+(event.clientY-drag.startY)*drag.sy)
      }
      handle.onpointercancel=event=>{
        if (drag?.id===event.pointerId) move(drag.left,drag.top)
      }
      handle.onlostpointercapture=()=>{drag=null}
      handle.onkeydown=event=>{
        const delta={ArrowLeft:[-1,0],ArrowRight:[1,0],ArrowUp:[0,-1],ArrowDown:[0,1]}[event.key]
        if (!delta) return
        event.preventDefault()
        const unit=event.shiftKey?10:1
        move(layer().left+delta[0]*unit,layer().top+delta[1]*unit)
      }
      place(layer().left,layer().top)
      source.reset=()=>place(x,y)
      source.handle=handle
      source.move=move
      paper.append(handle)
    }
    reset.onclick=()=>{
      sources.forEach(source=>source.reset())
      draw()
      refreshPosition()
      reset.disabled=true
      describe(3,t('已还原所有图片的位置','All images are back in place.'))
    }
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
        link.download=(example?'Sky-Post-Character.':'Sky-Post-Selection.')+format
        link.href=URL.createObjectURL(content)
        link.click()
        setTimeout(()=>URL.revokeObjectURL(link.href),30000)
      } catch {
        if (token===revision) get('.dam-action-note').textContent=t('导出失败，请重试。','Could not export. Try again.')
      } finally {if (token===revision) lock(false)}
    }
    return {create,store}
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
