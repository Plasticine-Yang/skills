import '@fontsource-variable/plus-jakarta-sans'
import '@fontsource-variable/inter'
import '@fontsource-variable/jetbrains-mono'
import './tokens.css'
import './site.css'
import skillsCatalog from './generated/skills.json'
import designsCatalog from './generated/designs.json'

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
const CATEGORY_SHORT_LABELS = {
  'editorial-print': '纸感',
  'playful-craft': '手作',
  'quiet-minimal': '极简',
  'tactile-workspace': '工具',
  'dark-observatory': '观测'
}
const HEX_COLOR_RE = /^#(?:[0-9a-fA-F]{3}|[0-9a-fA-F]{4}|[0-9a-fA-F]{6}|[0-9a-fA-F]{8})$/
const DONUT_CIRCUMFERENCE = 2 * Math.PI * 54

const allCategories = Array.isArray(designsCatalog?.categories) ? designsCatalog.categories : []
const allDesigns = Array.isArray(designsCatalog?.designs) ? designsCatalog.designs : []
const allGroups = Array.isArray(skillsCatalog?.groups) ? skillsCatalog.groups : []
const allSkills = Array.isArray(skillsCatalog?.skills) ? skillsCatalog.skills : []
const repoVersion = skillsCatalog?.version || '1.0.0'

const toastEl = document.getElementById('desk-toast')
const toastTextEl = document.getElementById('desk-toast-text')
let toastTimer = null

const showToast = (message) => {
  if (!toastEl || !toastTextEl) return
  toastTextEl.textContent = message
  toastEl.classList.add('is-open')
  if (toastTimer) window.clearTimeout(toastTimer)
  toastTimer = window.setTimeout(() => {
    toastEl.classList.remove('is-open')
    toastTimer = null
  }, 2100)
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
  }, 1500)
}

const copyText = async (text) => {
  if (navigator.clipboard?.writeText) {
    await navigator.clipboard.writeText(text)
    return
  }
  throw new Error('Clipboard API unavailable')
}

// Sync version labels from skills.json
for (const id of ['header-version', 'hero-version-pill']) {
  const el = document.getElementById(id)
  if (el) el.textContent = `v${repoVersion}`
}
const mintVersionMeta = document.getElementById('mint-version-meta')
if (mintVersionMeta) mintVersionMeta.textContent = `MIT · v${repoVersion}`

// Topbar sliding black pill navigation indicator
const navPillsBar = document.querySelector('[data-nav-pills]')
const navPillsOverlay = document.querySelector('[data-nav-overlay]')
if (navPillsBar && navPillsOverlay) {
  const navItems = Array.from(navPillsBar.querySelectorAll('.nav-pill'))
  const currentItem = navPillsBar.querySelector('.nav-pill[aria-current="page"]') || navItems[0]
  let targetItem = currentItem

  const syncOverlay = (item = targetItem) => {
    if (!item) return
    const barRect = navPillsBar.getBoundingClientRect()
    const itemRect = item.getBoundingClientRect()
    const left = Math.max(0, itemRect.left - barRect.left)
    const right = Math.max(0, barRect.right - itemRect.right)
    navPillsOverlay.style.clipPath = `inset(4px ${right.toFixed(1)}px 4px ${left.toFixed(1)}px round 9999px)`
  }

  for (const item of navItems) {
    item.addEventListener('pointerenter', () => {
      if (window.matchMedia('(hover: hover) and (pointer: fine)').matches) {
        syncOverlay(item)
      }
    })
    item.addEventListener('focus', () => syncOverlay(item))
  }

  navPillsBar.addEventListener('pointerleave', () => {
    targetItem = currentItem
    syncOverlay(currentItem)
  })
  navPillsBar.addEventListener('focusout', () => {
    window.requestAnimationFrame(() => {
      if (!navPillsBar.contains(document.activeElement)) {
        syncOverlay(currentItem)
      }
    })
  })

  if ('ResizeObserver' in window) {
    const ro = new ResizeObserver(() => syncOverlay(targetItem))
    ro.observe(navPillsBar)
  }
  window.addEventListener('resize', () => syncOverlay(targetItem))
  window.requestAnimationFrame(() => syncOverlay(currentItem))
  if (document.fonts?.ready) {
    document.fonts.ready.then(() => syncOverlay(currentItem))
  }
}

