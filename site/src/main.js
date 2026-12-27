import '@fontsource-variable/fraunces/full.css'
import '@fontsource-variable/geist'
import './tokens.css'
import './site.css'
import catalog from './generated/designs.json'

const SVG_NS = 'http://www.w3.org/2000/svg'
const MODE_LABELS = {
  persuade: '落地页',
  operate: '产品界面',
  read: '阅读'
}
const THEME_LABELS = {
  light: '浅色',
  dark: '深色',
  dual: '双态'
}
const HEX_COLOR_RE = /^#(?:[0-9a-fA-F]{3}|[0-9a-fA-F]{4}|[0-9a-fA-F]{6}|[0-9a-fA-F]{8})$/

const announcer = document.getElementById('copy-announcer')

const announce = (message) => {
  if (!announcer) return
  announcer.textContent = ''
  window.requestAnimationFrame(() => {
    announcer.textContent = message
  })
}

const resolveAssetUrl = (path) => {
  const cleaned = String(path ?? '').replace(/^\/+/, '')
  const base = new URL(import.meta.env.BASE_URL, window.location.origin)
  return new URL(cleaned, base).href
}

const createSvgIcon = (paths) => {
  const svg = document.createElementNS(SVG_NS, 'svg')
  svg.setAttribute('viewBox', '0 0 24 24')
  svg.setAttribute('fill', 'none')
  svg.setAttribute('stroke', 'currentColor')
  svg.setAttribute('stroke-width', '2')
  svg.setAttribute('stroke-linecap', 'round')
  svg.setAttribute('stroke-linejoin', 'round')
  svg.setAttribute('aria-hidden', 'true')
  for (const def of paths) {
    const el = document.createElementNS(SVG_NS, def.tag)
    for (const [k, v] of Object.entries(def.attrs)) {
      el.setAttribute(k, v)
    }
    svg.appendChild(el)
  }
  return svg
}

const createArrowIcon = () =>
  createSvgIcon([
    { tag: 'path', attrs: { d: 'M7 7h10v10' } },
    { tag: 'path', attrs: { d: 'M7 17 17 7' } }
  ])

const createPlayIcon = () =>
  createSvgIcon([{ tag: 'polygon', attrs: { points: '7 5 19 12 7 19 7 5' } }])

const createPauseIcon = () =>
  createSvgIcon([
    { tag: 'line', attrs: { x1: '9', y1: '5', x2: '9', y2: '19' } },
    { tag: 'line', attrs: { x1: '15', y1: '5', x2: '15', y2: '19' } }
  ])

const flashButtonLabel = (button, tempLabel, defaultLabel, timerRef) => {
  if (timerRef.id) window.clearTimeout(timerRef.id)
  button.textContent = tempLabel
  timerRef.id = window.setTimeout(() => {
    button.textContent = defaultLabel
    timerRef.id = null
  }, 1600)
}

const copyText = async (text) => {
  if (navigator.clipboard?.writeText) {
    await navigator.clipboard.writeText(text)
    return
  }
  throw new Error('Clipboard API unavailable')
}

// Homepage install command copy buttons
for (const button of document.querySelectorAll('button[data-copy]')) {
  const defaultLabel = button.textContent?.trim() || '复制'
  const timerRef = { id: null }

  button.addEventListener('click', async () => {
    const text = button.dataset.copy ?? ''
    try {
      await copyText(text)
      flashButtonLabel(button, '已复制', defaultLabel, timerRef)
      announce(`已复制命令：${text}`)
    } catch {
      flashButtonLabel(button, '复制失败', defaultLabel, timerRef)
      announce('复制失败，请手动选中命令复制。')
    }
  })
}

