/**
 * dsh-composer-butler — 浏览器半身。
 *
 * 手写 ModuleLoader bundle：零构建、只依赖 shell 已提供的 `react`。
 * 同一条路线在 dsh-our-free-model 上已跑通（本机无 tsc / 无 DSH checkout）。
 *
 * 设计要点（都已对照官方 renderer 源码核实）：
 *  - 官方 SlotOutlet 渲染 `<div data-slot={slotKey} style="display:contents">`，
 *    每个 entry 的 SlotErrorBoundary 不额外包 DOM，因此**锚点的直接子元素就是
 *    各插件自己的根节点** —— 这就是天然的分组边界，隐藏一个子元素 = 隐藏一个插件控件。
 *  - 官方没有 entry 级可见性属性，所以隐藏用 CSS：给目标元素打 data 属性 +
 *    注入一条 `[data-composer-butler-hidden]{display:none!important}`。
 *  - 不硬编码任何中文文案做匹配：控件身份由「运行时指纹」生成
 *    （slot 名 + aria-label/title/文本/svg path/索引），因此 DSH 改版后
 *    仍能自动发现新控件，不会因为写死的文案变了就失效。
 *  - 状态落 localStorage（即时）+ 上报 host 落 state.json（重启不丢）。
 *
 * @module client.js
 */