// Generic delegated copy buttons
const copyTimers = new WeakMap()
document.addEventListener('click', async (event) => {
  const button = event.target instanceof Element ? event.target.closest('button[data-copy]') : null
  if (!button) return
  const text = button.dataset.copy ?? ''
  if (!text) return
  if (!copyTimers.has(button)) {
    copyTimers.set(button, { id: null, defaultLabel: button.textContent?.trim() || '复制' })
  }
  const meta = copyTimers.get(button)
  try {
    await copyText(text)
    flashButtonLabel(button, '已复制', meta.defaultLabel, meta)
    showToast('已复制命令到剪贴板')
  } catch {
    flashButtonLabel(button, '复制失败', meta.defaultLabel, meta)
    showToast('复制失败，请手动选中复制')
  }
})

const page = document.body.dataset.page

// Layer 1: Overview Workbench
if (page === 'overview') {
  const reducedMotionQuery = window.matchMedia('(prefers-reduced-motion: reduce)')
  const groupFilterRow = document.getElementById('group-filter-row')
  const skillListEl = document.getElementById('skill-list')
  const skillsTotalKpi = document.getElementById('skills-total-kpi')
  const groupsTotalKpi = document.getElementById('groups-total-kpi')
  const scopeSwitch = document.getElementById('globalScopeSwitch')
  const scopeStatusLabel = document.getElementById('scope-status-label')
  const scopeHint = document.getElementById('scope-hint')
  const mintInstallCmd = document.getElementById('mint-install-cmd')
  const mintCopyBtn = document.getElementById('mint-copy-btn')
  const copyRepoBtn = document.getElementById('copy-repo-btn')

  let activeGroup = 'all'
  let globalScope = false

  const baseRepoCmd = () =>
    globalScope
      ? 'npx skills@latest add Plasticine-Yang/skills -g'
      : 'npx skills@latest add Plasticine-Yang/skills'

  const skillCmd = (skill) =>
    globalScope ? `${skill.installCommand} -g` : skill.installCommand

  const renderSkills = () => {
    if (!skillListEl) return
    const filtered = activeGroup === 'all' ? allSkills : allSkills.filter((s) => s.group === activeGroup)
    if (skillsTotalKpi) skillsTotalKpi.textContent = String(allSkills.length)
    if (groupsTotalKpi) groupsTotalKpi.textContent = `${allGroups.length} 分组`

    skillListEl.replaceChildren()
    for (const skill of filtered) {
      const row = document.createElement('div')
      row.className = 'skill-row'

      const top = document.createElement('div')
      top.className = 'skill-row-top'

      const nameLink = document.createElement('a')
      nameLink.className = 'skill-row-name'
      nameLink.textContent = skill.name
      if (skill.detailPath) {
        nameLink.href = resolveAssetUrl(skill.detailPath)
      } else {
        nameLink.href = skill.sourceUrl
        nameLink.target = '_blank'
        nameLink.rel = 'noopener noreferrer'
      }

      const meta = document.createElement('span')
      meta.className = 'skill-row-meta'
      const scriptInfo = skill.scripts?.length ? `${skill.scripts.length} 脚本` : '纯指令'
      meta.textContent = `${skill.groupLabel} · ${skill.claudeTrigger} · ${scriptInfo}`

      top.append(nameLink, meta)

      const desc = document.createElement('p')
      desc.className = 'skill-row-desc'
      desc.textContent = skill.description

      const actions = document.createElement('div')
      actions.className = 'skill-row-actions'

      const openBtn = document.createElement('a')
      openBtn.className = 'pill-ghost-sm'
      if (skill.detailPath) {
        openBtn.href = resolveAssetUrl(skill.detailPath)
        openBtn.textContent = '进入详情'
      } else {
        openBtn.href = skill.sourceUrl
        openBtn.target = '_blank'
        openBtn.rel = 'noopener noreferrer'
        openBtn.textContent = '查看 SKILL.md'
      }

      const copyBtn = document.createElement('button')
      copyBtn.type = 'button'
      copyBtn.className = 'pill-dark'
      copyBtn.textContent = '复制安装'
      copyBtn.dataset.copy = skillCmd(skill)

      actions.append(openBtn, copyBtn)
      row.append(top, desc, actions)
      skillListEl.appendChild(row)
    }
  }

  const renderGroupFilters = () => {
    if (!groupFilterRow) return
    groupFilterRow.replaceChildren()
    const items = [{ id: 'all', label: '全部' }, ...allGroups.map((g) => ({ id: g.id, label: g.label }))]
    for (const item of items) {
      const btn = document.createElement('button')
      btn.type = 'button'
      btn.className = 'chip-btn'
      btn.textContent = item.label
      btn.setAttribute('aria-pressed', activeGroup === item.id ? 'true' : 'false')
      btn.addEventListener('click', () => {
        activeGroup = item.id
        for (const other of groupFilterRow.querySelectorAll('.chip-btn')) {
          other.setAttribute('aria-pressed', other === btn ? 'true' : 'false')
        }
        renderSkills()
      })
      groupFilterRow.appendChild(btn)
    }
  }

  const syncScopeUI = () => {
    const cmd = baseRepoCmd()
    if (scopeSwitch) scopeSwitch.setAttribute('aria-checked', String(globalScope))
    if (scopeStatusLabel) scopeStatusLabel.textContent = globalScope ? '全局 -g' : '项目安装'
    if (scopeHint) {
      scopeHint.textContent = globalScope
        ? '当前作用域：写入全局用户目录'
        : '当前作用域：写入当前项目'
    }
    if (mintInstallCmd) mintInstallCmd.textContent = cmd
    if (mintCopyBtn) mintCopyBtn.dataset.copy = cmd
    if (copyRepoBtn) copyRepoBtn.dataset.copy = cmd
    renderSkills()
  }

  if (scopeSwitch) {
    scopeSwitch.addEventListener('click', () => {
      globalScope = !globalScope
      syncScopeUI()
      showToast(globalScope ? '已切换为全局安装 (-g)' : '已切换为项目安装')
    })
  }

  renderGroupFilters()
  syncScopeUI()

  // Category distribution bar chart
  const categoryBars = document.getElementById('category-bars')
  const designsTotalKpi = document.getElementById('designs-total-kpi')
  const catChartSub = document.getElementById('cat-chart-sub')
  if (designsTotalKpi) designsTotalKpi.textContent = String(allDesigns.length)

  if (categoryBars) {
    const counts = allCategories.map((cat) => ({
      ...cat,
      shortLabel: CATEGORY_SHORT_LABELS[cat.id] || cat.label,
      count: allDesigns.filter((d) => d.category === cat.id).length
    }))
    const maxCount = Math.max(1, ...counts.map((c) => c.count))
    let peakId = counts[0]?.id ?? null
    let peakVal = -1
    for (const item of counts) {
      if (item.count > peakVal) {
        peakVal = item.count
        peakId = item.id
      }
    }

    const BAR_TRACK_H = 104
    categoryBars.replaceChildren()
    for (const item of counts) {
      const ratio = Math.max(0.18, item.count / maxCount)
      const isPeak = item.id === peakId

      const link = document.createElement('a')
      link.className = isPeak ? 'bar-col is-peak' : 'bar-col'
      link.href = resolveAssetUrl(`designs/#${item.id}`)
      link.setAttribute('aria-label', `${item.label}：${item.count} 套，点击查看`)

      const track = document.createElement('div')
      track.className = 'bar-track'

      const badge = document.createElement('span')
      badge.className = 'bar-badge'
      badge.textContent = `${item.count} 套`
      badge.style.transform = `translate(-50%, -${(ratio * BAR_TRACK_H + 6).toFixed(1)}px) scale(1)`

      const fill = document.createElement('div')
      fill.className = 'bar-fill'
      fill.style.transform = `scaleY(${ratio.toFixed(3)})`

      const label = document.createElement('span')
      label.className = 'bar-label'
      label.textContent = item.shortLabel

      track.append(badge, fill)
      link.append(track, label)

      const showPreview = () => {
        if (catChartSub) catChartSub.textContent = `${item.label} · ${item.count} 套风格契约`
        link.classList.add('is-active')
      }
      const hidePreview = () => {
        if (catChartSub) catChartSub.textContent = '点击柱体直达对应分类'
        link.classList.remove('is-active')
      }
      link.addEventListener('pointerenter', showPreview)
      link.addEventListener('pointerleave', hidePreview)
      link.addEventListener('focus', showPreview)
      link.addEventListener('blur', hidePreview)

      categoryBars.appendChild(link)
    }
  }

  // Teal contract donut chart with rAF interpolation (Mode vs Theme)
  const donutModeBtn = document.getElementById('donut-mode-btn')
  const donutSub = document.getElementById('donut-sub')
  const donutPctEl = document.getElementById('donut-pct')
  const donutNums = [0, 1, 2].map((i) => document.getElementById(`donut-num-${i}`))
  const donutLbls = [0, 1, 2].map((i) => document.getElementById(`donut-lbl-${i}`))
  const donutArcs = [0, 1, 2].map((i) => document.getElementById(`donut-arc-${i}`))

  const totalDesigns = Math.max(1, allDesigns.length)
  const donutDatasets = {
    mode: {
      sub: '按页面模式分布',
      toggleLabel: '按明暗',
      labels: ['落地页', '产品界面', '阅读'],
      values: [
        allDesigns.filter((d) => d.mode === 'persuade').length,
        allDesigns.filter((d) => d.mode === 'operate').length,
        allDesigns.filter((d) => d.mode === 'read').length
      ]
    },
    theme: {
      sub: '按主题明暗分布',
      toggleLabel: '按模式',
      labels: ['浅色', '深色', '双态'],
      values: [
        allDesigns.filter((d) => d.theme === 'light').length,
        allDesigns.filter((d) => d.theme === 'dark').length,
        allDesigns.filter((d) => d.theme === 'dual').length
      ]
    }
  }

  const valuesToArcs = (vals) => {
    const gap = 8
    const nonZero = vals.filter((v) => v > 0).length
    const usable = Math.max(1, DONUT_CIRCUMFERENCE - gap * nonZero)
    const sum = Math.max(1, vals.reduce((a, b) => a + b, 0))
    return vals.map((v) => (v > 0 ? Math.max(6, (v / sum) * usable) : 0))
  }

  const applyDonut = (arcVals) => {
    const gap = 8
    let offset = 0
    arcVals.forEach((len, idx) => {
      const arc = donutArcs[idx]
      if (!arc) return
      arc.setAttribute('stroke-dasharray', `${len.toFixed(1)} ${DONUT_CIRCUMFERENCE.toFixed(1)}`)
      arc.setAttribute('stroke-dashoffset', `${(-offset).toFixed(1)}`)
      if (len > 0.5) offset += len + gap
    })
  }

  let donutKey = 'mode'
  let donutRaf = 0
  const donutState = {
    values: [...donutDatasets.mode.values],
    arcs: valuesToArcs(donutDatasets.mode.values),
    pct: Math.round((donutDatasets.mode.values[0] / totalDesigns) * 100)
  }

  const renderDonut = (key, animate = true) => {
    const ds = donutDatasets[key]
    if (!ds) return
    if (donutSub) donutSub.textContent = ds.sub
    if (donutModeBtn) donutModeBtn.textContent = ds.toggleLabel
    ds.labels.forEach((lbl, idx) => {
      if (donutLbls[idx]) donutLbls[idx].textContent = lbl
    })

    const targetArcs = valuesToArcs(ds.values)
    const targetPct = Math.round((ds.values[0] / totalDesigns) * 100)

    if (donutRaf) window.cancelAnimationFrame(donutRaf)

    if (!animate || reducedMotionQuery.matches) {
      donutState.values = [...ds.values]
      donutState.arcs = [...targetArcs]
      donutState.pct = targetPct
      ds.values.forEach((v, idx) => {
        if (donutNums[idx]) donutNums[idx].textContent = String(v)
      })
      if (donutPctEl) donutPctEl.textContent = `${targetPct}%`
      applyDonut(targetArcs)
      return
    }

    const startSnap = {
      values: [...donutState.values],
      arcs: [...donutState.arcs],
      pct: donutState.pct
    }
    const t0 = performance.now()
    const duration = 420
    const tick = (now) => {
      const raw = Math.min(1, (now - t0) / duration)
      const ease = 1 - Math.pow(1 - raw, 3)
      const lerp = (a, b) => a + (b - a) * ease

      donutState.values = startSnap.values.map((v, i) => lerp(v, ds.values[i]))
      donutState.arcs = startSnap.arcs.map((v, i) => lerp(v, targetArcs[i]))
      donutState.pct = lerp(startSnap.pct, targetPct)

      donutState.values.forEach((v, idx) => {
        if (donutNums[idx]) donutNums[idx].textContent = String(Math.round(v))
      })
      if (donutPctEl) donutPctEl.textContent = `${Math.round(donutState.pct)}%`
      applyDonut(donutState.arcs)

      if (raw < 1) {
        donutRaf = window.requestAnimationFrame(tick)
      } else {
        donutRaf = 0
      }
    }
    donutRaf = window.requestAnimationFrame(tick)
  }

  renderDonut('mode', false)
  if (donutModeBtn) {
    donutModeBtn.addEventListener('click', () => {
      donutKey = donutKey === 'mode' ? 'theme' : 'mode'
      renderDonut(donutKey, true)
    })
  }
}