// DESIGN.md gallery page
const designsRoot = document.getElementById('designs-root')
if (designsRoot) {
  const allCategories = Array.isArray(catalog?.categories) ? catalog.categories : []
  const allDesigns = Array.isArray(catalog?.designs) ? catalog.designs : []

  const categoryNav = document.getElementById('category-nav')
  const designsCount = document.getElementById('designs-count')
  const emptySection = document.getElementById('designs-empty')
  const emptyText = document.getElementById('designs-empty-text')
  const clearFiltersBtn = document.getElementById('clear-filters')
  const playbackToggleBtn = document.getElementById('playback-toggle')
  const playbackLabel = document.getElementById('playback-label')
  const modeButtons = Array.from(document.querySelectorAll('[data-filter-mode]'))
  const themeButtons = Array.from(document.querySelectorAll('[data-filter-theme]'))

  const dialog = document.getElementById('design-dialog')
  const dialogTitle = document.getElementById('dialog-title')
  const dialogMeta = document.getElementById('dialog-meta')
  const dialogClose = document.getElementById('dialog-close')
  const dialogCopy = document.getElementById('dialog-copy')
  const dialogDownload = document.getElementById('dialog-download')
  const dialogDemo = document.getElementById('dialog-demo')
  const dialogStatus = document.getElementById('dialog-status')
  const dialogStatusText = document.getElementById('dialog-status-text')
  const dialogRetry = document.getElementById('dialog-retry')
  const dialogPre = document.getElementById('dialog-pre')
  const dialogCode = document.getElementById('dialog-code')

  const reducedMotionQuery = window.matchMedia('(prefers-reduced-motion: reduce)')
  const finePointerQuery = window.matchMedia('(hover: hover) and (pointer: fine)')

  const state = {
    mode: 'all',
    theme: 'all',
    autoplayAll: false
  }

  const designTextCache = new Map()
  let sectionObserver = null
  let videoObserver = null
  let cardControllers = []
  let activeDialogDesign = null
  let dialogTriggerEl = null
  let dialogRequestSeq = 0
  const dialogCopyTimer = { id: null }

  const formatMeta = (design) => {
    const parts = []
    if (THEME_LABELS[design.theme]) parts.push(THEME_LABELS[design.theme])
    if (MODE_LABELS[design.mode]) parts.push(MODE_LABELS[design.mode])
    if (design.fonts) parts.push(design.fonts)
    return parts.join(' · ')
  }

  const fetchDesignText = async (design) => {
    const url = resolveAssetUrl(design.designPath)
    if (designTextCache.has(url)) return designTextCache.get(url)
    const response = await fetch(url)
    if (!response.ok) throw new Error(`HTTP ${response.status}`)
    const contentType = response.headers.get('content-type') || ''
    if (contentType.includes('text/html')) throw new Error('Unexpected HTML fallback response')
    const text = await response.text()
    designTextCache.set(url, text)
    return text
  }

  const syncPlaybackToggleUI = () => {
    if (!playbackToggleBtn || !playbackLabel) return
    const isReduced = reducedMotionQuery.matches
    const active = state.autoplayAll && !isReduced
    playbackToggleBtn.setAttribute('aria-pressed', active ? 'true' : 'false')
    const icon = playbackToggleBtn.querySelector('svg')
    const nextIcon = active ? createPauseIcon() : createPlayIcon()
    nextIcon.classList.add('playback-icon')
    if (icon) icon.replaceWith(nextIcon)

    if (isReduced) {
      playbackLabel.textContent = '手动播放'
      playbackToggleBtn.setAttribute('title', '已启用减少动态效果，仅支持单卡手动播放')
    } else {
      playbackLabel.textContent = active ? '全部自动播放' : '悬停播放'
      playbackToggleBtn.removeAttribute('title')
    }
  }

  const setCardToggleState = (ctrl, playing) => {
    ctrl.isPlaying = playing
    ctrl.toggleBtn.setAttribute('aria-pressed', playing ? 'true' : 'false')
    ctrl.toggleBtn.setAttribute(
      'aria-label',
      `${playing ? '暂停' : '播放'} ${ctrl.design.name} 预览`
    )
    const oldIcon = ctrl.toggleBtn.querySelector('svg')
    const nextIcon = playing ? createPauseIcon() : createPlayIcon()
    if (oldIcon) oldIcon.replaceWith(nextIcon)
    ctrl.preview.classList.toggle('is-playing', playing)
  }

  const ensureVideoSource = (ctrl) => {
    if (ctrl.videoError || ctrl.videoLoaded || !ctrl.design.videoPath) return
    ctrl.video.src = resolveAssetUrl(ctrl.design.videoPath)
    ctrl.videoLoaded = true
    ctrl.video.load()
  }

  const playCardVideo = (ctrl) => {
    if (ctrl.videoError || !ctrl.design.videoPath) return
    ensureVideoSource(ctrl)
    const playPromise = ctrl.video.play()
    if (playPromise && typeof playPromise.then === 'function') {
      playPromise
        .then(() => {
          if (!ctrl.video.paused) setCardToggleState(ctrl, true)
        })
        .catch(() => {
          if (ctrl.video.paused) setCardToggleState(ctrl, false)
        })
    } else if (!ctrl.video.paused) {
      setCardToggleState(ctrl, true)
    }
  }

  const pauseCardVideo = (ctrl, reset = false) => {
    ctrl.video.pause()
    if (reset && ctrl.videoLoaded) {
      try {
        ctrl.video.currentTime = 0
      } catch {
        // Ignore seek errors before metadata is ready
      }
    }
    setCardToggleState(ctrl, false)
  }

  const syncAllVideos = () => {
    const canAutoplay = state.autoplayAll && !reducedMotionQuery.matches
    for (const ctrl of cardControllers) {
      const shouldPlay =
        ctrl.manualLocked || (ctrl.isHovered && !reducedMotionQuery.matches) || (canAutoplay && ctrl.isVisible)
      if (shouldPlay) {
        playCardVideo(ctrl)
      } else {
        pauseCardVideo(ctrl, !canAutoplay && !ctrl.manualLocked && !ctrl.isHovered)
      }
    }
  }

  const setActiveCategoryLink = (id, centerPill = false) => {
    if (!categoryNav) return
    const navLinks = Array.from(categoryNav.querySelectorAll('a[href^="#"]'))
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

  const disconnectObservers = () => {
    if (sectionObserver) {
      sectionObserver.disconnect()
      sectionObserver = null
    }
    if (videoObserver) {
      videoObserver.disconnect()
      videoObserver = null
    }
  }

  const openDesignDialog = async (design, triggerEl) => {
    if (!dialog) return
    activeDialogDesign = design
    dialogTriggerEl = triggerEl ?? null

    if (dialogTitle) dialogTitle.textContent = design.name
    if (dialogMeta) dialogMeta.textContent = formatMeta(design)
    if (dialogDownload) {
      dialogDownload.href = resolveAssetUrl(design.designPath)
      dialogDownload.download = `${design.slug}-DESIGN.md`
    }
    if (dialogDemo) {
      dialogDemo.href = resolveAssetUrl(design.demoPath)
    }

    if (!dialog.open) {
      dialog.showModal()
    }

    await loadDialogContent(design)
  }

  const loadDialogContent = async (design) => {
    const seq = ++dialogRequestSeq
    if (dialogStatus && dialogStatusText && dialogRetry && dialogPre && dialogCode) {
      const cached = designTextCache.get(resolveAssetUrl(design.designPath))
      if (cached !== undefined) {
        dialogStatus.hidden = true
        dialogRetry.hidden = true
        dialogCode.textContent = cached
        dialogPre.hidden = false
        return
      }

      dialogPre.hidden = true
      dialogCode.textContent = ''
      dialogStatus.hidden = false
      dialogRetry.hidden = true
      dialogStatusText.textContent = '正在读取 DESIGN.md…'

      try {
        const text = await fetchDesignText(design)
        if (seq !== dialogRequestSeq) return
        dialogStatus.hidden = true
        dialogCode.textContent = text
        dialogPre.hidden = false
      } catch {
        if (seq !== dialogRequestSeq) return
        dialogPre.hidden = true
        dialogStatus.hidden = false
        dialogStatusText.textContent = '读取失败，请检查网络或稍后重试。'
        dialogRetry.hidden = false
      }
    }
  }

  const createDesignCard = (design) => {
    const article = document.createElement('article')
    article.className = 'design-card'
    article.dataset.slug = design.slug

    const swatches = Array.isArray(design.swatches)
      ? design.swatches.filter((c) => HEX_COLOR_RE.test(String(c)))
      : []

    // 16:9 dynamic preview stage
    const preview = document.createElement('div')
    preview.className = 'card-preview'
    if (swatches[0]) {
      preview.style.setProperty('--preview-bg', swatches[0])
    }

    const posterFallback = document.createElement('span')
    posterFallback.className = 'preview-fallback-label'
    posterFallback.setAttribute('aria-hidden', 'true')
    posterFallback.textContent = design.name

    const poster = document.createElement('img')
    poster.className = 'preview-poster'
    poster.loading = 'lazy'
    poster.decoding = 'async'
    poster.alt = `${design.name} 风格预览封面`
    if (design.posterPath) {
      poster.src = resolveAssetUrl(design.posterPath)
    } else {
      poster.hidden = true
      preview.classList.add('no-poster')
    }

    poster.addEventListener('error', () => {
      poster.hidden = true
      preview.classList.add('no-poster')
    })

    const video = document.createElement('video')
    video.className = 'preview-video'
    video.muted = true
    video.loop = true
    video.playsInline = true
    video.preload = 'none'
    video.setAttribute('muted', '')
    video.setAttribute('playsinline', '')
    video.setAttribute('aria-hidden', 'true')

    const toggleBtn = document.createElement('button')
    toggleBtn.type = 'button'
    toggleBtn.className = 'preview-toggle'
    toggleBtn.setAttribute('aria-label', `播放 ${design.name} 预览`)
    toggleBtn.setAttribute('aria-pressed', 'false')
    toggleBtn.appendChild(createPlayIcon())

    const ctrl = {
      card: article,
      preview,
      design,
      video,
      toggleBtn,
      isPlaying: false,
      manualLocked: false,
      isHovered: false,
      isVisible: false,
      videoLoaded: false,
      videoError: false
    }

    video.addEventListener('playing', () => {
      setCardToggleState(ctrl, true)
    })

    video.addEventListener('error', () => {
      ctrl.videoError = true
      video.hidden = true
      setCardToggleState(ctrl, false)
    })

    toggleBtn.addEventListener('click', () => {
      if (ctrl.isPlaying) {
        ctrl.manualLocked = false
        pauseCardVideo(ctrl, true)
      } else if (!ctrl.videoError && design.videoPath) {
        ctrl.manualLocked = true
        playCardVideo(ctrl)
      }
    })

    article.addEventListener('pointerenter', () => {
      if (!finePointerQuery.matches) return
      ctrl.isHovered = true
      if (!reducedMotionQuery.matches && !ctrl.manualLocked) {
        playCardVideo(ctrl)
      }
    })

    article.addEventListener('pointerleave', () => {
      if (!finePointerQuery.matches) return
      ctrl.isHovered = false
      const canAutoplay = state.autoplayAll && !reducedMotionQuery.matches
      if (!ctrl.manualLocked && !(canAutoplay && ctrl.isVisible)) {
        pauseCardVideo(ctrl, true)
      }
    })

    preview.append(posterFallback, poster, video, toggleBtn)

    // Swatches
    const swatchGroup = document.createElement('div')
    swatchGroup.className = 'swatch-group'
    swatchGroup.setAttribute('aria-label', `色板：${swatches.join(' ')}`)

    const swatchBar = document.createElement('div')
    swatchBar.className = 'swatch-bar'
    swatchBar.setAttribute('aria-hidden', 'true')
    if (swatches.length > 0) {
      swatchBar.style.setProperty('--swatch-count', String(swatches.length))
    }

    const swatchHexes = document.createElement('div')
    swatchHexes.className = 'swatch-hexes'

    for (const hex of swatches) {
      const chip = document.createElement('span')
      chip.style.setProperty('--sw', hex)
      swatchBar.appendChild(chip)

      const label = document.createElement('span')
      label.textContent = hex
      swatchHexes.appendChild(label)
    }
    swatchGroup.append(swatchBar, swatchHexes)

    // Text content
    const title = document.createElement('h3')
    title.className = 'card-title'
    title.textContent = design.name

    const desc = document.createElement('p')
    desc.className = 'card-desc'
    desc.textContent = design.summary ?? ''

    const tagline = document.createElement('p')
    tagline.className = 'card-tagline'
    tagline.lang = 'en'
    tagline.textContent = design.tagline ?? ''

    const meta = document.createElement('p')
    meta.className = 'card-meta'
    meta.textContent = formatMeta(design)

    // Actions row
    const actions = document.createElement('div')
    actions.className = 'card-actions'

    const viewBtn = document.createElement('button')
    viewBtn.type = 'button'
    viewBtn.className = 'pill pill-sm'
    viewBtn.textContent = '查看 DESIGN.md'
    viewBtn.addEventListener('click', () => {
      openDesignDialog(design, viewBtn)
    })

    const copyBtn = document.createElement('button')
    copyBtn.type = 'button'
    copyBtn.className = 'pill pill-sm'
    copyBtn.textContent = '复制'
    const copyTimer = { id: null }
    copyBtn.addEventListener('click', async () => {
      try {
        if (!designTextCache.has(resolveAssetUrl(design.designPath))) {
          copyBtn.textContent = '读取中'
        }
        const text = await fetchDesignText(design)
        await copyText(text)
        flashButtonLabel(copyBtn, '已复制', '复制', copyTimer)
        announce(`已复制 ${design.name} 的 DESIGN.md`)
      } catch {
        flashButtonLabel(copyBtn, '复制失败', '复制', copyTimer)
        announce(`复制 ${design.name} 的 DESIGN.md 失败，请重试。`)
      }
    })

    const demoLink = document.createElement('a')
    demoLink.className = 'card-link'
    demoLink.href = resolveAssetUrl(design.demoPath)
    demoLink.target = '_blank'
    demoLink.rel = 'noopener noreferrer'
    demoLink.append(document.createTextNode('打开 Demo'))
    const srOnly = document.createElement('span')
    srOnly.className = 'sr-only'
    srOnly.textContent = `：${design.name}（新标签页打开）`
    demoLink.append(srOnly, createArrowIcon())

    actions.append(viewBtn, copyBtn, demoLink)
    article.append(preview, swatchGroup, title, desc, tagline, meta, actions)

    return ctrl
  }

  const updateFilterButtons = () => {
    for (const btn of modeButtons) {
      btn.setAttribute('aria-pressed', btn.dataset.filterMode === state.mode ? 'true' : 'false')
    }
    for (const btn of themeButtons) {
      btn.setAttribute('aria-pressed', btn.dataset.filterTheme === state.theme ? 'true' : 'false')
    }
  }

  const renderGallery = () => {
    disconnectObservers()
    for (const ctrl of cardControllers) {
      pauseCardVideo(ctrl, false)
    }
    cardControllers = []

    const filtered = allDesigns.filter((d) => {
      if (state.mode !== 'all' && d.mode !== state.mode) return false
      if (state.theme !== 'all' && d.theme !== state.theme) return false
      return true
    })

    if (designsCount) {
      if (allDesigns.length === 0) {
        designsCount.textContent = ''
      } else if (filtered.length === allDesigns.length) {
        designsCount.textContent = ` 当前收录 ${allDesigns.length} 套。`
      } else {
        designsCount.textContent = ` 当前显示 ${filtered.length} / ${allDesigns.length} 套。`
      }
    }

    const grouped = new Map()
    for (const cat of allCategories) grouped.set(cat.id, [])
    for (const design of filtered) {
      if (!grouped.has(design.category)) grouped.set(design.category, [])
      grouped.get(design.category).push(design)
    }

    const visibleCategories = allCategories.filter((cat) => (grouped.get(cat.id)?.length ?? 0) > 0)

    if (categoryNav) {
      categoryNav.replaceChildren()
      for (const cat of visibleCategories) {
        const items = grouped.get(cat.id) ?? []
        const link = document.createElement('a')
        link.className = 'pill pill-sm'
        link.href = `#${cat.id}`
        link.append(document.createTextNode(`${cat.label} `))
        const count = document.createElement('span')
        count.className = 'cat-count'
        count.textContent = String(items.length)
        link.appendChild(count)
        categoryNav.appendChild(link)
      }
      categoryNav.hidden = visibleCategories.length === 0
    }

    designsRoot.replaceChildren()
    const sections = []

    for (const cat of visibleCategories) {
      const items = grouped.get(cat.id) ?? []
      const section = document.createElement('section')
      section.id = cat.id
      section.className = 'category-section'
      section.setAttribute('aria-labelledby', `cat-${cat.id}`)

      const heading = document.createElement('h2')
      heading.id = `cat-${cat.id}`
      heading.className = 'category-heading'
      heading.append(document.createTextNode(`${cat.label} `))
      const en = document.createElement('span')
      en.className = 'category-en'
      en.lang = 'en'
      en.textContent = cat.en
      heading.appendChild(en)

      const desc = document.createElement('p')
      desc.className = 'category-desc'
      desc.textContent = cat.desc

      const grid = document.createElement('div')
      grid.className = items.length === 2 ? 'style-grid style-grid-2' : 'style-grid'

      for (const design of items) {
        const ctrl = createDesignCard(design)
        cardControllers.push(ctrl)
        grid.appendChild(ctrl.card)
      }

      section.append(heading, desc, grid)
      designsRoot.appendChild(section)
      sections.push(section)
    }

    if (emptySection) {
      const isEmpty = filtered.length === 0
      emptySection.hidden = !isEmpty
      if (isEmpty && emptyText) {
        emptyText.textContent =
          allDesigns.length === 0 ? '收藏夹暂时为空。' : '当前筛选条件下没有匹配的风格。'
      }
      if (clearFiltersBtn) {
        clearFiltersBtn.hidden = allDesigns.length === 0
      }
    }

    if (sections.length > 0) {
      const hashId = window.location.hash.slice(1)
      const hasHashTarget = sections.some((s) => s.id === hashId)
      setActiveCategoryLink(hasHashTarget ? hashId : sections[0].id, hasHashTarget)
    }

    if ('IntersectionObserver' in window) {
      if (sections.length > 0) {
        sectionObserver = new IntersectionObserver(
          (entries) => {
            const visible = entries
              .filter((entry) => entry.isIntersecting)
              .sort((a, b) => a.boundingClientRect.top - b.boundingClientRect.top)
            const topEntry = visible[0]
            if (topEntry?.target?.id) {
              setActiveCategoryLink(topEntry.target.id, true)
            }
          },
          { rootMargin: '-148px 0px -50% 0px', threshold: 0 }
        )
        for (const section of sections) sectionObserver.observe(section)
      }

      if (cardControllers.length > 0) {
        const ctrlByCard = new Map(cardControllers.map((c) => [c.card, c]))
        videoObserver = new IntersectionObserver(
          (entries) => {
            for (const entry of entries) {
              const ctrl = ctrlByCard.get(entry.target)
              if (!ctrl) continue
              ctrl.isVisible = entry.isIntersecting
            }
            if (state.autoplayAll && !reducedMotionQuery.matches) {
              syncAllVideos()
            }
          },
          { threshold: 0.35 }
        )
        for (const ctrl of cardControllers) videoObserver.observe(ctrl.card)
      }
    }
  }

  for (const btn of modeButtons) {
    btn.addEventListener('click', () => {
      state.mode = btn.dataset.filterMode || 'all'
      updateFilterButtons()
      renderGallery()
    })
  }

  for (const btn of themeButtons) {
    btn.addEventListener('click', () => {
      state.theme = btn.dataset.filterTheme || 'all'
      updateFilterButtons()
      renderGallery()
    })
  }

  if (clearFiltersBtn) {
    clearFiltersBtn.addEventListener('click', () => {
      state.mode = 'all'
      state.theme = 'all'
      updateFilterButtons()
      renderGallery()
    })
  }

  if (playbackToggleBtn) {
    playbackToggleBtn.addEventListener('click', () => {
      if (reducedMotionQuery.matches) {
        announce('系统已开启减少动态效果，请点击单张卡片的播放按钮手动预览。')
        return
      }
      state.autoplayAll = !state.autoplayAll
      syncPlaybackToggleUI()
      syncAllVideos()
      announce(state.autoplayAll ? '已切换为全部自动播放。' : '已切换为悬停播放。')
    })
  }

  const handleReducedMotionChange = () => {
    if (reducedMotionQuery.matches && state.autoplayAll) {
      state.autoplayAll = false
    }
    syncPlaybackToggleUI()
    syncAllVideos()
  }

  if (typeof reducedMotionQuery.addEventListener === 'function') {
    reducedMotionQuery.addEventListener('change', handleReducedMotionChange)
  }

  // Dialog interactions
  if (dialog) {
    dialogClose?.addEventListener('click', () => {
      dialog.close()
    })

    dialog.addEventListener('click', (event) => {
      if (event.target === dialog) {
        dialog.close()
      }
    })

    dialog.addEventListener('close', () => {
      dialogRequestSeq += 1
      if (dialogTriggerEl && document.contains(dialogTriggerEl)) {
        dialogTriggerEl.focus()
      }
      dialogTriggerEl = null
      activeDialogDesign = null
    })

    dialogRetry?.addEventListener('click', () => {
      if (activeDialogDesign) {
        loadDialogContent(activeDialogDesign)
      }
    })

    dialogCopy?.addEventListener('click', async () => {
      if (!activeDialogDesign) return
      try {
        const text = await fetchDesignText(activeDialogDesign)
        await copyText(text)
        flashButtonLabel(dialogCopy, '已复制', '复制', dialogCopyTimer)
        announce(`已复制 ${activeDialogDesign.name} 的 DESIGN.md`)
      } catch {
        flashButtonLabel(dialogCopy, '复制失败', '复制', dialogCopyTimer)
        announce(`复制 ${activeDialogDesign.name} 的 DESIGN.md 失败，请重试。`)
      }
    })
  }

  window.addEventListener('hashchange', () => {
    const hashId = window.location.hash.slice(1)
    if (hashId) setActiveCategoryLink(hashId, true)
  })

  updateFilterButtons()
  syncPlaybackToggleUI()
  renderGallery()
}
