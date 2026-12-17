// Each preview is composited from its own PSD. Layout changes retain the
// current lighting and layer visibility. Downloads always contain all layers.
(() => {
  'use strict'
  const desk = document.querySelector('.print-bench')
  const find = selector => desk.querySelector(selector)
  const buttons = selector => Array.from(desk.querySelectorAll(selector))
  const versions = buttons('[data-format]')
  const skies = buttons('[data-atmosphere]')
  const layers = buttons('[data-visibility]')
  const boards = buttons('[data-artboard]')
  const files = buttons('[data-psd]')
  const spread = find('[data-lift]')
  const reset = find('[data-restore]')
  const display = find('.proof-strip')
  const pressed = b => b.getAttribute('aria-pressed') === 'true'
  const set = (b, value) => b.setAttribute('aria-pressed', String(value))
  const select = (list, target) => list.forEach(b => set(b, b === target))
  const scene = find('[data-visibility="scene"]')
  let active = boards[0]
  const prefersStill = matchMedia('(prefers-reduced-motion: reduce)')

  function sync() {
    const light = skies.find(pressed)
    const proof = active.querySelector('[data-proof]')
    const backdrop = proof.querySelector('[data-plane="scene"]')
    const src = active.getAttribute('data-scene-' + light.dataset.atmosphere)
    if (src !== backdrop.getAttribute('src')) backdrop.src = src
    proof.dataset.atmosphere = light.dataset.atmosphere
    const visibility = new Map(layers.map(b => [b.dataset.visibility, pressed(b)]))
    visibility.set('water', visibility.get('fruit'))
    for (const img of proof.children) img.hidden = !visibility.get(img.dataset.plane)
    find('[data-resolution]').textContent = proof.dataset.width + ' × ' + proof.dataset.height
    display.classList.toggle('lifted', pressed(spread))
    reset.disabled = !pressed(spread) && light === skies[0] && layers.every(pressed)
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
  for (const button of skies) {
    button.addEventListener('click', () => {
      select(skies, button)
      set(scene, true)
      sync()
    })
    button.addEventListener('pointerenter', () => {
      if (!pressed(button)) new Image().src = active.getAttribute('data-scene-' + button.dataset.atmosphere)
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
    select(skies, skies[0])
    set(spread, false)
    sync()
  })
  find('[data-fullproof]').addEventListener('click', () => active.querySelector('[data-proof]').click())
  sync()
})()
