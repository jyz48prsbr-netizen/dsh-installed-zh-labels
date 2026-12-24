window.__ModuleLoader__.load({
  id: 'dsh-installed-zh-labels',
  factory(require) {
    const React = require('react')
    const h = React.createElement

    const SELF = 'dsh-installed-zh-labels'
    const NS = 'installed-zh-labels'
    const SECTION_ID = SELF
    const CJK = /[\u3400-\u4dbf\u4e00-\u9fff\uf900-\ufaff]/

    const DICT = {
      zh: {
        section: '已安装插件（中文）',
        badge: '中文名',
        autoBadge: '自动中文名',
      },
      en: {
        section: 'Installed plugins (Chinese labels)',
        badge: 'Chinese name',
        autoBadge: 'Auto Chinese label',
      },
    }

    // Built-in Chinese names for installed bundles whose display titles have no Chinese text.
    const CURATED = Object.freeze({
      '@michengai/dsh-archive-manager': '会话归档管理器',
      '@wxg-prc-cpg/browser-skill-dsh-plugin': '浏览器技能插件',
      'dsh-builtin-browser': '内置侧栏浏览器',
      'superpowers-dsh': '超级能力开发技能集',
      'dsh-connect-workbuddy': 'WorkBuddy 模型接入',
      'dsh-univer-office': 'Univer 办公协作插件',
    })

    function shortName(name) {
      const value = String(name || '')
      const unscoped = value.startsWith('@') ? value.slice(value.indexOf('/') + 1) : value
      return unscoped.replace(/^dsh-(?:host-|client-)?/, '') || value
    }

    function chineseFrom(text) {
      if (typeof text === 'string') return CJK.test(text) ? text.trim() : ''
      if (text && typeof text === 'object') {
        for (const key of Object.keys(text)) {
          if (!key.toLowerCase().startsWith('zh')) continue
          const value = text[key]
          if (typeof value === 'string' && CJK.test(value)) return value.trim()
        }
      }
      return ''
    }

    function chineseFor(name, metaTitle) {
      const existing = chineseFrom(metaTitle)
      if (existing) return { label: existing, authored: false, generic: false }
      const curated = CURATED[name]
      if (curated) return { label: curated, authored: true, generic: false }
      return { label: shortName(name) + ' 插件', authored: true, generic: true }
    }

    function localeDict(ctx) {
      let active = ''
      try {
        const snapshot = ctx.locale.getSnapshot && ctx.locale.getSnapshot()
        active = String((snapshot && snapshot.active) || ctx.locale.active || '')
      } catch {}
      if (!active) {
        try { active = String(window.navigator && window.navigator.language || '') } catch {}
      }
      const base = active.split('-')[0].toLowerCase()
      return DICT[active.toLowerCase()] || DICT[base] || DICT.zh
    }

    return {
      inject: ['slots', 'locale', 'remote', 'remote:pluginManager', 'pluginSections'],
      apply(ctx) {
        ctx.effect(() => ctx.locale.register(NS, DICT), SELF + ': dictionaries')

        const state = { ready: false, items: [], byName: new Map() }
        const listeners = new Set()
        let snapshot = { label: DICT.zh.section, entries: [], ownedPackages: [] }
        let disposed = false
        let inFlight = false
        let rerun = false
        let generation = 0
        let retryTimer = null
        let startupAttempts = 0
        let stopSection = null
        let stopBadge = null

        const source = {
          getSnapshot() { return snapshot },
          subscribe(listener) {
            listeners.add(listener)
            return () => { listeners.delete(listener) }
          },
        }

        function publish() {
          if (disposed) return
          const dict = localeDict(ctx)
          const entries = state.items.map(item => ({
            id: 'pkg:' + item.name,
            label: item.label,
            packageName: item.name,
            enabled: item.enabled,
            ...(item.iconSrc ? { iconSrc: item.iconSrc } : {}),
          }))
          snapshot = {
            label: dict.section,
            entries,
            ownedPackages: state.items.map(item => item.name),
            initiallyVisibleCount: 10,
          }
          for (const listener of [...listeners]) listener()
          if (!stopSection) stopSection = ctx.pluginSections.register({ id: SECTION_ID, order: -1, source })
        }

        function Badge(props) {
          const subject = props && props.subject
          if (!subject || subject.kind !== 'bundle' || !subject.pkg) return null
          const item = state.byName.get(subject.pkg.name)
          if (!item || !item.authored) return null
          const dict = localeDict(ctx)
          const prefix = item.generic ? dict.autoBadge : dict.badge
          return h('span', {
            style: {
              display: 'inline-flex',
              alignItems: 'center',
              padding: '2px 8px',
              borderRadius: 6,
              border: '1px solid var(--dsw-alias-border-l2)',
              background: 'var(--dsw-alias-card-fill)',
              color: 'var(--dsw-alias-label-secondary)',
              fontSize: 12,
              lineHeight: '16px',
              whiteSpace: 'nowrap',
            },
          }, prefix + '：' + item.label)
        }

        function scheduleRetry() {
          if (disposed || retryTimer !== null || startupAttempts >= 20) return
          retryTimer = setTimeout(() => {
            retryTimer = null
            void load()
          }, 150)
        }

        async function load() {
          if (disposed) return
          if (inFlight) { rerun = true; return }
          inFlight = true
          try {
            do {
              rerun = false
              const gen = ++generation
              const manager = ctx.remote && ctx.remote.pluginManager
              if (!manager || typeof manager.listBundles !== 'function') {
                startupAttempts++
                scheduleRetry()
                continue
              }
              let result
              try {
                result = await manager.listBundles({})
              } catch {
                scheduleRetry()
                break
              }
              if (disposed || gen !== generation) continue
              if (!result || result.ok !== true || !Array.isArray(result.value)) {
                scheduleRetry()
                break
              }
              startupAttempts = 0
              const items = []
              for (const bundle of result.value) {
                if (!bundle || bundle.installed !== true || bundle.official === true || bundle.availability === 'missing') continue
                const info = chineseFor(bundle.name, bundle.meta && bundle.meta.title)
                items.push({
                  name: bundle.name,
                  label: info.label,
                  authored: info.authored,
                  generic: info.generic,
                  enabled: bundle.enabled === true,
                  iconSrc: bundle.meta && bundle.meta.icon ? bundle.meta.icon : undefined,
                })
              }
              state.items = items
              state.byName = new Map(items.map(item => [item.name, item]))
              state.ready = true
              publish()
            } while (rerun && !disposed)
          } finally {
            inFlight = false
          }
        }

        stopBadge = ctx.slots.inject('plugins.detail.badge', () => ctx.slots.register({
          name: 'plugins.detail.badge',
          id: SECTION_ID,
          order: 10,
          locale: NS,
        }, Badge))

        ctx.effect(() => ctx.remote.$on('plugin-manager/changed', () => { void load() }), SELF + ': manager events')
        ctx.effect(() => ctx.on('connection/reset', () => { void load() }), SELF + ': connection reset')
        ctx.effect(() => ctx.locale.subscribe(() => { if (state.ready) publish() }), SELF + ': locale changes')
        ctx.effect(() => () => {
          disposed = true
          if (retryTimer !== null) clearTimeout(retryTimer)
          if (typeof stopBadge === 'function') stopBadge()
          if (typeof stopSection === 'function') stopSection()
        }, SELF + ': cleanup')

        void load()
      },
    }
  },
})
