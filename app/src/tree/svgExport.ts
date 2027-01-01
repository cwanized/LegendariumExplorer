import { applyConnectorScale } from './connectorStyles'

const PNG_EXPORT_SCALE = 4
const PNG_EXPORT_MAX_EDGE = 6400
const PNG_EXPORT_MIN_EDGE = 1800

function cloneWorkspaceSvg(source: SVGSVGElement, copyTextStyles = false): SVGSVGElement {
  const clone = source.cloneNode(true) as SVGSVGElement
  if (!copyTextStyles) return clone

  const originalLabels = source.querySelectorAll('text')
  clone.querySelectorAll('text').forEach((label, index) => {
    const style = getComputedStyle(originalLabels[index])
    for (const property of ['fill', 'font-family', 'font-size', 'font-weight', 'font-style']) {
      label.style.setProperty(property, style.getPropertyValue(property))
    }
  })
  const definitions = document.createElementNS('http://www.w3.org/2000/svg', 'defs')
  const images = new Map<string, string>()
  clone.querySelectorAll('image').forEach((image) => {
    const href = image.getAttribute('href')
    if (!href?.startsWith('data:image/png;base64,')) return
    let id = images.get(href)
    if (!id) {
      id = `workspace-export-image-${images.size}`
      const header = Uint8Array.from(atob(href.slice('data:image/png;base64,'.length, 'data:image/png;base64,'.length + 32)), (byte) => byte.charCodeAt(0))
      const data = new DataView(header.buffer)
      const width = data.getUint32(16)
      const height = data.getUint32(20)
      if (!width || !height) throw new Error('Invalid embedded PNG dimensions.')
      const symbol = document.createElementNS('http://www.w3.org/2000/svg', 'symbol')
      symbol.id = id
      symbol.setAttribute('viewBox', `0 0 ${width} ${height}`)
      const original = document.createElementNS('http://www.w3.org/2000/svg', 'image')
      original.setAttribute('href', href)
      original.setAttribute('width', String(width))
      original.setAttribute('height', String(height))
      symbol.append(original)
      definitions.append(symbol)
      images.set(href, id)
    }
    const use = document.createElementNS('http://www.w3.org/2000/svg', 'use')
    for (const attribute of image.attributes) {
      if (attribute.name !== 'href') use.setAttribute(attribute.name, attribute.value)
    }
    use.setAttribute('href', `#${id}`)
    image.replaceWith(use)
  })
  if (images.size > 0) clone.prepend(definitions)
  return clone
}

export function downloadText(filename: string, content: string, type: string) {
  const blob = new Blob([content], { type })
  const url = URL.createObjectURL(blob)
  const link = document.createElement('a')
  link.href = url
  link.download = filename
  link.click()
  URL.revokeObjectURL(url)
}

export async function exportSvgAsPng(svgElement: SVGSVGElement, filename: string, copyTextStyles = false) {
  const clone = cloneWorkspaceSvg(svgElement, copyTextStyles)
  if (copyTextStyles) {
    clone.setAttribute('width', String(svgElement.clientWidth || 1600))
    clone.setAttribute('height', String(svgElement.clientHeight || 900))
  }
  clone.setAttribute('xmlns', 'http://www.w3.org/2000/svg')
  clone.setAttribute('style', collectSvgThemeVariables(svgElement))
  if (clone.dataset.adaptiveConnectors) applyConnectorScale(clone, svgElement.clientWidth, svgElement.clientHeight)
  const serialized = new XMLSerializer().serializeToString(clone)
  const blob = new Blob([serialized], { type: 'image/svg+xml;charset=utf-8' })
  const url = URL.createObjectURL(blob)

  await new Promise<void>((resolve, reject) => {
    const image = new Image()
    image.onload = () => {
      const baseWidth = svgElement.clientWidth || 1600
      const baseHeight = svgElement.clientHeight || 900
      const scale = Math.min(PNG_EXPORT_SCALE, PNG_EXPORT_MAX_EDGE / Math.max(baseWidth, baseHeight))
      const width = Math.max(1, Math.round(baseWidth * scale))
      const height = Math.max(1, Math.round(baseHeight * scale))
      const canvas = document.createElement('canvas')
      canvas.width = width
      canvas.height = height
      const context = canvas.getContext('2d')

      if (!context) {
        URL.revokeObjectURL(url)
        reject(new Error('Unable to create canvas context.'))
        return
      }

      context.drawImage(image, 0, 0, width, height)
      canvas.toBlob((pngBlob) => {
        if (!pngBlob) {
          URL.revokeObjectURL(url)
          reject(new Error('Unable to create PNG export.'))
          return
        }

        const pngUrl = URL.createObjectURL(pngBlob)
        const link = document.createElement('a')
        link.href = pngUrl
        link.download = filename
        link.click()
        URL.revokeObjectURL(pngUrl)
        URL.revokeObjectURL(url)
        resolve()
      }, 'image/png')
    }
    image.onerror = () => {
      URL.revokeObjectURL(url)
      reject(new Error('Unable to load SVG for export.'))
    }
    image.src = url
  })
}

