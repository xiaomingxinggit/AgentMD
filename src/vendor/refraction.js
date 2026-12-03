/*! Adapted from xenitV1/liquid-glass-skill/assets/refraction.js
 * MIT License
 *
 * Copyright (c) 2026 Xenit (Mehmet)
 *
 * Permission is hereby granted, free of charge, to any person obtaining a copy
 * of this software and associated documentation files (the "Software"), to deal
 * in the Software without restriction, including without limitation the rights
 * to use, copy, modify, merge, publish, distribute, sublicense, and/or sell
 * copies of the Software, and to permit persons to whom the Software is
 * furnished to do so, subject to the following conditions:
 *
 * The above copyright notice and this permission notice shall be included in all
 * copies or substantial portions of the Software.
 *
 * THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR
 * IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY,
 * FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE
 * AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER
 * LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM,
 * OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE
 * SOFTWARE.
 */

const svgNamespace = 'http://www.w3.org/2000/svg'
const marker = '[data-vitra-refract]'
let nextFilterId = 0

export function supportsGlassRefraction() {
  const chromium = navigator.userAgentData?.brands?.some(({ brand }) => brand === 'Chromium')
    || (/Chrome\/\d+/.test(navigator.userAgent) && !/Firefox|FxiOS|EdgiOS|CriOS/.test(navigator.userAgent))
  return chromium && globalThis.CSS?.supports('backdrop-filter', 'url(#filter)') === true
}

// Xenit's signed distance and outward normal for a rounded rectangle.
function roundedRectField(x, y, halfWidth, halfHeight, radius) {
  const qx = Math.abs(x) - (halfWidth - radius)
  const qy = Math.abs(y) - (halfHeight - radius)
  const sx = x < 0 ? -1 : 1
  const sy = y < 0 ? -1 : 1
  if (qx > 0 && qy > 0) {
    const length = Math.hypot(qx, qy)
    return { distance: length - radius, nx: qx / length * sx, ny: qy / length * sy }
  }
  return qx > qy
    ? { distance: qx - radius, nx: sx, ny: 0 }
    : { distance: qy - radius, nx: 0, ny: sy }
}

function displacementMap(width, height, radius, bezel, magnify) {
  // Scale a bounded map to the element's full filter region, including on wide panels.
  const resolution = Math.min(1, 512 / Math.max(width, height))
  const canvas = document.createElement('canvas')
  canvas.width = Math.max(1, Math.round(width * resolution))
  canvas.height = Math.max(1, Math.round(height * resolution))
  const context = canvas.getContext('2d')
  if (!context) return null

  const image = context.createImageData(canvas.width, canvas.height)
  const halfWidth = canvas.width / 2
  const halfHeight = canvas.height / 2
  const rim = bezel * resolution
  // Keep magnification inside the rim's displacement budget. Increasing the
  // SVG scale here would amplify RGB separation as well as zoom.
  const zoom = Math.min(.25, Math.max(width, height) * magnify / bezel)
  for (let py = 0; py < canvas.height; py++) {
    for (let px = 0; px < canvas.width; px++) {
      const x = px + .5 - halfWidth
      const y = py + .5 - halfHeight
      const field = roundedRectField(x, y, halfWidth, halfHeight, radius * resolution)
      const inside = -field.distance
      let pull = 0
      if (inside < rim && inside > -1) {
        const t = 1 - Math.max(0, inside) / rim
        pull = Math.pow(t * t * (3 - 2 * t), 1.6)
      }
      const offset = (py * canvas.width + px) * 4
      const shiftX = Math.max(-1, Math.min(1, field.nx * pull + x / halfWidth * zoom))
      const shiftY = Math.max(-1, Math.min(1, field.ny * pull + y / halfHeight * zoom))
      image.data[offset] = Math.round(128 - shiftX * 127)
      image.data[offset + 1] = Math.round(128 - shiftY * 127)
      image.data[offset + 2] = 128
      image.data[offset + 3] = 255
    }
  }
  context.putImageData(image, 0, 0)
  return canvas.toDataURL('image/png')
}

function svgElement(tag, attributes = {}) {
  const node = document.createElementNS(svgNamespace, tag)
  for (const [key, value] of Object.entries(attributes)) node.setAttribute(key, String(value))
  return node
}

function numberOption(element, name, fallback, min, max) {
  const value = parseFloat(element.getAttribute(name))
  return Math.min(max, Math.max(min, Number.isFinite(value) ? value : fallback))
}

