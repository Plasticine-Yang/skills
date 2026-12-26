import '@fontsource-variable/fraunces/full.css'
import '@fontsource-variable/geist'
import './tokens.css'
import './site.css'

const announcer = document.getElementById('copy-announcer')

for (const button of document.querySelectorAll('button[data-copy]')) {
  const defaultLabel = button.textContent?.trim() || '复制'
  let timer = null

  button.addEventListener('click', async () => {
    const text = button.dataset.copy ?? ''
    if (timer) window.clearTimeout(timer)

    try {
      await navigator.clipboard.writeText(text)
      button.textContent = '已复制'
      if (announcer) announcer.textContent = `已复制命令：${text}`
    } catch {
      button.textContent = '复制失败'
      if (announcer) announcer.textContent = '复制失败，请手动选中命令复制。'
    }

    timer = window.setTimeout(() => {
      button.textContent = defaultLabel
    }, 1600)
  })
}

const categoryNav = document.querySelector('.category-nav')
if (categoryNav) {
  const navLinks = Array.from(categoryNav.querySelectorAll('a[href^="#"]'))
  const linkById = new Map(
    navLinks.map((link) => [link.getAttribute('href')?.slice(1) ?? '', link])
  )
  const sections = Array.from(document.querySelectorAll('.category-section[id]'))

  const setActive = (id, centerPill = false) => {
    for (const link of navLinks) {
      if (link.getAttribute('href') === `#${id}`) {
        link.setAttribute('aria-current', 'location')
        if (centerPill && categoryNav.scrollWidth > categoryNav.clientWidth) {
          const left = link.offsetLeft - (categoryNav.clientWidth - link.offsetWidth) / 2
          categoryNav.scrollTo({ left: Math.max(0, left), behavior: 'auto' })
        }
      } else {
        link.removeAttribute('aria-current')
      }
    }
  }

  if (window.location.hash) {
    const initialId = window.location.hash.slice(1)
    if (linkById.has(initialId)) setActive(initialId, true)
  } else if (sections[0]?.id) {
    setActive(sections[0].id)
  }

  if ('IntersectionObserver' in window) {
    const observer = new IntersectionObserver(
      (entries) => {
        const visible = entries
          .filter((entry) => entry.isIntersecting)
          .sort((a, b) => a.boundingClientRect.top - b.boundingClientRect.top)
        const topEntry = visible[0]
        if (topEntry?.target?.id) {
          setActive(topEntry.target.id, true)
        }
      },
      { rootMargin: '-96px 0px -55% 0px', threshold: 0 }
    )

    for (const section of sections) observer.observe(section)
  }

  window.addEventListener('hashchange', () => {
    const hashId = window.location.hash.slice(1)
    if (linkById.has(hashId)) setActive(hashId, true)
  })
}
