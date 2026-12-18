// Each preview is composited from its own PSD. Layout changes retain the
// current composition and layer visibility. Downloads always contain all layers.
(() => {
  'use strict'
  const desk = document.querySelector('.print-bench')
  const find = selector => desk.querySelector(selector)
  const buttons = selector => Array.from(desk.querySelectorAll(selector))
  const versions = buttons('[data-format]')
  const choices = buttons('[data-composition]')
  const layers = buttons('[data-visibility]')
  const boards = buttons('[data-artboard]')
  const files = buttons('[data-psd]')
  const spread = find('[data-lift]')
  const reset = find('[data-restore]')
  const display = find('.proof-strip')
  const pressed = b => b.getAttribute('aria-pressed') === 'true'
  const set = (b, value) => b.setAttribute('aria-pressed', String(value))
  const select = (list, target) => list.forEach(b => set(b, b === target))
  // File digests and sizes come from the PSDs shipped with the project.
  const catalog = {
    "wide": {"webp":"8abb931385","psd":"c60b433e9c","mb":"20.2","scene":"a774f20ba7","type":"79acbcf375","person":"d057ba5438","water":"7974c35c47","product":"d1a2677b5f","fruit":"b38e9b9e9b"},
    "square": {"webp":"f33fd48ad9","psd":"ebcd15b3e9","mb":"16.4","scene":"983e481425","type":"039dcf4a69","person":"8d16e0db88","water":"47dce0d204","product":"adeab5da64","fruit":"4c8e10d37d"},
    "poster": {"webp":"8ae18d6f4c","psd":"36652aafdd","mb":"21.0","scene":"d7bd25db9a","type":"840fccfdbf","person":"b03d1c16b7","water":"3d292b9a44","product":"16e072f4ab","fruit":"04d7c9efc0"},
    "panorama": {"webp":"9e953b343c","psd":"7c56511f1f","mb":"22.6","scene":"b03e72d0db","type":"9ce3648528","person":"f6e690ac54","water":"230d5865b0","product":"3dfd45bb2e","fruit":"c53652c8a6"},
    "macro-wide": {"webp":"ee30b090eb","psd":"bb8a51182a","mb":"11.1","scene":"71176d95d7","type":"5eb2334973","person":"5a35ba55d3","water":"78dd35847f","product":"c2235e06d6","fruit":"76d719a4ea"},
    "macro-square": {"webp":"e8ee8a3792","psd":"f20d87e346","mb":"9.6","scene":"f2c31cc7a9","type":"216ca304d9","person":"1f217bbde7","water":"36754d0a70","product":"3982fbd81f","fruit":"e2d2c84514"},
    "macro-poster": {"webp":"34603c40ad","psd":"68d9d20cd4","mb":"12.5","scene":"534ff6abff","type":"6586c58c85","person":"8c0a7eec26","water":"86d75a035e","product":"fee147e1c4","fruit":"a0fddf22ae"},
    "macro-panorama": {"webp":"b99a8653ab","psd":"a986db7af8","mb":"11.1","scene":"3e7b762c2a","type":"9ca296087f","person":"bd62a78127","water":"628ee1ce11","product":"50152ba594","fruit":"30b4730d78"},
    "portrait-wide": {"webp":"4f7e09d31b","psd":"3713311a11","mb":"11.4","scene":"44403f51c6","type":"7e6b459a8c","person":"0a10de60d4","water":"c220920ba5","product":"215855f7b7","fruit":"cc4db1a1de"},
    "portrait-square": {"webp":"9831bba264","psd":"afbcbccb3f","mb":"8.7","scene":"bb49afda9f","type":"ca1116f2ea","person":"ccb64eab73","water":"bb4e9825f1","product":"892a1d1551","fruit":"d4056500ec"},
    "portrait-poster": {"webp":"c679ed9949","psd":"fca55fba02","mb":"11.1","scene":"9d28de457f","type":"598623e067","person":"a8ab29c1b0","water":"84607c1d8a","product":"288efc94c4","fruit":"a2a972ca17"},
    "portrait-panorama": {"webp":"df9b5e9319","psd":"e4f1c90325","mb":"12.3","scene":"dbe4ffc4b3","type":"8f71d54aec","person":"c600c27fbd","water":"d359514148","product":"99332ba5f2","fruit":"52f751d105"},
    "centre-wide": {"webp":"1c1bd92a17","psd":"a0828268b0","mb":"9.7","scene":"b6b6fedc31","type":"2837c32898","person":"db6e5d3def","water":"1b3903c115","product":"c82c4e0cf9","fruit":"0cf23330e9"},
    "centre-square": {"webp":"df97875ecb","psd":"eceef33a2f","mb":"8.0","scene":"c5c92b92c9","type":"473d1f8bea","person":"0aa70fd9af","water":"c7cb8b4452","product":"1f0612ff7e","fruit":"ef039a79cd"},
    "centre-poster": {"webp":"81eb49c577","psd":"de2b4073f6","mb":"10.9","scene":"73555a1339","type":"219621c97e","person":"89fa64a5cb","water":"2d626054dd","product":"f664eaad06","fruit":"5404cdfbe4"},
    "centre-panorama": {"webp":"ec1b8d3866","psd":"02a9dc148f","mb":"10.7","scene":"6847d06d58","type":"50466f92fd","person":"f67e5a5cd2","water":"4bc9497019","product":"554d20fd68","fruit":"ec0bbfda5b"}
  }
  const stack = {
    base: ['scene', 'type', 'water', 'person', 'product', 'fruit'],
    macro: ['scene', 'water', 'person', 'product', 'fruit', 'type'],
    portrait: ['scene', 'water', 'person', 'product', 'fruit', 'type'],
    centre: ['scene', 'water', 'person', 'type', 'product', 'fruit']
  }
  const url = (file, hash) => '/media/editions/' + file + '?v=' + hash
  // Keep the previous proof intact until all six planes of the new one
  // can be displayed together, even when the visitor changes their mind.
  let loading = null
  async function arrange(proof, choice) {
    if (loading?.proof === proof && loading.choice === choice) return
    loading = null
    const name = choice.dataset.composition
    if ((proof.dataset.layout || 'base') === name) return
    const format = proof.dataset.proof
    const prefix = name === 'base' ? '' : name + '-'
    const key = prefix + format
    const entry = catalog[key]
    const job = loading = { proof, choice }
    const planes = stack[name].map((layer, index) => {
      const img = new Image(Number(proof.dataset.width), Number(proof.dataset.height))
      img.dataset.plane = layer
      img.alt = ''
      const suffix = name === 'base' && layer === 'scene' ? '-0' : ''
      img.src = url(key + '-' + layer + suffix + '.webp', entry[layer])
      img.style.setProperty('--z', index - 2.5)
      return img
    })
    try {
      await Promise.all(planes.map(img => img.decode()))
    } catch {
      if (loading !== job) return
      loading = null
      select(choices, choices.find(b => b.dataset.composition === (proof.dataset.layout || 'base')))
      sync()
      syncReturn()
      find('[data-resolution]').textContent = t('加载失败，请重新选取构图', 'Could not load. Select a layout to retry.')
      return
    }
    if (loading !== job) return
    loading = null
    proof.replaceChildren(...planes)
    proof.dataset.layout = name
    proof.href = url(key + '.webp', entry.webp)
    proof.dataset.originalTitle ||= proof.dataset.title
    proof.dataset.title = proof.dataset.originalTitle + ' · ' + choice.textContent.trim()
    const file = files.find(f => f.dataset.psd === format)
    file.href = url(key + '.psd', entry.psd)
    file.download = 'Yuzu-Sparkling-' + prefix + proof.dataset.width + 'x' + proof.dataset.height + '.psd'
    file.querySelector('span').textContent = entry.mb + ' MB'
    sync()
    syncReturn()
  }
  let active = boards[0]
  const prefersStill = matchMedia('(prefers-reduced-motion: reduce)')

  function sync() {
    const choice = choices.find(pressed)
    const proof = active.querySelector('[data-proof]')
    arrange(proof, choice)
    const visibility = new Map(layers.map(b => [b.dataset.visibility, pressed(b)]))
    visibility.set('water', visibility.get('fruit'))
    for (const img of proof.children) img.hidden = !visibility.get(img.dataset.plane)
    find('[data-resolution]').textContent = proof.dataset.width + ' × ' + proof.dataset.height
    display.classList.toggle('lifted', pressed(spread))
    reset.disabled = !pressed(spread) && choice === choices[0] && layers.every(pressed)
  }

  for (const button of versions) {
    button.addEventListener('click', () => {
      if (pressed(button)) return
      const format = button.dataset.format
      select(versions, button)
      for (const link of files) link.hidden = link.dataset.psd !== format
      for (const board of boards) {
        board.hidden = board.dataset.artboard !== format
        if (!board.hidden) active = board
      }
      sync()
      if (!prefersStill.matches) active.animate([{opacity:.55, scale:'.97'},{opacity:1,scale:'1'}], {duration:260,easing:'ease-out'})
    })
  }
  for (const button of choices) {
    button.addEventListener('click', () => {
      if (pressed(button)) return
      select(choices, button)
      sync()
    })
  }
  for (const button of [...layers, spread]) {
    button.addEventListener('click', () => {
      set(button, !pressed(button))
      sync()
    })
  }
  reset.addEventListener('click', () => {
    for (const layer of layers) set(layer, true)
    select(choices, choices[0])
    set(spread, false)
    sync()
  })
  find('[data-fullproof]').addEventListener('click', () => active.querySelector('[data-proof]').click())

  // The campaign and the editor address the same 16 source documents.
  // Each placement keeps its own layout and approval, including on undo.
  const campaign = document.querySelector('#campaign')
  const zh = document.documentElement.lang === 'zh-CN'
  const t = (cn,en) => zh ? cn : en
  const one = selector => campaign.querySelector(selector)
  const outputs = Array.from(campaign.querySelectorAll('[data-output]'))
  const feedback = Array.from(campaign.querySelectorAll('[data-revise]'))
  const report = one('[data-update]')
  const back = one('[data-undo-art]')
  const download = one('[data-save-art]')
  const layered = one('[data-psd-set]')
  const pending = one('[data-collect-status]')
  const returnTools = find('.return-set')
  const accept = find('[data-apply-proof]')
  const changes = []
  sync()
  const assetKey = (format,layout) => (layout==='base'?'':layout+'-') + format
  const proofFor = id => outputs.find(item=>item.dataset.output===id)
  const locked = item => pressed(item.querySelector('[data-protect]'))
  const titleOf = item => item.querySelector('strong').textContent
  const variantName = layout => choices.find(b=>b.dataset.composition===layout).textContent.trim()
  function snapshot() {
    return outputs.map(item=>{
      const {output:format,layout} = item.dataset
      const key = assetKey(format,layout)
      return {format,layout,key,fixed:locked(item),name:titleOf(item),entry:catalog[key]}
    })
  }
  let request = 0
  function syncReturn() {
    if (returnTools.hidden) return
    const item = proofFor(active.dataset.artboard)
    const layout = choices.find(pressed).dataset.composition
    const same = layout===item.dataset.layout
    accept.disabled = !!loading || locked(item) || same
    accept.textContent = locked(item) ? t('此图已锁定','Locked')
      : same ? t('已在组图中','In set') : t('采用此构图','Use layout')
    accept.title = t('只采用构图。图层开关用于预览。','Applies the composition. Layer visibility is preview only.')
  }
  desk.addEventListener('click',syncReturn)
  function refresh() {
    for (const item of outputs) {
      const title = titleOf(item)
      const protect = item.querySelector('[data-protect]')
      const stays = locked(item)
      const action = (stays?t('解锁','Unlock '):t('锁定','Lock '))+title
      protect.setAttribute('aria-label',action)
      protect.title = action
      const edit = item.querySelector('.artwork')
      edit.setAttribute('aria-label',t('编辑构图','Edit layout')+' · '+title+' · '+variantName(item.dataset.layout))
    }
    back.disabled = !changes.length
    const open = outputs.filter(item=>!locked(item))
    for(const button of feedback) {
      button.disabled = !open.length
      set(button, open.length>0 && open.every(item=>button.dataset.revise===item.dataset.layout))
    }
    if (!download.disabled) pending.textContent=''
    const mb = Math.ceil(snapshot().reduce((sum,item)=>sum+Number(item.entry.mb),0))
    one('[data-total]').textContent = ' ~'+mb+' MB'
    syncReturn()
  }
  function describe() {
    const n = outputs.filter(locked).length
    if (n===4) return t('四张都已锁定。解锁想改的那张。','All four are locked. Unlock one to make a change.')
    return t('已锁定 '+n+' 张，可调整 '+(4-n)+' 张。',n+' locked, '+(4-n)+' available to edit.')
  }
  function cancelPending() {
    request++
    campaign.removeAttribute('aria-busy')
    for (const item of outputs) item.removeAttribute('data-updating')
    for (const button of feedback) button.removeAttribute('data-working')
  }
  function applySet(state,remember=true) {
    cancelPending()
    if (remember) {
      if (changes.length===20) changes.shift()
      changes.push(snapshot())
    }
    for (const {format,layout,key,fixed,entry} of state) {
      const item = proofFor(format)
      set(item.querySelector('[data-protect]'),fixed)
      if(item.dataset.layout===layout) continue
      item.dataset.layout = layout
      const image = item.querySelector('img')
      image.src = url(key+'.webp',entry.webp)
      if (!prefersStill.matches) image.animate([{opacity:.22},{opacity:1}],{duration:300,easing:'ease-out'})
    }
    refresh()
  }
  function replaceLayout(item,layout) {
    const key = assetKey(item.format,layout)
    return {...item,layout,key,entry:catalog[key]}
  }
  for(const item of outputs) {
    const format = item.dataset.output
    const protect = item.querySelector('[data-protect]')
    protect.onclick = ()=>{
      applySet(snapshot().map(o=>o.format===format?{...o,fixed:!o.fixed}:o))
      report.textContent=describe()
    }
    item.querySelector('.artwork').onclick = ()=>{
      cancelPending()
      document.querySelector('#workspace [data-project="yuzu-campaign"]').click()
      reset.click()
      versions.find(b=>b.dataset.format===format).click()
      choices.find(b=>b.dataset.composition===item.dataset.layout).click()
      returnTools.hidden=false
      desk.dispatchEvent(new CustomEvent('campaign-open',{bubbles:true,detail:{
        fixed:locked(item),name:titleOf(item),layout:variantName(item.dataset.layout)
      }}))
      report.textContent=describe()
      syncReturn()
      choices.find(pressed).focus({preventScroll:true})
      desk.scrollIntoView({block:'center',behavior:prefersStill.matches?'instant':'smooth'})
    }
  }
  function returnToSet() {
    const item = proofFor(active.dataset.artboard)
    returnTools.hidden=true
    history.replaceState(null,'','#campaign')
    document.querySelectorAll('[data-lang]').forEach(el=>el.hash='#campaign')
    item.querySelector('.artwork').focus({preventScroll:true})
    campaign.scrollIntoView({block:'start',behavior:prefersStill.matches?'instant':'smooth'})
  }
  find('[data-return-set]').onclick = event=>{
    if (event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return
    event.preventDefault()
    returnToSet()
  }
  accept.onclick=()=>{
    const selected=active.dataset.artboard
    const item=proofFor(selected)
    if (locked(item)) return
    const layout=choices.find(pressed).dataset.composition
    applySet(snapshot().map(o=>o.format===selected?replaceLayout(o,layout):o))
    report.textContent=t('已单独更新'+titleOf(item)+'，其他三张不变。','Updated the '+titleOf(item).toLowerCase()+' only. The other three are unchanged.')
    returnToSet()
  }
  back.onclick=()=>{
    if (!changes.length) return
    applySet(changes.pop(),false)
    report.textContent=t('已撤销。','Undone. ')+describe()
  }
  function loadArt(src) {
    const image = new Image()
    image.src=src
    return image.decode().then(()=>image)
  }
  for (const button of feedback) button.onclick=async()=>{
    cancelPending()
    const id=request
    const state=snapshot()
    const updates=state.filter(row=>!row.fixed && row.layout!==button.dataset.revise)
    if (!updates.length) {
      report.textContent=t('可改的画幅已经是这版了。','All unlocked sizes already use this layout.')
      return
    }
    const next=state.map(o=>o.fixed?o:replaceLayout(o,button.dataset.revise))
    const targets=next.filter(o=>updates.some(u=>u.format===o.format))
    button.setAttribute('data-working','')
    campaign.setAttribute('aria-busy','true')
    if (!download.disabled) pending.textContent=''
    const names = targets.map(o=>o.name).join(zh?'、':', ')
    report.textContent=t('正在调取原图，重排','Preparing new layouts for ')+names+'…'
    for(const o of targets) proofFor(o.format).setAttribute('data-updating','')
    // An incomplete or superseded action must never change even one format.
    try {
      await Promise.all(targets.map(o=>loadArt(url(o.key+'.webp',o.entry.webp))))
      if (id!==request) return
      applySet(next)
      const held=state.filter(o=>o.fixed).map(o=>o.name).join(zh?'、':', ')
      const layout=variantName(button.dataset.revise)
      report.textContent=layout+t(' · 更新 '+targets.length+' 张。',' · '+targets.length+' updated. ')+
        (held?t(held+'不变。',held+' unchanged.'):t('点图可继续改构图。','Open any image to refine it.'))
    } catch {
      if (id!==request) return
      cancelPending()
      report.textContent=t('图片未能载入，保留原方案。请重试。','Could not load the artwork. Your previous set is intact.')
    }
  }
  refresh()


  // Export a snapshot. Fetch the much larger PSDs only by explicit request.
  async function bytes(src) {
    const response=await fetch(src)
    if (!response.ok) throw Error('missing file')
    return new Uint8Array(await response.arrayBuffer())
  }
  download.onclick=async()=>{
    if (download.disabled) return
    if (campaign.hasAttribute('aria-busy')) {
      pending.textContent=t('请等改稿完成。','Wait for the current edit to finish.')
      return
    }
    const state=snapshot(), withFiles=layered.checked
    download.disabled=layered.disabled=true
    pending.textContent=t('正在整理图片…','Preparing images…')
    try {
      const {zipSync}=await import(document.querySelector('[data-archive]').dataset.zipModule)
      const bundle={},nodes=[],edges=[]
      const sources=[...campaign.querySelectorAll('[data-origin]')]
      const original=(id,x,y,width,height,file,mime)=>{
        nodes.push({id,x,y,width,height,type:'file',file,mime})
      }
      const link=(fromNode,toNode,label)=>edges.push({id:fromNode+'-'+toNode,fromNode,toNode,
        fromSide:'right',toSide:'left',toEnd:'arrow',label})
      const brief=t('柚光气泡 · 投放方案','Yuzu · Campaign')
      nodes.push({id:'plan',type:'text',x:420,y:335,width:350,height:260,text:brief+'\n\n'+state.map(o=>
        o.name+' · '+variantName(o.layout)+(o.fixed?t('（锁定）',' (locked)'):'')).join('\n')})
      await Promise.all(sources.map(async(anchor,i)=>{
        const key=anchor.dataset.origin, name='Sources/'+key+'.webp'
        bundle[name]=await bytes(anchor.href)
        original(key,0,90+i*280,270,250,name,'image/webp')
        link(key,'plan',anchor.textContent.trim())
      }))
      const canvas=document.createElement('canvas')
      for(const [i,o] of state.entries()) {
        const art=await loadArt(url(o.key+'.webp',o.entry.webp))
        canvas.width=art.naturalWidth
        canvas.height=art.naturalHeight
        const file='Yuzu-'+o.format+'-'+canvas.width+'x'+canvas.height
        canvas.getContext('2d').drawImage(art,0,0)
        const blob=await new Promise(resolve=>canvas.toBlob(resolve,'image/png'))
        bundle[file+'.png']=new Uint8Array(await blob.arrayBuffer())
        const h=i<2?416:330, x=i%2?1920:950, y=i<2?60:566
        original(o.format,x,y,Math.round((h-30)*canvas.width/canvas.height),h,file+'.png','image/png')
        link('plan',o.format,o.name)
        if (withFiles) {
          pending.textContent=t('正在读取分层稿 ','Including PSDs ')+(i+1)+' / 4'
          bundle['PSD/'+file+'.psd']=await bytes(url(o.key+'.psd',o.entry.psd))
        }
      }
      bundle[brief+'.canvas']=new TextEncoder().encode(JSON.stringify({nodes,edges}))
      const linkFile=document.createElement('a')
      linkFile.href=URL.createObjectURL(new Blob([zipSync({'Yuzu':bundle},{level:0})],{type:'application/zip'}))
      linkFile.download='Yuzu-Campaign.zip'
      linkFile.click()
      setTimeout(()=>URL.revokeObjectURL(linkFile.href),30000)
      pending.textContent=t('已打包四张 PNG、原图和白板','Packed four PNGs, original assets and a board')+
        (withFiles?t('，含四份 PSD。',' plus four PSDs.'):t('。','.'))
    } catch {
      pending.textContent=t('文件未能全部载入，请重试。','Could not load every file. Please try again.')
    } finally {
      download.disabled=layered.disabled=false
    }
  }


})()