// Xenit's RGB dispersion: sample the same photograph at three slightly
// different offsets, then recombine the isolated colour channels.
function appendBend(filter, scale, dispersion) {
  function addDisplacement(amount, result) {
    filter.append(svgElement('feDisplacementMap', {
      in: 'SourceGraphic', in2: 'map', scale: amount.toFixed(2),
      xChannelSelector: 'R', yChannelSelector: 'G', result,
    }))
  }
  if (!dispersion) {
    addDisplacement(scale, 'bent')
    return
  }
  const matrices = [
    '1 0 0 0 0  0 0 0 0 0  0 0 0 0 0  0 0 0 1 0',
    '0 0 0 0 0  0 1 0 0 0  0 0 0 0 0  0 0 0 1 0',
    '0 0 0 0 0  0 0 0 0 0  0 0 1 0 0  0 0 0 1 0',
  ]
  for (const [index, matrix] of matrices.entries()) {
    addDisplacement(scale * (1 - index * dispersion), 'bent' + index)
    filter.append(svgElement('feColorMatrix', {
      in: 'bent' + index, type: 'matrix', values: matrix, result: 'color' + index,
    }))
  }
  filter.append(
    svgElement('feComposite', { in: 'color0', in2: 'color1', operator: 'arithmetic', k2: 1, k3: 1, result: 'rg' }),
    svgElement('feComposite', { in: 'rg', in2: 'color2', operator: 'arithmetic', k2: 1, k3: 1 }),
  )
}

