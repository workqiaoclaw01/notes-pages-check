(() => {
  // for plugins: this page was built with --offline (opened from disk, maybe without a network)
  window.quartzOffline = true
  const assets = {}
  if (Object.keys(assets).length === 0) return
  const root = new URL("../../", document.currentScript.src)
  const local = (el) => {
    const attr = el instanceof HTMLScriptElement ? "src" : el instanceof HTMLLinkElement ? "href" : null
    const file = attr && assets[el.getAttribute(attr)]
    if (!file) return
    el.setAttribute(attr, new URL(file, root).href)
    el.removeAttribute("integrity")
    el.removeAttribute("crossorigin")
  }
  const fix = (nodes) => {
    for (const node of nodes) if (node instanceof Element) local(node)
    return nodes
  }
  const wrap = (proto, name, pick) => {
    const original = proto[name]
    proto[name] = function (...args) {
      fix(pick(args))
      return original.apply(this, args)
    }
  }
  wrap(Node.prototype, "appendChild", (a) => [a[0]])
  wrap(Node.prototype, "insertBefore", (a) => [a[0]])
  wrap(Node.prototype, "replaceChild", (a) => [a[0]])
  for (const name of ["append", "prepend", "before", "after", "replaceWith"]) {
    wrap(Element.prototype, name, (a) => a)
  }
})()