// Layer 2: Skill Detail Workbench (plasticine-design)
if (page === 'skill-detail') {
  const detailDesignCount = document.getElementById('detail-design-count')
  if (detailDesignCount) detailDesignCount.textContent = `${allDesigns.length} 套 DESIGN.md`

  const intentButtons = Array.from(document.querySelectorAll('[data-intent-filter]'))
  const intentRows = Array.from(document.querySelectorAll('.intent-row[data-intent]'))

  for (const btn of intentButtons) {
    btn.addEventListener('click', () => {
      const chosen = btn.dataset.intentFilter || 'all'
      for (const b of intentButtons) {
        b.setAttribute('aria-pressed', b === btn ? 'true' : 'false')
      }
      for (const row of intentRows) {
        const match = chosen === 'all' || row.dataset.intent === chosen
        row.classList.toggle('is-highlighted', chosen !== 'all' && match)
        row.hidden = !match
      }
    })
  }

  const scriptTabs = Array.from(document.querySelectorAll('[data-script-tab]'))
  const scriptPanels = Array.from(document.querySelectorAll('[role="tabpanel"]'))

  const activateScriptTab = (nextTab, focusIt = false) => {
    const key = nextTab.dataset.scriptTab
    for (const tab of scriptTabs) {
      const active = tab === nextTab
      tab.setAttribute('aria-selected', active ? 'true' : 'false')
      tab.tabIndex = active ? 0 : -1
    }
    for (const panel of scriptPanels) {
      panel.hidden = panel.id !== `script-panel-${key}`
    }
    if (focusIt) nextTab.focus()
  }

  scriptTabs.forEach((tab, index) => {
    tab.addEventListener('click', () => activateScriptTab(tab, false))
    tab.addEventListener('keydown', (event) => {
      let targetIdx = -1
      if (event.key === 'ArrowRight') targetIdx = (index + 1) % scriptTabs.length
      else if (event.key === 'ArrowLeft') targetIdx = (index - 1 + scriptTabs.length) % scriptTabs.length
      else if (event.key === 'Home') targetIdx = 0
      else if (event.key === 'End') targetIdx = scriptTabs.length - 1
      if (targetIdx >= 0) {
        event.preventDefault()
        activateScriptTab(scriptTabs[targetIdx], true)
      }
    })
  })
}