export function createGlassRefraction(host, initialBlur = 0, componentSelector = '') {
  const selector = componentSelector ? marker + ', ' + componentSelector : marker
  const entries = new Map()
  const maps = new Map()
  let blur = initialBlur
  let disposed = false
  const svg = svgElement('svg', { width: 0, height: 0, 'aria-hidden': 'true' })
  svg.style.cssText = 'position:absolute;overflow:hidden;pointer-events:none'
  const definitions = svgElement('defs')
  svg.append(definitions)

  function applyStyle(element, entry) {
    const clear = element.classList.contains('glass-clear')
    const regularBlur = element.hasAttribute('data-vitra-refract') ? blur : Math.round(blur * 18) / 100
    const defaultBlur = clear ? .5 : regularBlur
    const localBlur = numberOption(element, 'data-refract-blur', defaultBlur, 0, 64)
    const value = 'url(#' + entry.filter.id + ') blur(' + localBlur + 'px) saturate(var(--glass-saturation, 160%))'
    if (element.style.getPropertyValue('backdrop-filter') !== value) {
      element.style.setProperty('backdrop-filter', value)
    }
    entry.applied = element.style.getPropertyValue('backdrop-filter')
    if (!element.classList.contains('is-refracting')) element.classList.add('is-refracting')
  }

  function clearFilter(element, entry) {
    if (entry.applied && element.style.getPropertyValue('backdrop-filter') === entry.applied) {
      if (entry.previous) element.style.setProperty('backdrop-filter', entry.previous, entry.priority)
      else element.style.removeProperty('backdrop-filter')
    }
    if (element.classList.contains('is-refracting')) element.classList.remove('is-refracting')
    entry.applied = ''
    entry.geometry = ''
    entry.filter.remove()
    if (!definitions.childElementCount) svg.remove()
  }

  function render(element) {
    const entry = entries.get(element)
    if (!entry?.visible || disposed) return
    // offset sizes exclude CSS transforms, e.g. while a capsule is being dragged
    // or a portal is entering. The SVG map uses the surface's local geometry.
    const width = element.offsetWidth
    const height = element.offsetHeight
    const strength = numberOption(element, 'data-vitra-refract', 1, 0, 2)
    if (width < 8 || height < 8 || strength === 0) {
      clearFilter(element, entry)
      return
    }
    const corner = getComputedStyle(element).borderTopLeftRadius
    const size = parseFloat(corner) || 0
    const radius = Math.min(corner.endsWith('%') ? Math.min(width, height) * size / 100 : size,
      width / 2, height / 2)
    const bezel = numberOption(element, 'data-refract-bezel',
      Math.max(8, Math.min(20, radius * .5 || 12)), 1, Math.min(width, height) * .32)
    const magnify = numberOption(element, 'data-refract-magnify', 0, 0, .5)
    const dispersion = numberOption(element, 'data-refract-dispersion', .04, 0, .2)
    const scale = Math.round(bezel * 1.2 * strength)
    const shapeKey = [width, height, radius, bezel, magnify].join('/')
    const signature = [shapeKey, strength, dispersion].join('/')
    if (entry.geometry !== signature) {
      let map = maps.get(shapeKey)
      if (!map) {
        map = displacementMap(width, height, radius, bezel, magnify)
        if (!map) return
        if (maps.size >= 48) maps.delete(maps.keys().next().value)
        maps.set(shapeKey, map)
      }
      const filter = entry.filter
      filter.setAttribute('width', String(width))
      filter.setAttribute('height', String(height))
      filter.replaceChildren(
        svgElement('feImage', { href: map, x: 0, y: 0, width, height, preserveAspectRatio: 'none', result: 'raw' }),
        svgElement('feGaussianBlur', { in: 'raw', stdDeviation: Math.max(1.5, bezel * .25).toFixed(1), result: 'map' }),
      )
      appendBend(filter, scale, dispersion)
      if (!svg.isConnected) host.ownerDocument.body.append(svg)
      if (!filter.isConnected) definitions.append(filter)
      entry.geometry = signature
    }
    applyStyle(element, entry)
  }

  const sizes = new ResizeObserver(changes => {
    for (const { target } of changes) render(target)
  })
  const visibility = new IntersectionObserver(changes => {
    for (const { target, isIntersecting } of changes) {
      const entry = entries.get(target)
      if (!entry || disposed) continue
      entry.visible = isIntersecting
      if (isIntersecting) render(target)
      else if (entry.applied) clearFilter(target, entry)
    }
  }, { rootMargin: '96px' })

  function release(element) {
    const entry = entries.get(element)
    if (!entry) return
    visibility.unobserve(element)
    sizes.unobserve(element)
    clearFilter(element, entry)
    entries.delete(element)
  }

  function eligible(element) {
    if (!element.matches(selector) || element.closest('[data-no-xenit]')) return false
    return element.hasAttribute('data-vitra-refract') || !element.parentElement?.closest(marker)
  }

  function track(element) {
    if (!eligible(element)) {
      release(element)
      return
    }
    if (entries.has(element)) {
      render(element)
      return
    }
    const filter = svgElement('filter', {
      id: 'vitra-xenit-' + (++nextFilterId), x: 0, y: 0,
      filterUnits: 'userSpaceOnUse', 'color-interpolation-filters': 'sRGB',
    })
    entries.set(element, { filter, geometry: '', applied: '', visible: false,
      previous: element.style.getPropertyValue('backdrop-filter'),
      priority: element.style.getPropertyPriority('backdrop-filter') })
    sizes.observe(element)
    visibility.observe(element)
  }

  function refresh(subtree = host) {
    if (disposed || !(subtree instanceof HTMLElement) || !host.contains(subtree)) return
    if (entries.has(subtree) || subtree.matches(selector)) track(subtree)
    for (const element of subtree.querySelectorAll(selector)) {
      if (element instanceof HTMLElement) track(element)
    }
  }

  const mutations = new MutationObserver(records => {
    if (disposed) return
    let removed = false
    for (const record of records) {
      const target = record.target
      // The filter graph is SVG. Its primitives are never candidates and its
      // updates never require rescanning the page or touching native inputs.
      if (!(target instanceof HTMLElement)) continue
      if (record.type === 'childList') {
        for (const node of record.addedNodes) refresh(node)
        if (!removed) removed = Array.from(record.removedNodes).some(node => node instanceof HTMLElement)
      } else if (record.attributeName === 'data-vitra-refract' || record.attributeName === 'data-no-xenit') {
        refresh(target)
      } else if (record.attributeName === 'class') {
        const oldClasses = (record.oldValue || '').split(/\s+/).filter(name => name && name !== 'is-refracting')
        const classes = Array.from(target.classList).filter(name => name !== 'is-refracting')
        if (classes.join(' ') === oldClasses.join(' ') && Boolean(entries.get(target)?.applied) === target.classList.contains('is-refracting')) continue
        if (entries.has(target) || target.matches(selector)) track(target)
      } else if (entries.has(target)) render(target)
    }
    if (removed) for (const element of entries.keys()) if (!host.contains(element)) release(element)
  })
  mutations.observe(host, {
    childList: true, subtree: true, attributes: true, attributeOldValue: true,
    attributeFilter: ['class', 'data-vitra-refract', 'data-no-xenit', 'data-refract-bezel',
      'data-refract-magnify', 'data-refract-blur', 'data-refract-dispersion'],
  })
  refresh()

  return {
    refresh,
    setBlur(value) {
      if (value === blur || !Number.isFinite(value)) return
      blur = value
      for (const [element, entry] of entries) if (entry.geometry) applyStyle(element, entry)
    },
    dispose() {
      disposed = true
      mutations.disconnect()
      visibility.disconnect()
      sizes.disconnect()
      for (const [element, entry] of entries) clearFilter(element, entry)
      entries.clear()
      maps.clear()
      svg.remove()
    },
  }
}
