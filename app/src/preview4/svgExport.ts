export function cloneWorkspaceSvg(source: SVGSVGElement): SVGSVGElement {
  const clone = source.cloneNode(true) as SVGSVGElement
  if (!source.closest('.preview4-root')) return clone

  const originalLabels = source.querySelectorAll('text')
  clone.querySelectorAll('text').forEach((label, index) => {
    const style = getComputedStyle(originalLabels[index])
    for (const property of ['fill', 'font-family', 'font-size', 'font-weight', 'font-style']) {
      label.style.setProperty(property, style.getPropertyValue(property))
    }
  })
  return clone
}