export async function exportSvgWithViewBoxAsPng(svgElement: SVGSVGElement, filename: string, viewBox: string, copyTextStyles = false) {
  const { width: exportWidth, height: exportHeight } = getHighResExportDimensions(viewBox)
  const clone = cloneWorkspaceSvg(svgElement, copyTextStyles)
  clone.setAttribute('xmlns', 'http://www.w3.org/2000/svg')
  clone.setAttribute('viewBox', viewBox)
  clone.setAttribute('width', String(exportWidth))
  clone.setAttribute('height', String(exportHeight))
  clone.setAttribute('style', collectSvgThemeVariables(svgElement))
  if (clone.dataset.adaptiveConnectors) applyConnectorScale(clone, exportWidth, exportHeight)

  const serialized = new XMLSerializer().serializeToString(clone)
  const blob = new Blob([serialized], { type: 'image/svg+xml;charset=utf-8' })
  const url = URL.createObjectURL(blob)

  await new Promise<void>((resolve, reject) => {
    const image = new Image()
    image.onload = () => {
      const canvas = document.createElement('canvas')
      canvas.width = exportWidth
      canvas.height = exportHeight
      const context = canvas.getContext('2d')

      if (!context) {
        URL.revokeObjectURL(url)
        reject(new Error('Unable to create export canvas.'))
        return
      }

      context.drawImage(image, 0, 0, canvas.width, canvas.height)
      canvas.toBlob((pngBlob) => {
        if (!pngBlob) {
          URL.revokeObjectURL(url)
          reject(new Error('Unable to create PNG export.'))
          return
        }

        const pngUrl = URL.createObjectURL(pngBlob)
        const link = document.createElement('a')
        link.href = pngUrl
        link.download = filename
        link.click()
        URL.revokeObjectURL(pngUrl)
        URL.revokeObjectURL(url)
        resolve()
      }, 'image/png')
    }
    image.onerror = () => {
      URL.revokeObjectURL(url)
      reject(new Error('Unable to load SVG for export.'))
    }
    image.src = url
  })
}

function getHighResExportDimensions(viewBox: string) {
  const [, , widthToken = '2200', heightToken = '1400'] = viewBox.trim().split(/\s+/)
  const viewBoxWidth = Math.max(1, Number(widthToken) || 2200)
  const viewBoxHeight = Math.max(1, Number(heightToken) || 1400)
  const longestSide = Math.max(viewBoxWidth, viewBoxHeight)
  const scale = Math.min(PNG_EXPORT_SCALE, PNG_EXPORT_MAX_EDGE / longestSide)
  const scaledWidth = Math.round(viewBoxWidth * scale)
  const scaledHeight = Math.round(viewBoxHeight * scale)

  if (scaledWidth >= PNG_EXPORT_MIN_EDGE || scaledHeight >= PNG_EXPORT_MIN_EDGE) {
    return {
      width: Math.min(PNG_EXPORT_MAX_EDGE, Math.max(1, scaledWidth)),
      height: Math.min(PNG_EXPORT_MAX_EDGE, Math.max(1, scaledHeight)),
    }
  }

  if (viewBoxWidth >= viewBoxHeight) {
    return {
      width: PNG_EXPORT_MIN_EDGE,
      height: Math.max(1, Math.round((viewBoxHeight / viewBoxWidth) * PNG_EXPORT_MIN_EDGE)),
    }
  }

  return {
    width: Math.max(1, Math.round((viewBoxWidth / viewBoxHeight) * PNG_EXPORT_MIN_EDGE)),
    height: PNG_EXPORT_MIN_EDGE,
  }
}

function collectSvgThemeVariables(svgElement: SVGSVGElement) {
  const computed = window.getComputedStyle(svgElement)
  const names = [
    '--workspace-tree-text',
    '--workspace-tree-muted',
    '--workspace-tree-border',
    '--workspace-tree-node-fill',
    '--workspace-tree-edge',
    '--workspace-tree-overlay',
    '--workspace-tree-accent',
    '--workspace-tree-accent-soft',
    '--workspace-tree-bg',
  ]

  return names
    .map((name) => `${name}:${computed.getPropertyValue(name).trim()}`)
    .join(';')
}