// Layer 3: DESIGN.md Collection Workbench
if (page === 'designs') {
  const designsRoot = document.getElementById('designs-root')
  const categoryNav = document.getElementById('category-nav')
  const designsCount = document.getElementById('designs-count')
  const emptySection = document.getElementById('designs-empty')
  const emptyText = document.getElementById('designs-empty-text')
  const clearFiltersBtn = document.getElementById('clear-filters')
  const resetFiltersInline = document.getElementById('reset-filters-inline')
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
        ctrl.manualLocked ||
        (ctrl.isHovered && !reducedMotionQuery.matches) ||
        (canAutoplay && ctrl.isVisible)
      if (shouldPlay) playCardVideo(ctrl)
      else pauseCardVideo(ctrl, !canAutoplay && !ctrl.manualLocked && !ctrl.isHovered)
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

  const loadDialogContent = async (design) => {
    const seq = ++dialogRequestSeq
    if (!dialogStatus || !dialogStatusText || !dialogRetry || !dialogPre || !dialogCode) return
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
    if (dialogDemo) dialogDemo.href = resolveAssetUrl(design.demoPath)

    if (!dialog.open) dialog.showModal()
    await loadDialogContent(design)
  }

  const createDesignCard = (design) => {
    const article = document.createElement('article')
    article.className = 'design-card'
    article.dataset.slug = design.slug

    const swatches = Array.isArray(design.swatches)
      ? design.swatches.filter((c) => HEX_COLOR_RE.test(String(c)))
      : []

    // 1. 16:9 dynamic preview stage
    const preview = document.createElement('div')
    preview.className = 'card-preview'
    if (swatches[0]) preview.style.setProperty('--preview-bg', swatches[0])

    const posterFallback = document.createElement('span')
    posterFallback.className = 'preview-fallback-label'
    posterFallback.setAttribute('aria-hidden', 'true')
    posterFallback.textContent = design.name

    const poster = document.createElement('img')
    poster.className = 'preview-poster'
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

    video.addEventListener('playing', () => setCardToggleState(ctrl, true))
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
      if (!reducedMotionQuery.matches && !ctrl.manualLocked) playCardVideo(ctrl)
    })
    article.addEventListener('pointerleave', () => {
      if (!finePointerQuery.matches) return
      ctrl.isHovered = false
      const canAutoplay = state.autoplayAll && !reducedMotionQuery.matches
      if (!ctrl.manualLocked && !(canAutoplay && ctrl.isVisible)) pauseCardVideo(ctrl, true)
    })

    preview.append(posterFallback, poster, video, toggleBtn)

    // 2. Pure color swatch bar (no hex text row)
    const swatchBar = document.createElement('div')
    swatchBar.className = 'swatch-bar'
    swatchBar.setAttribute('role', 'img')
    swatchBar.setAttribute('aria-label', `色板：${swatches.join(' ')}`)
    if (swatches.length > 0) {
      swatchBar.style.setProperty('--swatch-count', String(swatches.length))
    }
    for (const hex of swatches) {
      const chip = document.createElement('span')
      chip.style.setProperty('--sw', hex)
      chip.title = hex
      swatchBar.appendChild(chip)
    }

    // 3. Title only (no description, no English tagline, no metadata line)
    const title = document.createElement('h3')
    title.className = 'gallery-card-title'
    title.textContent = design.name

    // 4. Actions row
    const actions = document.createElement('div')
    actions.className = 'card-actions'

    const viewBtn = document.createElement('button')
    viewBtn.type = 'button'
    viewBtn.className = 'card-btn-view'
    viewBtn.dataset.action = 'view'
    viewBtn.textContent = '查看 DESIGN.md'
    viewBtn.addEventListener('click', () => {
      openDesignDialog(design, viewBtn)
    })

    const copyBtn = document.createElement('button')
    copyBtn.type = 'button'
    copyBtn.className = 'pill-ghost-sm'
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
        showToast(`已复制 ${design.name} 的 DESIGN.md`)
      } catch {
        flashButtonLabel(copyBtn, '复制失败', '复制', copyTimer)
        showToast(`复制 ${design.name} 的 DESIGN.md 失败`)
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
    article.append(preview, swatchBar, title, actions)
    return ctrl
  }

  const updateFilterButtons = () => {
    for (const btn of modeButtons) {
      btn.setAttribute('aria-pressed', btn.dataset.filterMode === state.mode ? 'true' : 'false')
    }
    for (const btn of themeButtons) {
      btn.setAttribute('aria-pressed', btn.dataset.filterTheme === state.theme ? 'true' : 'false')
    }
    if (resetFiltersInline) {
      resetFiltersInline.hidden = state.mode === 'all' && state.theme === 'all'
    }
  }

  const renderGallery = () => {
    if (!designsRoot) return
    disconnectObservers()
    for (const ctrl of cardControllers) pauseCardVideo(ctrl, false)
    cardControllers = []

    const filtered = allDesigns.filter((d) => {
      if (state.mode !== 'all' && d.mode !== state.mode) return false
      if (state.theme !== 'all' && d.theme !== state.theme) return false
      return true
    })

    if (designsCount) {
      if (filtered.length === allDesigns.length) {
        designsCount.textContent = `${allDesigns.length} 套`
      } else {
        designsCount.textContent = `${filtered.length} / ${allDesigns.length} 套`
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

      const head = document.createElement('div')
      head.className = 'category-head'

      const heading = document.createElement('h2')
      heading.id = `cat-${cat.id}`
      heading.className = 'category-heading'
      heading.textContent = cat.label

      const countMeta = document.createElement('span')
      countMeta.className = 'category-count-meta'
      countMeta.textContent = `${items.length} 套`

      head.append(heading, countMeta)

      const grid = document.createElement('div')
      grid.className = 'style-grid'
      for (const design of items) {
        const ctrl = createDesignCard(design)
        cardControllers.push(ctrl)
        grid.appendChild(ctrl.card)
      }

      section.append(head, grid)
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
              if (ctrl) ctrl.isVisible = entry.isIntersecting
            }
            if (state.autoplayAll && !reducedMotionQuery.matches) syncAllVideos()
          },
          { threshold: 0.35 }
        )
        for (const ctrl of cardControllers) videoObserver.observe(ctrl.card)
      }
    }
  }

  const resetAllFilters = () => {
    state.mode = 'all'
    state.theme = 'all'
    updateFilterButtons()
    renderGallery()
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
  clearFiltersBtn?.addEventListener('click', resetAllFilters)
  resetFiltersInline?.addEventListener('click', resetAllFilters)

  if (playbackToggleBtn) {
    playbackToggleBtn.addEventListener('click', () => {
      if (reducedMotionQuery.matches) {
        showToast('系统已开启减少动态效果，请点击单卡播放按钮')
        return
      }
      state.autoplayAll = !state.autoplayAll
      syncPlaybackToggleUI()
      syncAllVideos()
      showToast(state.autoplayAll ? '已开启全部自动播放' : '已切换为悬停播放')
    })
  }

  const handleReducedMotionChange = () => {
    if (reducedMotionQuery.matches && state.autoplayAll) state.autoplayAll = false
    syncPlaybackToggleUI()
    syncAllVideos()
  }
  if (typeof reducedMotionQuery.addEventListener === 'function') {
    reducedMotionQuery.addEventListener('change', handleReducedMotionChange)
  }

  if (dialog) {
    dialogClose?.addEventListener('click', () => dialog.close())
    dialog.addEventListener('click', (event) => {
      if (event.target === dialog) dialog.close()
    })
    dialog.addEventListener('close', () => {
      dialogRequestSeq += 1
      if (dialogTriggerEl && document.contains(dialogTriggerEl)) dialogTriggerEl.focus()
      dialogTriggerEl = null
      activeDialogDesign = null
    })
    dialogRetry?.addEventListener('click', () => {
      if (activeDialogDesign) loadDialogContent(activeDialogDesign)
    })
    dialogCopy?.addEventListener('click', async () => {
      if (!activeDialogDesign) return
      try {
        const text = await fetchDesignText(activeDialogDesign)
        await copyText(text)
        flashButtonLabel(dialogCopy, '已复制', '复制', dialogCopyTimer)
        showToast(`已复制 ${activeDialogDesign.name} 的 DESIGN.md`)
      } catch {
        flashButtonLabel(dialogCopy, '复制失败', '复制', dialogCopyTimer)
        showToast(`复制 ${activeDialogDesign.name} 的 DESIGN.md 失败`)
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