window.__ModuleLoader__.load({
  id: '@duma520/dsh-composer-butler',
  factory: require => {
    const module = { exports: {} }
    const exports = module.exports
    const React = require('react')
    const { createElement: h, useState, useEffect, useCallback, useRef } = React

    /** 浏览器半身读取的 API 前缀（与 host 半身一致）。 */
    const API_BASE = '/@duma520/dsh-composer-butler/api'
    /** localStorage 键：即时持久化。 */
    const STORAGE_KEY = 'composer-butler.hidden.v1'
    /** localStorage 键：按钮显示位置（v0.3.0 新增，与隐藏清单分开存）。 */
    const ANCHORS_KEY = 'composer-butler.anchors.v1'
    /** localStorage 键：其他插件 body 浮层的隐藏清单（v0.4.0 新增，独立存）。 */
    const OVERLAYS_KEY = 'composer-butler.overlays.v1'
    /**
     * 可选按钮位置清单（v0.3.0）。**只收官方声明为 list 的 slot**：
     * single 型（conversation.input.permission / model / activity / plan 等）已被官方占用，
     * 重复注册会直接抛 "slot ... is single"，因此不在候选内。
     *
     * 每一项的 order 与官方同类控件对齐（900 = 靠后，不抢官方按钮位置）。
     * hint 会显示在面板里，说明「什么时候才看得见」——这是实测出来的渲染条件，
     * 不是猜的（见各官方 client.js 的 renderSlot 调用点）。
     */
    const ANCHOR_CATALOG = [
      { id: 'conversation.composer.dock', name: '输入框底部工具行', hint: '与 tok/s 同排 · 需打开会话', order: 900 },
      { id: 'conversation.input.left', name: '输入框左侧', hint: '技能 / Computer Use 旁 · 需会话', order: 900 },
      { id: 'conversation.input.right', name: '输入框右侧', hint: '发送键左边 · 需会话', order: 900 },
      { id: 'conversation.input.overlay', name: '输入卡片左上浮层', hint: '需打开会话', order: 900 },
      { id: 'conversation.input.dock', name: '输入框上方排队区', hint: '有排队消息/附件才出现', order: 900 },
      { id: 'conversation.session.header.actions', name: '会话标题右侧', hint: '有会话即显示', order: 900 },
      { id: 'conversation.session.header.utilities', name: '会话头部工具区', hint: '有会话即显示', order: 900 },
      { id: 'sidebar.footer.action', name: '侧栏最底部', hint: '常驻 · 不依赖会话', order: 900 },
      { id: 'shell.overlay', name: '悬浮球（右下角）', hint: '浮在所有页面上 · 默认不勾', order: 900 },
    ]
    /** 默认位置：与 v0.2.1 行为完全一致（输入框底部那一行）。 */
    const DEFAULT_ANCHORS = ['conversation.composer.dock']
    /**
     * 其他插件直接挂在 `document.body` 上的常驻浮层（v0.4.0）。
     *
     * 为什么需要单独的机制：这些浮层**不在任何 slot 里**（它们用 slot 只为挂载
     * 一个建 DOM 的 React 组件），所以本插件原有的「按 slot 锚点隐藏子元素」那套
     * 完全够不着它们。只能用 selector 直接给目标节点打属性 + `display:none`。
     *
     * 收录标准（逐个读源码核实过，见 README 6.11）：
     *  1. 必须是**常驻可见**的浮层（用户抱怨「关不掉」的那种）；
     *  2. 必须能被 `display:none!important` 压住（对方不写内联 important 的 display）；
     *  3. 隐藏它不能连带毁掉对方的核心功能。
     *
     * ❌ 刻意不收录 `#dsh-session-manager-overlay-root`：它是会话管理器**全部弹窗**
     *    的透明承载根（全屏 fixed + pointerEvents:none），隐藏它 = 管理器彻底失灵，
     *    而且从界面上看不出原因。这类「承载容器」不属于可关闭的浮层。
     */
    const OVERLAY_CATALOG = [
      {
        id: 'get-admin-layer',
        selector: '#get-admin-layer',
        name: '管理员权限（右下角常驻）',
        hint: 'dsh-get-admin · 隐藏后「＋」菜单里仍有「取消管理员权限」',
      },
      {
        id: 'dsh-ce-progress-layer',
        selector: '#dsh-ce-progress-layer',
        name: 'CE 任务进度条',
        hint: 'dsh-ce-tools · 只在跑任务时出现，隐藏后任务将静默执行',
      },
    ]
    /** 隐藏属性名。 */
    const HIDDEN_ATTR = 'data-composer-butler-hidden'
    /** 浮层隐藏属性名（v0.4.0）。与 HIDDEN_ATTR 分开：取证时要能区分两种隐藏。 */
    const OVERLAY_ATTR = 'data-composer-butler-overlay-hidden'
    /** 管家自身标记属性：自己扫描自己时排除，且拒绝被隐藏（防自锁）。 */
    const SELF_ATTR = 'data-composer-butler-self'
    /** 输入框相关 slot 的公共前缀。 */
    const SLOT_PREFIX = 'conversation.input.'
    /**
     * v0.5.0：额外纳入隐藏范围的 slot。
     *
     * 为什么原来只扫 `conversation.input.*`：v0.1.0 的诉求就是「输入框被挤成一条缝」，
     * 扫描面收得越窄，越不容易误伤。但用户随后问「头部那几个（归档/后台任务/工作流）
     * 能不能也隐藏」，才暴露边界——它们在 `conversation.session.header.actions` 里，
     * 按前缀扫不到，面板里根本不出现。
     *
     * 纳入这两个 slot 的判断依据（源码核对，非猜测）：
     * - `conversation.session.header.actions` / `.utilities` 在官方
     *   `dsh-client-ui-conversation/lib/client.js:22924-22931` 声明为 `kind: "list"`，
     *   语义就是「给插件往里塞东西的列表」，子元素即独立控件；
     * - 两者都不含官方自身的必需控件（「标准模式」标签来自 entry-customization，
     *   归档/后台任务/工作流都是插件插进来的），隐藏不会破坏官方布局。
     *
     * 刻意**不**纳入的：
     * - `conversation.session.header.corner`：`kind: "single"`，被官方占用，注册会抛错；
     * - `conversation.composer.dock`（tok/s、缓存命中那排）：用户 2026-11-21 明确说
     *   「先不动，只做会话头部」，且它们是官方产出而非插件塞的；
     * - `conversation.session.header.views.actions`：挂在「⋯ 视图」菜单内部，
     *   隐藏后菜单项缺失比多一项更难察觉，先不碰。
     */
    const EXTRA_SCAN_SLOTS = [
      'conversation.session.header.actions',
      'conversation.session.header.utilities',
    ]
    /**
     * 某个 slot 是否进入「可隐藏控件」扫描范围。
     * scanControls（列清单 / 套用隐藏）与 reportScan（取证）共用这一个判定，
     * 避免两处各写一份前缀判断、日后改一处漏一处（v0.4.0 踩过同类问题）。
     */
    function isScanSlot(slot) {
      return slot.startsWith(SLOT_PREFIX) || EXTRA_SCAN_SLOTS.includes(slot)
    }
    /**
     * 快照取证范围 = 隐藏范围（isScanSlot）+ 我们自己三个入口所在的锚点。
     * 用显式清单而非 conversation.* 前缀：后者会把正文、用户消息等大量锚点全抓进来。
     */
    const EVIDENCE_SLOTS = [
      'conversation.composer.dock',
      'sidebar.panellist.actions',
      // v0.3.0：按钮可以投放到更多位置，这些锚点也要取证，
      // 否则「按钮在别处渲染了、快照里却查不到」。
      'conversation.input.left',
      'conversation.input.right',
      'conversation.input.overlay',
      'conversation.input.dock',
      'conversation.session.header.actions',
      'conversation.session.header.utilities',
      'sidebar.footer.action',
      'shell.overlay',
    ]
    /** 注入一次即可的样式表 id。 */
    const STYLE_ID = 'composer-butler-style'

    const inject = ['slots']

    // ── 样式 ────────────────────────────────────────────────────────────────
    /** 注入隐藏规则与面板外观。重复调用是幂等的。 */
    function ensureStyle() {
      if (document.getElementById(STYLE_ID) !== null) return
      const style = document.createElement('style')
      style.id = STYLE_ID
      style.textContent = [
        `[${HIDDEN_ATTR}]{display:none!important}`,
        // v0.4.0：其他插件的 body 浮层。用 !important 压住对方的内联 display
        // （实测 dsh-get-admin 从不写 display，dsh-ce-tools 写的是**非** important 的内联值，
        //  样式表的 !important 两者都能压住；见 README 6.11）。
        `[${OVERLAY_ATTR}]{display:none!important}`,
        '.cb-panel{position:fixed;z-index:99999;min-width:320px;max-width:min(92vw,460px);',
        'max-height:min(70vh,520px);overflow:auto;background:var(--dsh-surface,#fff);',
        'color:var(--dsh-text,#1f1f1f);border:1px solid var(--dsh-border,#d9d9d9);',
        'border-radius:10px;box-shadow:0 8px 28px rgba(0,0,0,.18);padding:10px;',
        'font-size:13px;line-height:1.5}',
        '.cb-head{display:flex;align-items:center;justify-content:space-between;gap:8px;margin-bottom:8px}',
        '.cb-title{font-weight:600}',
        '.cb-actions{display:flex;gap:6px;flex-wrap:wrap}',
        '.cb-btn{background:transparent;border:1px solid var(--dsh-border,#d9d9d9);border-radius:6px;',
        'cursor:pointer;padding:2px 8px;font-size:12px;color:inherit}',
        '.cb-btn:hover{background:var(--dsh-hover,rgba(0,0,0,.05))}',
        '.cb-row{display:flex;align-items:center;gap:8px;padding:4px 2px;border-radius:6px}',
        '.cb-row:hover{background:var(--dsh-hover,rgba(0,0,0,.05))}',
        '.cb-row label{display:flex;align-items:center;gap:8px;cursor:pointer;flex:1;min-width:0}',
        '.cb-name{flex:1;min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}',
        '.cb-slot{font-size:11px;opacity:.6;font-family:monospace}',
        '.cb-dup{font-size:11px;color:#c87b22;border:1px solid currentColor;border-radius:4px;padding:0 4px}',
        '.cb-empty{opacity:.65;padding:8px 2px}',
        '.cb-section{margin-top:8px;padding-top:8px;border-top:1px solid var(--dsh-border,#eee)}',
        '.cb-subtitle{font-weight:600;margin-bottom:4px}',
        // 悬浮球（shell.overlay 位置）：必须自己 fixed，不依赖 overlay 容器的定位。
        '.cb-float{position:fixed;right:16px;bottom:16px;z-index:9998;width:34px;height:34px;',
        'border-radius:50%;display:flex;align-items:center;justify-content:center;',
        'background:var(--dsh-surface,#fff);color:var(--dsh-text,#1f1f1f);',
        'border:1px solid var(--dsh-border,#d9d9d9);box-shadow:0 4px 14px rgba(0,0,0,.18);',
        'cursor:pointer;font-size:15px;line-height:1;padding:0}',
        '.cb-float:hover{background:var(--dsh-hover,rgba(0,0,0,.05))}',
      ].join('')
      document.head.appendChild(style)
    }

    // ── 指纹与控制项目录 ──────────────────────────────────────────────────────
    /** 取元素最显著的文本标识（截断，去空白）。 */
    function primaryText(el) {
      return (el.textContent ?? '').replace(/\s+/g, ' ').trim().slice(0, 18)
    }

    /** 取 svg 图标的路径前缀，用于图标型按钮的身份。 */
    function svgSignature(el) {
      const p = el.querySelector('svg path')
      const d = p?.getAttribute('d') ?? ''
      return d.replace(/\s+/g, '').slice(0, 24)
    }

    /**
     * 把会随状态漂移的文案压成稳定名。
     * 实测教训：PUA 按钮的 aria-label 是「PUA（当前会话已关闭）」↔「PUA（当前会话已开启）」，
     * 状态一切换整串就变 → 身份必须取括号/冒号/破折号前的前缀。
     */
    function stableName(text) {
      // 刻意不切 ASCII 连字符：否则 "hold-to-dictate" 会被压成 "hold" 造成误碰撞。
      return text.split(/[，,、（(：:—–]/)[0].trim().slice(0, 24)
    }

    /**
     * 把随计数漂移的文案压稳定：「1 个后台任务」→「N 个后台任务」。
     * 只对 v0.5.0 新纳入的 slot 生效（见 identityOf），不动输入框的存量身份。
     */
    function normalizeVolatile(text) {
      return text.replace(/[0-9][0-9.,]*/g, 'N')
    }

    /** 取元素的第一个 class token（用于头部控件的稳定身份）。 */
    function firstClassToken(el) {
      if (typeof el.className !== 'string') return ''
      const first = el.className.trim().split(/\s+/)[0]
      return (first ?? '').trim()
    }

    /**
     * 为一个控件生成稳定身份。
     * 优先级：aria-label → title → 文本 → svg 路径 → 同 slot 内序号兜底。
     * 这样身份跟随「控件语义」，而不是脆弱的 DOM 位置。
     *
     * v0.5.0 起，会话头部（EXTRA_SCAN_SLOTS）走另一条链：class 优先于文本。
     * 实测理由（scan.json，2026-11-21）：
     * - `div.sm-header` 的 textContent 把下拉菜单文字一起抓了进来
     *   （「归档标签/备注P3移动至工作区删除会」），菜单项一变整串就漂；
     * - 后台任务那个 div 写的是「1 个后台任务」，数字随任务数变；
     * 这两个若按文本取身份，用户勾了「隐藏」，一开关菜单/任务数变就失效。
     * class 在会话内稳定，代价是官方换 hash 类名时（跨版本）身份会变——
     * 已写入 README 九章已知限制，重新勾一次即可。
     *
     * 刻意不把这条规则套到 `conversation.input.*`：那会改掉用户已有 13 条
     * `::text::` / `::title::` 身份的 key，让存量隐藏全部失效。
     */
    function identityOf(el, slot, fallbackIndex) {
      const aria = (el.getAttribute('aria-label') ?? '').trim()
      if (aria !== '') return `${slot}::aria::${stableName(aria)}`
      const title = (el.getAttribute('title') ?? '').trim()
      if (title !== '') return `${slot}::title::${stableName(title)}`
      if (EXTRA_SCAN_SLOTS.includes(slot)) {
        const cls = firstClassToken(el)
        if (cls !== '') return `${slot}::class::${cls}`
        const volatileText = normalizeVolatile(primaryText(el))
        if (volatileText !== '') return `${slot}::text::${volatileText}`
        const volatileSvg = svgSignature(el)
        if (volatileSvg !== '') return `${slot}::svg::${volatileSvg}`
        return `${slot}::index::${fallbackIndex}`
      }
      const text = primaryText(el)
      if (text !== '') return `${slot}::text::${text}`
      const svg = svgSignature(el)
      if (svg !== '') return `${slot}::svg::${svg}`
      return `${slot}::index::${fallbackIndex}`
    }

    /**
     * 人类可读的控件名（面板展示用）。
     *
     * 会话头部（EXTRA_SCAN_SLOTS）用 innerText 而不是 textContent：
     * `div.sm-header` 的 textContent 会把**未展开的下拉菜单**文字一起算进来
     * （实测为「归档标签/备注P3移动至工作区删除会话」），而 innerText 只取
     * 当前渲染可见的文字，正是用户眼睛看到的那一块。
     * innerText 会触发一次重排，所以只在需要展示名时计算（scanControls 的
     * needLabel 参数控制）——applyHidden 每 60ms 跑一次，不能带这个代价。
     */
    function labelOf(el, index, slot, useVisibleText) {
      const aria = (el.getAttribute('aria-label') ?? '').trim()
      if (aria !== '') return aria
      const title = (el.getAttribute('title') ?? '').trim()
      if (title !== '') return title
      if (useVisibleText === true && typeof slot === 'string' && EXTRA_SCAN_SLOTS.includes(slot)) {
        let visible = ''
        try {
          visible = (el.innerText ?? '').replace(/\s+/g, ' ').trim()
        } catch {
          /* 个别环境不支持 innerText，退回下面的 textContent */
        }
        if (visible !== '') return visible.slice(0, 24)
        // 文字取不到（纯图标节点）时，用 class 给个人话名字。
        const cls = firstClassToken(el)
        if (cls !== '') return cls
      }
      const text = primaryText(el)
      if (text !== '') return text
      return `未命名控件 #${index + 1}`
    }

    /**
     * 扫描所有可隐藏 slot，返回控件清单。
     * 范围由 isScanSlot 决定（v0.5.0 起含会话头部的 actions / utilities）。
     * 隐藏单位 = slot 锚点的直接子元素（= 一个插件贡献的一个控件）。
     *
     * needLabel=false 时不计算 label：applyHidden 由 MutationObserver 每 60ms
     * 触发一次，而 labelOf 在会话头部要用 innerText（强制重排），拿不到 label
     * 的调用方（只看 key 的 applyHidden）必须能跳过这笔开销。
     */
    function scanControls(needLabel) {
      const withLabel = needLabel !== false
      const found = []
      const anchors = Array.from(document.querySelectorAll('[data-slot]'))
        .filter((el) => isScanSlot(el.getAttribute('data-slot') ?? ''))
      for (const anchor of anchors) {
        const slot = anchor.getAttribute('data-slot') ?? ''
        let index = 0
        for (const child of Array.from(anchor.children)) {
          // 管家自己的按钮不参与扫描：用户误关它就再也打不开面板了。
          if (child.closest(`[${SELF_ATTR}]`) !== null) {
            continue
          }
          const key = identityOf(child, slot, index)
          found.push({ key, slot, label: withLabel ? labelOf(child, index, slot, true) : '', element: child })
          index += 1
        }
      }
      return found
    }

    // ── 状态持久化 ───────────────────────────────────────────────────────────
    /**
     * 隐藏清单的模块级单例。
     * 实测教训（2026-11-01）：此前 apply 闭包与面板各自持有不同 Set，
     * 面板勾选只更新自己那份，observer 仍拿旧份 → 新建会话 DOM 重建时
     * 用旧状态重套用，刚隐藏的按钮又冒出来（用户报"没同步，要再点一次"）。
     * 所有读写必须经过 getHidden()，保证全局唯一一份。
     */
    let hiddenSet = null
    function getHidden() {
      if (hiddenSet === null) hiddenSet = new Set(readLocal())
      return hiddenSet
    }

    function readLocal() {
      try {
        const raw = window.localStorage?.getItem(STORAGE_KEY) ?? ''
        if (raw === '') return []
        const parsed = JSON.parse(raw)
        return Array.isArray(parsed) ? parsed.filter((x) => typeof x === 'string') : []
      } catch {
        return []
      }
    }

    function writeLocal(hidden) {
      try {
        window.localStorage?.setItem(STORAGE_KEY, JSON.stringify(hidden))
      } catch {
        /* 隐私模式/配额满：不阻断功能 */
      }
    }

    /**
     * 按钮显示位置的模块级单例（v0.3.0）。
     * 与 hidden 同一个教训：面板、设置页、各位置组件必须共享同一份，
     * 否则「面板里勾了、别处的按钮不响应」。
     */
    let anchorSet = null
    function getAnchors() {
      if (anchorSet === null) anchorSet = new Set(readAnchorLocal())
      return anchorSet
    }

    function readAnchorLocal() {
      try {
        const raw = window.localStorage?.getItem(ANCHORS_KEY) ?? ''
        // 从未设置过 → 用默认位置；显式存成 []（用户全取消勾选）要如实尊重，
        // 否则「全部取消」会变成「永远回不到空」。
        if (raw === '') return DEFAULT_ANCHORS.slice()
        const parsed = JSON.parse(raw)
        if (!Array.isArray(parsed)) return DEFAULT_ANCHORS.slice()
        const known = new Set(ANCHOR_CATALOG.map((entry) => entry.id))
        return parsed.filter((x) => typeof x === 'string' && known.has(x))
      } catch {
        return DEFAULT_ANCHORS.slice()
      }
    }

    function writeAnchorLocal(anchors) {
      try {
        window.localStorage?.setItem(ANCHORS_KEY, JSON.stringify(anchors))
      } catch {
        /* 隐私模式/配额满：不阻断功能 */
      }
    }

    /** 位置变更的订阅者（各位置的组件靠它即时重渲染）。 */
    const anchorListeners = new Set()
    function bumpAnchors() {
      for (const listener of Array.from(anchorListeners)) {
        try {
          listener()
        } catch {
          /* 单个订阅者出错不影响其它 */
        }
      }
    }

    /**
     * 组件里读当前位置并订阅变更。
     * 返回同一个 Set 引用，但订阅者在变更时会被通知重渲染 —— 所以
     * `anchors.has(id)` 的判断总是最新的。用递增计数而不是比较版本号：
     * React 对 setState 同值会直接 bail out，计数保证一定重渲染。
     */
    function useAnchors() {
      const [, force] = useState(0)
      useEffect(() => {
        const listener = () => force((n) => n + 1)
        anchorListeners.add(listener)
        return () => {
          anchorListeners.delete(listener)
        }
      }, [])
      return getAnchors()
    }

    /** 提交一份位置清单：本地落盘 + 上报 host + 通知所有位置组件重渲染。 */
    function commitAnchors(arr) {
      const set = getAnchors()
      set.clear()
      for (const id of arr) set.add(id)
      writeAnchorLocal(arr)
      pushHost(Array.from(getHidden()), arr, Array.from(getOverlays()))
      bumpAnchors()
      // ⚠️ 不能同步 reportScan：bumpAnchors 只是通知订阅者，React 的重渲染在之后才提交 DOM。
      // 同步采集会拍出「anchors 已删掉某位置、DOM 里那个按钮还在」的瞬时快照，
      // 让排查者以为「没勾选却渲染了」（2026-11-11 实测踩到，差点误判成 gate 失效）。
      // 推到下一个宏任务，让 React 先把 DOM 落定。
      setTimeout(reportScan, 0)
      return set
    }

    /** 勾/取消单个位置（组件与原生面板共用）。 */
    function toggleAnchor(id, on) {
      const next = Array.from(getAnchors())
      const at = next.indexOf(id)
      if (on && at < 0) next.push(id)
      if (!on && at >= 0) next.splice(at, 1)
      commitAnchors(next)
    }

    // ── 浮层隐藏状态（v0.4.0） ─────────────────────────────────────────────
    /**
     * 已隐藏浮层的模块级单例。与 hidden / anchors 同一条教训：
     * 面板、设置页、observer 必须共享同一份，否则「面板里勾了、DOM 又被顶回来」。
     */
    let overlaySet = null
    function getOverlays() {
      if (overlaySet === null) overlaySet = new Set(readOverlayLocal())
      return overlaySet
    }

    function readOverlayLocal() {
      try {
        const raw = window.localStorage?.getItem(OVERLAYS_KEY) ?? ''
        if (raw === '') return []
        const parsed = JSON.parse(raw)
        if (!Array.isArray(parsed)) return []
        const known = new Set(OVERLAY_CATALOG.map((entry) => entry.id))
        return parsed.filter((x) => typeof x === 'string' && known.has(x))
      } catch {
        return []
      }
    }

    function writeOverlayLocal(overlays) {
      try {
        window.localStorage?.setItem(OVERLAYS_KEY, JSON.stringify(overlays))
      } catch {
        /* 隐私模式/配额满：不阻断功能 */
      }
    }

    /**
     * 把浮层隐藏集合套用到 DOM；返回本次实际命中的节点数。
     *
     * ⚠️ 不能只对「勾选的」打标记：还要把**取消勾选的**去掉标记。
     * 用 `selector:not([attr])` 找不到「本该有标记但现在不该有」的节点，
     * 所以对每一个候选 selector 无条件做一次「设/删」。节点不存在时
     * querySelector 返回 null，什么都不做——插件没装、还没挂载都是正常情况。
     */
    function applyOverlays(overlays) {
      const set = new Set(overlays)
      let hit = 0
      for (const entry of OVERLAY_CATALOG) {
        let node = null
        try {
          node = document.querySelector(entry.selector)
        } catch {
          continue
        }
        if (node === null) continue
        if (set.has(entry.id)) {
          node.setAttribute(OVERLAY_ATTR, '1')
          hit += 1
        } else {
          node.removeAttribute(OVERLAY_ATTR)
        }
      }
      return hit
    }

    /** 浮层状态的订阅者（设置页的 React 清单靠它即时重渲染）。 */
    const overlayListeners = new Set()
    function bumpOverlays() {
      for (const listener of Array.from(overlayListeners)) {
        try {
          listener()
        } catch {
          /* 单个订阅者出错不影响其它 */
        }
      }
    }

    /** 组件里读当前浮层隐藏清单并订阅变更（与 useAnchors 同一套写法）。 */
    function useOverlays() {
      const [, force] = useState(0)
      useEffect(() => {
        const listener = () => force((n) => n + 1)
        overlayListeners.add(listener)
        return () => {
          overlayListeners.delete(listener)
        }
      }, [])
      return getOverlays()
    }

    /**
     * 提交一份浮层隐藏清单：本地落盘 + 上报 host + 套用 DOM + 刷新侦察快照。
     * 这是浮层状态的**唯一出口**（面板与设置页共用），避免两条路径写出不同结果。
     */
    function commitOverlays(arr) {
      const set = getOverlays()
      set.clear()
      for (const id of arr) set.add(id)
      writeOverlayLocal(arr)
      pushHost(Array.from(getHidden()), Array.from(getAnchors()), arr)
      applyOverlays(arr)
      bumpOverlays()
      reportScan()
      return set
    }

    /** 勾/取消单个浮层（组件与原生面板共用）。 */
    function toggleOverlay(id, on) {
      const next = Array.from(getOverlays())
      const at = next.indexOf(id)
      if (on && at < 0) next.push(id)
      if (!on && at >= 0) next.splice(at, 1)
      commitOverlays(next)
    }

    /**
     * 上报 host 落 state.json（失败不影响本地功能）。
     * 三个数组一起写，避免互相覆盖——state.json 里是同一份文档，
     * 只写其中一个会让另外两个变回旧值（v0.3.0 踩过，v0.4.0 再补第三个）。
     */
    function pushHost(hidden, anchors, overlays) {
      void fetch(`${API_BASE}/state`, {
        method: 'POST',
        headers: { 'content-type': 'application/json' },
        body: JSON.stringify({
          hidden,
          anchors,
          overlays: Array.isArray(overlays) ? overlays : Array.from(getOverlays()),
          updatedAt: new Date().toISOString(),
        }),
      }).catch(() => {})
    }

    /**
     * 采集当前工具栏快照并上报 host 落 scan.json。
     * 这是排查「控件身份漂移」的唯一眼睛：不靠猜 DOM，直接看真实结构。
     * 上报时机：页面加载后一次 + 每次打开面板一次（面板打开正是需要事实的时候）。
     */
    function reportScan() {
      try {
        const slots = []
        // 取证范围 = 可隐藏范围（isScanSlot）+ 我们自己三个入口所在锚点（EVIDENCE_SLOTS）。
        // 不用 conversation.* 前缀：那会把正文/用户消息等大量锚点全抓进来。
        const wanted = new Set(EVIDENCE_SLOTS)
        const anchors = Array.from(document.querySelectorAll('[data-slot]'))
          .filter((el) => isScanSlot(el.getAttribute('data-slot') ?? '') || wanted.has(el.getAttribute('data-slot') ?? ''))
        for (const anchor of anchors) {
          const slot = anchor.getAttribute('data-slot') ?? ''
          let index = 0
          const children = []
          // 我们自己的入口单独记账：SELF_ATTR 排除是为了不让管家把自己列进可隐藏清单，
          // 但取证时若一并排除，就会出现「按钮其实渲染了、快照里却看不到」的假象。
          const ours = []
          for (const child of Array.from(anchor.children)) {
            const isSelf = child.closest(`[${SELF_ATTR}]`) !== null
            const record = {
              key: identityOf(child, slot, index),
              tag: child.tagName.toLowerCase(),
              className: typeof child.className === 'string' ? child.className.slice(0, 60) : '',
              ariaLabel: child.getAttribute('aria-label') ?? '',
              title: child.getAttribute('title') ?? '',
              text: (child.textContent ?? '').replace(/\s+/g, ' ').trim().slice(0, 30),
              hidden: child.hasAttribute(HIDDEN_ATTR),
            }
            if (isSelf) {
              ours.push(record)
              continue
            }
            children.push(record)
            index += 1
          }
          slots.push({ slot, children, ours })
        }
        void fetch(`${API_BASE}/scan`, {
          method: 'POST',
          headers: { 'content-type': 'application/json' },
          body: JSON.stringify({
            capturedAt: new Date().toISOString(),
            hidden: Array.from(getHidden()),
            anchors: Array.from(getAnchors()),
            overlays: Array.from(getOverlays()),
            // 浮层的真实命中情况：勾了但节点还没出现时，光看 overlays 会误判成「没生效」。
            overlayHits: OVERLAY_CATALOG.map((entry) => {
              let present = false
              let hiddenNow = false
              try {
                const node = document.querySelector(entry.selector)
                present = node !== null
                hiddenNow = present && node.hasAttribute(OVERLAY_ATTR)
              } catch {
                /* 非法 selector 视为不存在 */
              }
              return { id: entry.id, selector: entry.selector, present, hidden: hiddenNow }
            }),
            diag,
            slots,
          }),
        }).catch(() => {})
      } catch {
        /* 侦察失败不影响主功能 */
      }
    }

    // ── 应用隐藏 ─────────────────────────────────────────────────────────────
    /** 把 hidden 集合套用到当前 DOM；返回本次实际命中的控件数。 */
    function applyHidden(hidden) {
      const set = new Set(hidden)
      let hit = 0
      // false = 只要 key，不要 label：这条路径由 observer 高频触发，
      // 而头部 label 要走 innerText（强制重排），不能每 60ms 付一次。
      for (const control of scanControls(false)) {
        const shouldHide = set.has(control.key)
        if (shouldHide) {
          control.element.setAttribute(HIDDEN_ATTR, '1')
          hit += 1
        } else {
          control.element.removeAttribute(HIDDEN_ATTR)
        }
      }
      return hit
    }

    /**
     * 提交一份隐藏清单：本地即时落盘 + 上报 host + 套用 DOM + 刷新侦察快照。
     * 工具栏浮层与「设置」分区共用这一个出口，保证行为完全一致。
     */
    function commitHidden(arr) {
      const set = getHidden()
      set.clear()
      for (const key of arr) set.add(key)
      writeLocal(arr)
      pushHost(arr, Array.from(getAnchors()), Array.from(getOverlays()))
      applyHidden(arr)
      reportScan()
      return set
    }

    // ── 面板（原生 DOM，避开 portal 与样式继承问题） ─────────────────────────
    let panelEl = null
    let panelCleanup = null

    /** 关闭面板并清理监听。 */
    function closePanel() {
      if (panelCleanup !== null) {
        panelCleanup()
        panelCleanup = null
      }
      if (panelEl !== null) {
        panelEl.remove()
        panelEl = null
      }
    }

    /**
     * slot 在面板里显示的中文短名。
     * v0.5.0 起扫描面不止输入框，`conversation.session.header.actions` 这类全名
     * 直接去掉前缀会原样留一长串（不是输入框前缀），所以改成显式映射。
     * 未收录的 slot 退回「去掉 conversation. 前缀」的写法，保证总有可读值。
     */
    const SLOT_LABELS = {
      'conversation.session.header.actions': '会话头部·操作',
      'conversation.session.header.utilities': '会话头部·工具',
    }
    /** 取 slot 的展示短名。 */
    function slotShortName(slot) {
      const mapped = SLOT_LABELS[slot]
      if (typeof mapped === 'string') return mapped
      if (slot.startsWith(SLOT_PREFIX)) return slot.slice(SLOT_PREFIX.length)
      return slot.replace(/^conversation\./, '')
    }

    /** 重新渲染面板列表。 */
    function renderRows(listEl, hidden, onChange) {
      listEl.textContent = ''
      const controls = scanControls()
      if (controls.length === 0) {
        const empty = document.createElement('div')
        empty.className = 'cb-empty'
        empty.textContent = '未发现可管理的控件。请先打开一个会话。'
        listEl.appendChild(empty)
        return
      }

      // 统计重复名：必须带上 slot 一起算。
      // v0.5.0 起扫描面跨了输入框与会话头部，只按 label 统计会把
      // 「两边各有一个同名按钮」误报成「同一工具栏里重复」。
      const nameCount = new Map()
      for (const c of controls) {
        const k = `${c.slot}\u0000${c.label}`
        nameCount.set(k, (nameCount.get(k) ?? 0) + 1)
      }

      for (const control of controls) {
        const row = document.createElement('div')
        row.className = 'cb-row'

        const label = document.createElement('label')
        const box = document.createElement('input')
        box.type = 'checkbox'
        box.checked = hidden.has(control.key)
        box.addEventListener('change', () => {
          if (box.checked) hidden.add(control.key)
          else hidden.delete(control.key)
          onChange()
        })

        const name = document.createElement('span')
        name.className = 'cb-name'
        name.textContent = control.label
        name.title = control.key

        label.appendChild(box)
        label.appendChild(name)

        if ((nameCount.get(`${control.slot}\u0000${control.label}`) ?? 0) > 1) {
          const dup = document.createElement('span')
          dup.className = 'cb-dup'
          dup.textContent = '重复'
          dup.title = '同一工具栏里出现了多个同名控件（多半来自两个功能相近的插件）'
          label.appendChild(dup)
        }

        const slotTag = document.createElement('span')
        slotTag.className = 'cb-slot'
        slotTag.textContent = slotShortName(control.slot)

        row.appendChild(label)
        row.appendChild(slotTag)
        listEl.appendChild(row)
      }
    }

    /**
     * 原生 DOM 版「按钮显示位置」清单（面板用）。
     * 设置页/插件详情页用 React 版 AnchorPlacement，两者共用同一份状态
     * （getAnchors / toggleAnchor），所以在哪边改都即时生效。
     */
    function renderAnchorRows(container) {
      container.textContent = ''
      const current = getAnchors()
      for (const entry of ANCHOR_CATALOG) {
        const row = document.createElement('div')
        row.className = 'cb-row'

        const label = document.createElement('label')
        const box = document.createElement('input')
        box.type = 'checkbox'
        box.checked = current.has(entry.id)
        box.addEventListener('change', () => {
          toggleAnchor(entry.id, box.checked)
          // 回读重绘：组件层可能同时改了状态，不能只信本地 box.checked。
          renderAnchorRows(container)
        })

        const name = document.createElement('span')
        name.className = 'cb-name'
        name.textContent = entry.name
        name.title = entry.id

        label.appendChild(box)
        label.appendChild(name)

        const why = document.createElement('span')
        why.className = 'cb-slot'
        why.textContent = entry.hint

        row.appendChild(label)
        row.appendChild(why)
        container.appendChild(row)
      }
    }

    /**
     * 原生 DOM 版「其他插件浮层」清单（面板用，v0.4.0）。
     * 与设置页的 React 版 OverlayToggleList 共用 getOverlays / toggleOverlay，状态只有一份。
     */
    function renderOverlayRows(container) {
      container.textContent = ''
      const current = getOverlays()
      for (const entry of OVERLAY_CATALOG) {
        const row = document.createElement('div')
        row.className = 'cb-row'

        const label = document.createElement('label')
        const box = document.createElement('input')
        box.type = 'checkbox'
        box.checked = current.has(entry.id)
        box.addEventListener('change', () => {
          toggleOverlay(entry.id, box.checked)
          // 回读重绘：host 补数据或 observer 变更可能同时改了状态，不能只信本地 box.checked。
          renderOverlayRows(container)
        })

        const name = document.createElement('span')
        name.className = 'cb-name'
        name.textContent = entry.name
        name.title = entry.selector

        label.appendChild(box)
        label.appendChild(name)

        const why = document.createElement('span')
        why.className = 'cb-slot'
        why.textContent = entry.hint

        row.appendChild(label)
        row.appendChild(why)
        container.appendChild(row)
      }
    }

    /** 打开面板：列出按钮位置 + 控件清单 + 开关 + 全部恢复 + 重新扫描。 */
    function openPanel(anchorBtn, hidden) {
      closePanel()

      const panel = document.createElement('div')
      panel.className = 'cb-panel'

      const head = document.createElement('div')
      head.className = 'cb-head'
      const title = document.createElement('span')
      title.className = 'cb-title'
      title.textContent = '输入框按钮管家'
      head.appendChild(title)

      const actions = document.createElement('div')
      actions.className = 'cb-actions'

      const listEl = document.createElement('div')

      /** 统一提交：本地即时落盘 + 应用 DOM + 上报 host + 刷新侦察快照。 */
      const commit = useCallbackLike(() => {
        // 走 commitHidden 而不是自己拼 writeLocal/pushHost：后者只写 hidden，
        // 会把 state.json 里的 anchors 覆盖掉（v0.3.0 起两者同在一个 state 文件）。
        commitHidden(Array.from(hidden))
        renderRows(listEl, hidden, commit)
      })

      const rescan = document.createElement('button')
      rescan.type = 'button'
      rescan.className = 'cb-btn'
      rescan.textContent = '重新扫描'
      rescan.addEventListener('click', () => renderRows(listEl, hidden, commit))

      const restore = document.createElement('button')
      restore.type = 'button'
      restore.className = 'cb-btn'
      restore.textContent = '全部恢复'
      restore.addEventListener('click', () => {
        hidden.clear()
        commit()
      })

      const close = document.createElement('button')
      close.type = 'button'
      close.className = 'cb-btn'
      close.textContent = '关闭'
      close.addEventListener('click', () => closePanel())

      actions.appendChild(rescan)
      actions.appendChild(restore)
      actions.appendChild(close)
      head.appendChild(actions)

      const hint = document.createElement('div')
      hint.className = 'cb-section'
      hint.style.fontSize = '11px'
      hint.style.opacity = '.7'
      hint.textContent = '只隐藏界面，不卸载插件——被隐藏的插件仍在后台运行。要彻底停用请用侧栏「插件」页的开关。'

      // ── 按钮显示位置（v0.3.0） ──────────────────────────────────────────
      // 用户 2026-11-11 要求：「把能放这个按键的地方都提供出来，用户选择在哪个位置显示」。
      // 可多选、默认勾 composer.dock；固定入口（本面板所在的设置页/侧栏更多）不参与勾选。
      const anchorSection = document.createElement('div')
      anchorSection.className = 'cb-section'
      const anchorTitle = document.createElement('div')
      anchorTitle.className = 'cb-subtitle'
      anchorTitle.textContent = '按钮显示位置（可多选，勾上即出现）'
      const anchorRows = document.createElement('div')
      anchorSection.appendChild(anchorTitle)
      anchorSection.appendChild(anchorRows)
      renderAnchorRows(anchorRows)

      // ── 其他插件浮层（v0.4.0） ──────────────────────────────────────────
      // 用户 2026-11-21 要求：右下角常驻的「管理员权限」也要能隐藏。
      // 它不在任何 slot 里（见 OVERLAY_CATALOG 注释），所以单独一个分区，
      // 并明确写出「这是别人的浮层、副作用是什么」——不给副作用说明的开关是陷阱。
      const overlaySection = document.createElement('div')
      overlaySection.className = 'cb-section'
      const overlayTitle = document.createElement('div')
      overlayTitle.className = 'cb-subtitle'
      overlayTitle.textContent = '其他插件浮层（勾上即隐藏，误关后果见右）'
      const overlayRows = document.createElement('div')
      overlaySection.appendChild(overlayTitle)
      overlaySection.appendChild(overlayRows)
      renderOverlayRows(overlayRows)

      panel.appendChild(head)
      panel.appendChild(anchorSection)
      panel.appendChild(overlaySection)
      panel.appendChild(listEl)
      panel.appendChild(hint)

      renderRows(listEl, hidden, commit)
      // 面板打开即上报快照：这是最需要真实 DOM 事实的时刻。
      reportScan()

      // 定位：贴着按钮下方；空间不足则上翻。全部用视口坐标（panel 是 fixed）。
      document.body.appendChild(panel)
      const rect = anchorBtn.getBoundingClientRect()
      const pw = panel.offsetWidth
      const ph = panel.offsetHeight
      const left = Math.min(Math.max(8, rect.left + rect.width / 2 - pw / 2), window.innerWidth - pw - 8)
      const top = rect.top - ph - 8 >= 8 ? rect.top - ph - 8 : rect.bottom + 8
      panel.style.left = `${Math.round(left)}px`
      panel.style.top = `${Math.round(Math.min(top, window.innerHeight - ph - 8))}px`

      panelEl = panel

      // 点外部关闭；Escape 关闭。
      const onDocDown = (event) => {
        if (panel.contains(event.target)) return
        if (anchorBtn.contains(event.target)) return
        closePanel()
      }
      const onKey = (event) => {
        if (event.key === 'Escape') closePanel()
      }
      document.addEventListener('mousedown', onDocDown, true)
      document.addEventListener('keydown', onKey, true)
      panelCleanup = () => {
        document.removeEventListener('mousedown', onDocDown, true)
        document.removeEventListener('keydown', onKey, true)
      }
    }

    /** 无 hook 场景下的稳定回调包装（面板用原生 DOM，不需要 React 依赖）。 */
    function useCallbackLike(fn) {
      return fn
    }

    // ── 组件 ────────────────────────────────────────────────────────────────
    /**
     * 「⋯」按钮。点击打开管家面板。
     * 状态从 localStorage 读一次，之后由面板内部维护。
     */
    function ButlerButton() {
      const ref = useRef(null)
      const onClick = useCallback(() => {
        if (panelEl !== null) {
          closePanel()
          return
        }
        if (ref.current !== null) openPanel(ref.current, getHidden())
      }, [])

      return h('button', {
        ref,
        type: 'button',
        title: '输入框按钮管家：自定义显示哪些控件',
        'aria-label': '输入框按钮管家',
        [SELF_ATTR]: '1',
        onClick,
        style: {
          background: 'transparent',
          border: '1px solid var(--dsh-border, #d9d9d9)',
          borderRadius: '6px',
          cursor: 'pointer',
          padding: '2px 8px',
          lineHeight: 1.4,
          fontSize: '14px',
          color: 'inherit',
        },
      }, '⋯')
    }

    /**
     * 悬浮球（v0.3.0，`shell.overlay` 位置）：固定右下角，任何页面都看得见。
     * 默认不勾选——它会浮在设置页等所有界面上，可能挡住右下角内容。
     */
    function FloatingButlerButton() {
      const ref = useRef(null)
      const onClick = useCallback(() => {
        if (panelEl !== null) {
          closePanel()
          return
        }
        if (ref.current !== null) openPanel(ref.current, getHidden())
      }, [])

      return h('button', {
        ref,
        type: 'button',
        className: 'cb-float',
        title: '输入框按钮管家：自定义显示哪些控件',
        'aria-label': '输入框按钮管家',
        [SELF_ATTR]: '1',
        onClick,
      }, '⋯')
    }

    /**
     * 位置开关（v0.3.0）：把候选位置包一层，只有被勾选时才渲染内部组件。
     *
     * 为什么用「全量注册 + 组件自决渲染」而不是「切换时动态注册/注销」：
     * 九个位置一次性注册好，切换位置只是改一份 Set（React 重渲染），
     * 不依赖 slots.register 的返回值能否当注销函数用——那属于未公开契约，
     * 猜错会出现「旧位置的按钮残留 / 新位置不出现」这类只能在界面上看出来的坏。
     *
     * 未选中时返回 null：React 不产生任何 DOM，对官方布局零影响。
     * 但 slot entry 本身仍在册（例如 sidebar.footer.action 这类 list 槽位会
     * 认为「有注册项」），这与 v0.2.1 的行为一致，不会让官方容器多出可见元素。
     */
    function makeAnchorGate(anchorId, kind) {
      function AnchorGate(props) {
        const anchors = useAnchors()
        if (!anchors.has(anchorId)) return null
        if (kind === 'float') return h(FloatingButlerButton, null)
        return h(ButlerButton, props ?? {})
      }
      return AnchorGate
    }

    /**
     * 「按钮显示位置」选择区（React 版，设置页与插件详情页共用）。
     * 与原生面板版 renderAnchorRows 共用 getAnchors / toggleAnchor，状态只有一份。
     */
    function AnchorPlacement() {
      const anchors = useAnchors()
      return h('div', { 'data-cb-anchors': '1' },
        h('p', { style: { margin: '0 0 8px', opacity: 0.75, fontSize: 13 } },
          '按钮显示位置（可多选，勾上即在对应位置出现「⋯」，改完立即生效并保存）。设置页与侧栏「更多」这两个入口固定保留，不会被关掉。'),
        ANCHOR_CATALOG.map((entry) => h('div', {
          key: entry.id,
          style: { display: 'flex', alignItems: 'center', gap: 8, padding: '4px 2px' },
        },
          h('label', { style: { display: 'flex', alignItems: 'center', gap: 8, cursor: 'pointer', flex: 1, minWidth: 0 } },
            h('input', {
              type: 'checkbox',
              checked: anchors.has(entry.id),
              onChange: (event) => toggleAnchor(entry.id, event.target.checked),
            }),
            h('span', {
              title: entry.id,
              style: { flex: 1, minWidth: 0, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' },
            }, entry.name)),
          h('span', { style: { fontSize: 11, opacity: 0.6 } }, entry.hint))))
    }

    /**
     * 「其他插件浮层」选择区（React 版，设置页与插件详情页共用，v0.4.0）。
     * 与原生面板版 renderOverlayRows 共用 getOverlays / toggleOverlay，状态只有一份。
     *
     * 每一项都把自己的副作用写在右侧——不给副作用说明的开关是陷阱：
     * 隐藏「管理员权限」后释放权限要走「＋」菜单，隐藏「CE 进度条」后任务会静默执行。
     */
    function OverlayToggleList() {
      const overlays = useOverlays()
      return h('div', { 'data-cb-overlays': '1' },
        h('p', { style: { margin: '0 0 8px', opacity: 0.75, fontSize: 13 } },
          '其他插件直接挂在页面上的常驻浮层（不在插槽里，只能按节点隐藏）。勾上即隐藏，改完立即生效并保存；取消勾选立即回来。'),
        OVERLAY_CATALOG.map((entry) => h('div', {
          key: entry.id,
          style: { display: 'flex', alignItems: 'center', gap: 8, padding: '4px 2px' },
        },
          h('label', { style: { display: 'flex', alignItems: 'center', gap: 8, cursor: 'pointer', flex: 1, minWidth: 0 } },
            h('input', {
              type: 'checkbox',
              checked: overlays.has(entry.id),
              onChange: (event) => toggleOverlay(entry.id, event.target.checked),
            }),
            h('span', {
              title: entry.selector,
              style: { flex: 1, minWidth: 0, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' },
            }, entry.name)),
          h('span', { style: { fontSize: 11, opacity: 0.6 } }, entry.hint))))
    }

    /**
     * 「设置 → 输入框按钮管家」分区：常驻、不受工具栏宽度影响。
     *
     * 为什么需要它（实测教训 2026-11-10）：工具栏上的「⋯」入口在窄窗口/控件多时
     * 会被官方换行挤掉，用户找不到入口就无法改设置。设置分区是官方常驻位置，
     * 与工具栏入口共用同一份状态与同一套提交逻辑（commitHidden）。
     */
    function ButlerSettings() {
      const [snapshot, setSnapshot] = useState(() => scanControls())

      // 分区打开时重扫一次：控件可能因插件热装配增减。
      useEffect(() => {
        setSnapshot(scanControls())
        reportScan()
      }, [])

      // 重复计数按 slot+label 分组，理由同 renderRows（v0.5.0 扫描面跨区）。
      const nameCount = new Map()
      for (const control of snapshot) {
        const k = `${control.slot}\u0000${control.label}`
        nameCount.set(k, (nameCount.get(k) ?? 0) + 1)
      }

      const toggle = (key, on) => {
        const next = Array.from(getHidden())
        if (on) {
          if (!next.includes(key)) next.push(key)
        } else {
          const at = next.indexOf(key)
          if (at >= 0) next.splice(at, 1)
        }
        commitHidden(next)
        setSnapshot(scanControls())
      }

      const restoreAll = () => {
        commitHidden([])
        setSnapshot(scanControls())
      }

      const rescan = () => {
        setSnapshot(scanControls())
        reportScan()
      }

      const box = { display: 'flex', alignItems: 'center', gap: 8, padding: '4px 2px', borderRadius: 6 }
      const mono = { fontSize: 11, opacity: 0.6, fontFamily: 'monospace' }

      return h('div', { style: { maxWidth: 640 } },
        // v0.3.0：「按钮显示位置」放在最前面——决定入口在哪，比决定隐藏哪些控件更优先。
        h('div', { style: { marginBottom: 16, paddingBottom: 12, borderBottom: '1px solid var(--dsh-border,#eee)' } },
          h(AnchorPlacement, null)),
        // v0.4.0：其他插件浮层（管理员权限 / CE 进度条）。
        h('div', { style: { marginBottom: 16, paddingBottom: 12, borderBottom: '1px solid var(--dsh-border,#eee)' } },
          h(OverlayToggleList, null)),
        h('p', { style: { margin: '0 0 12px', opacity: 0.75, fontSize: 13 } },
          '勾选即隐藏对应控件。只隐藏界面，不卸载插件——被隐藏的插件仍在后台运行；要彻底停用请去「插件」页的开关。'),
        snapshot.length === 0
          ? h('p', { style: { opacity: 0.65 } }, '未发现可管理的控件，请先打开一个会话，或点「重新扫描」。')
          : h('div', null, snapshot.map((control) => h('div', { key: control.key, style: box },
              h('label', { style: { display: 'flex', alignItems: 'center', gap: 8, cursor: 'pointer', flex: 1, minWidth: 0 } },
                h('input', {
                  type: 'checkbox',
                  checked: getHidden().has(control.key),
                  onChange: (event) => toggle(control.key, event.target.checked),
                }),
                h('span', { title: control.key, style: { flex: 1, minWidth: 0, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' } }, control.label),
                (nameCount.get(`${control.slot}\u0000${control.label}`) ?? 0) > 1
                  ? h('span', { style: { fontSize: 11, color: '#c87b22', border: '1px solid currentColor', borderRadius: 4, padding: '0 4px' }, title: '同一工具栏里有多个同名控件（多半来自功能相近的两个插件）' }, '重复')
                  : null),
              h('span', { style: mono }, slotShortName(control.slot))
            ))),
        h('div', { style: { display: 'flex', gap: 8, marginTop: 12 } },
          h('button', { type: 'button', className: 'cb-btn', onClick: rescan }, '重新扫描'),
          h('button', { type: 'button', className: 'cb-btn', onClick: restoreAll }, '全部恢复'))
      )
    }

    /**
     * 插件详情页配置区（`plugins.bundle.config`，keyed slot，scope root）。
     *
     * 官方 plugin-manager 的消费点（源码核实，行 6022）：
     *   renderSlot("plugins.bundle.config", { view: "page" }, { entryKey: pkg.name })
     * slot 声明为 `{ kind: "keyed", scope: "root" }`，keyed slot 同一 key 只能注册一次，
     * 所以 register 的 `key` 必须与 package.json 的 name 完全一致。
     *
     * 两个视图：page = 完整设置面板（与「设置 → 输入框按钮管家」同源同状态）；
     * summary = 一行摘要 + 全部恢复，避免把长列表塞进插件卡片。
     *
     * ⚠️ v0.2.0 的教训：这里只写了 `h(ButlerPluginConfig, …)` 却**没有定义**该组件，
     * 打开插件详情页会抛 ReferenceError，被官方 SlotErrorBoundary 吞掉，界面表现为
     * 配置区一片空白（不报错、无日志）。v0.2.1 补齐定义。
     */
    function ButlerPluginConfig(props) {
      const [tick, setTick] = useState(0)
      const view = props?.view === 'summary' ? 'summary' : 'page'
      if (view === 'page') return h(ButlerSettings, null)

      const snapshot = scanControls()
      return h('div', {
        'data-cb-plugin-config': 'summary',
        'data-cb-tick': tick,
        style: { display: 'flex', alignItems: 'center', gap: 12, flexWrap: 'wrap' },
      },
        h('span', { style: { fontSize: 13, opacity: 0.8 } },
          `工具栏控件 ${snapshot.length} 个，已隐藏 ${getHidden().size} 个`),
        h('button', {
          type: 'button',
          className: 'cb-btn',
          onClick: () => {
            commitHidden([])
            setTick(tick + 1)
          },
        }, '全部恢复'))
    }

    /**
     * 侧栏「更多」菜单里的一行（用户 2026-11-10 指定的位置）。
     *
     * 协议对照官方 entry-customization 的 sidebar.panellist.actions 注册：
     * 菜单行先 onDismiss 收起菜单，再执行动作。这里动作是打开管家面板，
     * 用一个视口中央的虚拟锚点定位（面板本身是 fixed 原生 DOM，不依赖按钮位置）。
     *
     * 安全性：该 slot 不在注入器 KNOWN_SLOTS 里，但校验是「文件内存在任意一个
     * 白名单注册即通过」（REGISTER_NAME 为非贪婪全文 test），本文件已有
     * conversation.input.dock 与 settings.section 两个白名单项兜底，故不会被跳过恢复。
     */
    function SidebarButlerRow(props) {
      const onDismiss = typeof props?.onDismiss === 'function' ? props.onDismiss : () => {}
      const onClick = useCallback(() => {
        onDismiss()
        if (panelEl !== null) {
          closePanel()
          return
        }
        openPanel(makeViewportAnchor(), getHidden())
      }, [onDismiss])

      // 与官方菜单行同构（Menu / MenuItemButton 的观感）：整行可点、hover 高亮、
      // 左侧图标 + 文案 + 右侧灰字说明。样式走 --dsw-* 变量（官方主题前缀），
      // 取不到时用浅灰兜底，深色主题下也不会变成刺眼白底。
      const base = {
        display: 'flex', alignItems: 'center', gap: 8, width: '100%',
        background: 'transparent', border: 'none', cursor: 'pointer',
        padding: '6px 8px', borderRadius: 6, fontSize: 14, lineHeight: '22px',
        color: 'inherit', textAlign: 'left', font: 'inherit',
      }
      return h('button', {
        type: 'button',
        onClick,
        title: '输入框按钮管家：自定义输入框工具栏显示哪些控件',
        'aria-label': '输入框按钮管家',
        [SELF_ATTR]: '1',
        style: base,
        onMouseEnter: (event) => {
          event.currentTarget.style.background = 'var(--dsw-alias-interactive-bg-hover, rgba(127,127,127,0.12))'
        },
        onMouseLeave: (event) => {
          event.currentTarget.style.background = 'transparent'
        },
      },
        h('span', { 'aria-hidden': 'true', style: { flex: 'none', width: 16, textAlign: 'center' } }, '⋯'),
        h('span', { style: { flex: 1, minWidth: 0, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' } }, '输入框按钮管家'),
        h('span', { style: { flex: 'none', fontSize: 11, opacity: 0.55 } }, '工具栏显隐'))
    }

    /** 虚拟锚点：让面板落在视口中部，供无按钮场景（菜单行）使用。 */
    function makeViewportAnchor() {
      return {
        getBoundingClientRect: () => ({
          left: window.innerWidth * 0.5 - 120,
          top: window.innerHeight * 0.5 - 60,
          right: window.innerWidth * 0.5 - 120 + 240,
          bottom: window.innerHeight * 0.5 - 60 + 120,
          width: 240,
          height: 120,
        }),
        contains: () => false,
      }
    }

    /**
     * 注册诊断（2026-11-10 加）：⋯ 按钮从未成功渲染，需要事实而非猜测。三层递进：
     *  - attempted：apply 已声明要挂这个 slot；
     *  - declared：官方 slots.inject 的 callback 被执行过 —— 源码核实该 callback
     *    仅在 `spec !== void 0`（slot 已被官方声明）时才跑，所以「attempted 有、
     *    declared 无」= 官方在这个页面根本没声明该 slot；
     *  - rendered：我们的组件真的被 React 调用过 —— 「declared 有、rendered 无」
     *    = slot 存在但渲染条件不满足（例如 scope: session 而无会话）。
     *
     * ⚠️ 刻意**不**把 register 调用包进辅助函数：注入器 clientSkeletonProblems 用
     * 正则 `register\(\{[\s\S]*?name:['"]<白名单>['"]` 判定骨架合法性，包一层就匹配
     * 不到字面量 → 宿主重启被判坏骨架跳过恢复（实测踩过，见迭代记录 v0.2.0）。
     * 因此三处注册保持 `slots.register({ name: '…' }, …)` 的字面量写法。
     */
    const diag = { attempted: [], declared: [], rendered: [], errors: [] }

    /** 标记某 slot 已被官方声明（inject callback 被执行）。 */
    function markDeclared(slotName) {
      if (!diag.declared.includes(slotName)) diag.declared.push(slotName)
    }

    /** 包一层组件以记录它是否真的被渲染过。 */
    function trackRender(slotName, Comp) {
      return (props) => {
        if (!diag.rendered.includes(slotName)) diag.rendered.push(slotName)
        return h(Comp, props)
      }
    }

    // ── 应用 ────────────────────────────────────────────────────────────────
    /**
     * 挂载：注入样式 → 恢复已保存的隐藏状态 → 用 MutationObserver 让新渲染的
     * 控件自动继承状态（DSH 切换会话/新插件热装配时 DOM 会重建）。
     */
    function apply(ctx) {
      ensureStyle()

      const hidden = getHidden()
      applyHidden(Array.from(hidden))

      // host 上的 state.json 是权威副本：本地为空时用它补一次（换浏览器/清缓存场景）。
      if (hidden.size === 0) {
        void fetch(`${API_BASE}/state`)
          .then((r) => (r.ok ? r.json() : null))
          .then((data) => {
            const remote = Array.isArray(data?.hidden) ? data.hidden : []
            if (remote.length === 0) return
            // 原地改单例（不能重新赋值，否则 observer 与面板还持旧引用）。
            hidden.clear()
            for (const key of remote) hidden.add(key)
            writeLocal(remote)
            applyHidden(remote)
          })
          .catch(() => {})
      }

      // 位置配置（v0.3.0）同样以 host 的 state.json 为权威副本。
      // 只在「本地从未存过」时补一次：用户显式全取消（存成 []）不能被远端默认值顶回来。
      const anchors = getAnchors()
      if (window.localStorage?.getItem(ANCHORS_KEY) === null) {
        void fetch(`${API_BASE}/state`)
          .then((r) => (r.ok ? r.json() : null))
          .then((data) => {
            const remote = Array.isArray(data?.anchors) ? data.anchors : []
            if (remote.length === 0) return
            const known = new Set(ANCHOR_CATALOG.map((entry) => entry.id))
            const next = remote.filter((id) => typeof id === 'string' && known.has(id))
            if (next.length === 0) return
            // 原地改单例（不能重新赋值，否则已渲染的组件还持旧引用）。
            anchors.clear()
            for (const id of next) anchors.add(id)
            writeAnchorLocal(next)
            bumpAnchors()
          })
          .catch(() => {})
      }

      // 浮层隐藏（v0.4.0）：先把本地清单套上（对方浮层可能还没挂载，applyOverlays 会跳过不存在节点），
      // 再由 observer 在浮层出现时补标记。
      const overlays = getOverlays()
      applyOverlays(Array.from(overlays))

      // 浮层配置同样以 host 的 state.json 为权威副本；只在「本地从未存过」时补一次，
      // 用户显式全取消（存成 []）不能被远端旧值顶回来。
      if (window.localStorage?.getItem(OVERLAYS_KEY) === null) {
        void fetch(`${API_BASE}/state`)
          .then((r) => (r.ok ? r.json() : null))
          .then((data) => {
            const remote = Array.isArray(data?.overlays) ? data.overlays : []
            if (remote.length === 0) return
            const known = new Set(OVERLAY_CATALOG.map((entry) => entry.id))
            const next = remote.filter((id) => typeof id === 'string' && known.has(id))
            if (next.length === 0) return
            overlays.clear()
            for (const id of next) overlays.add(id)
            writeOverlayLocal(next)
            applyOverlays(next)
          })
          .catch(() => {})
      }

      // DOM 变动后重新套用（节流：合并 60ms 内的连续变动）。
      // v0.4.0 起浮层隐藏也要在这里重套：对方插件可能懒加载（body 浮层按需 append），
      // 挂上来时没人会给它打标记，只有 observer 能第一时间发现并补上。
      let pending = 0
      const observer = new MutationObserver(() => {
        if (pending !== 0) return
        pending = window.setTimeout(() => {
          pending = 0
          if (hidden.size > 0) applyHidden(Array.from(hidden))
          if (getOverlays().size > 0) applyOverlays(Array.from(getOverlays()))
        }, 60)
      })
      observer.observe(document.body, { childList: true, subtree: true })

      ctx.effect(() => () => {
        if (pending !== 0) window.clearTimeout(pending)
        observer.disconnect()
        closePanel()
      }, 'composer-butler: observer')

      // 页面加载后自动上报一次快照（composer 渲染晚于模块加载，延迟 2s）。
      // 不打开面板也有事实可查，用于排查控件身份漂移。
      const bootScanTimer = window.setTimeout(reportScan, 2000)
      ctx.effect(() => () => window.clearTimeout(bootScanTimer), 'composer-butler: boot scan')

      // ── 可选按钮位置（v0.3.0） ──────────────────────────────────────────
      // 用户 2026-11-11 要求：「把能放这个按键的地方都提供出来，用户选择在哪个位置显示」。
      // 九个位置一次性注册，各位置组件读 getAnchors() 决定自己渲不渲染：
      //  - 切换位置只是改一份 Set + React 重渲染，不依赖 slots.register 的返回值
      //    能否当注销函数用（那是未公开契约，猜错会留下「旧位置按钮残留」这类坏）；
      //  - 未选中时组件返回 null，React 不产生 DOM，对官方布局零影响。
      //
      // ⚠️ composer.dock 这一条必须保持 `register({ ... name: '...' })` 的字面量写法：
      // 注入器 clientSkeletonProblems 用正则在本文件里搜白名单 slot 的 register 字面量
      // （KNOWN_SLOTS 含 conversation.composer.dock / settings.section），靠它判定
      // 「骨架合法、重启可以恢复」。下面的循环注册不在白名单内，但只要这一条还在，校验就过。
      ctx.effect(() => {
        diag.attempted.push('conversation.composer.dock')
        return ctx.slots.inject('conversation.composer.dock', () => {
          markDeclared('conversation.composer.dock')
          return ctx.slots.register({
            name: 'conversation.composer.dock',
            id: 'composer-butler',
            order: 900,
            label: () => '输入框按钮管家',
          }, trackRender('conversation.composer.dock', makeAnchorGate('conversation.composer.dock', 'inline')))
        })
      }, 'composer-butler: composer 按钮')

      // 其余八个位置：同一个模式批量注册（名字取自 ANCHOR_CATALOG，不重复写死）。
      for (const anchor of ANCHOR_CATALOG) {
        if (anchor.id === 'conversation.composer.dock') continue
        const kind = anchor.id === 'shell.overlay' ? 'float' : 'inline'
        ctx.effect(() => {
          diag.attempted.push(anchor.id)
          return ctx.slots.inject(anchor.id, () => {
            markDeclared(anchor.id)
            return ctx.slots.register({
              name: anchor.id,
              id: 'composer-butler',
              order: anchor.order,
              label: () => '输入框按钮管家',
            }, trackRender(anchor.id, makeAnchorGate(anchor.id, kind)))
          })
        }, `composer-butler: ${anchor.id}`)
      }

      // 常驻入口：设置 → 输入框按钮管家。窄窗口把工具栏按钮挤掉时，这里始终能改。
      ctx.effect(() => {
        diag.attempted.push('settings.section')
        return ctx.slots.inject('settings.section', () => {
          markDeclared('settings.section')
          return ctx.slots.register({
            name: 'settings.section',
            id: 'composer-butler',
            order: 36,
            label: () => '输入框按钮管家',
          }, trackRender('settings.section', () => h(ButlerSettings, null)))
        })
      }, 'composer-butler: 设置分区')

      // 用户 2026-11-10 指定位置：侧栏「更多」菜单里加一行，点开即改。
      // order 用负值（-100）而不是正数：list slot 按 (priority, order) 升序渲染，
      // 官方 entry-customization 的行没设 order（默认 0）且会列出全部面板条目，
      // 正数会让我们这一行掉到菜单最底部（屏幕矮时得滚动才看得见，v0.2.0 即如此）。
      ctx.effect(() => {
        diag.attempted.push('sidebar.panellist.actions')
        return ctx.slots.inject('sidebar.panellist.actions', () => {
          markDeclared('sidebar.panellist.actions')
          return ctx.slots.register({
            name: 'sidebar.panellist.actions',
            id: 'composer-butler',
            order: -100,
            label: () => '输入框按钮管家',
          }, trackRender('sidebar.panellist.actions', (props) => h(SidebarButlerRow, props ?? {})))
        })
      }, 'composer-butler: 侧栏更多菜单行')

      // 插件详情页配置区（用户 2026-11-10 要求「点进去还能更多设置」）。
      // 协议对照已装插件 @michengai/dsh-pua 实测写法：
      //   inject('plugins.bundle.config') → register({ name, key: <bundle 包名> }, Comp)
      //   官方按 view 区分两种渲染：'summary' 卡片摘要、'page' 完整页面。
      // 该 slot 不在注入器 KNOWN_SLOTS 内，但同文件已有 composer.dock / settings.section
      // 两个白名单注册兜底（校验是「存在任意一个」），故不影响重启恢复。
      ctx.effect(() => {
        diag.attempted.push('plugins.bundle.config')
        return ctx.slots.inject('plugins.bundle.config', () => {
          markDeclared('plugins.bundle.config')
          return ctx.slots.register({
            name: 'plugins.bundle.config',
            key: '@duma520/dsh-composer-butler',
          }, trackRender('plugins.bundle.config', (props) => h(ButlerPluginConfig, props ?? {})))
        })
      }, 'composer-butler: 详情页配置区')
    }

    exports.apply = apply
    exports.inject = inject
    exports.name = '@duma520/dsh-composer-butler'
    // 便于在浏览器控制台手工核对（不作为公开 API）。
    exports.__test = {
      scanControls,
      identityOf,
      applyHidden,
      getAnchors,
      commitAnchors,
      ANCHOR_CATALOG,
      // v0.4.0：浮层隐藏
      getOverlays,
      applyOverlays,
      commitOverlays,
      OVERLAY_CATALOG,
    }
    return module.exports
  },
})
