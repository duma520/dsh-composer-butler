# 输入框按键管家 · dsh-composer-butler

> **一句话**：给你的 DSH 输入框工具栏装一个「总开关面板」——把那些你可能一年用一次、却天天占着地方的按钮收起来，想用的时候一条命令全放回来。

[![版本](https://img.shields.io/badge/version-0.5.1-blue)](https://github.com/duma520/dsh-composer-butler/releases)
[![许可](https://img.shields.io/badge/license-AGPL--3.0-blue)](LICENSE)
[![平台](https://img.shields.io/badge/platform-DSH%20Web%20GUI-purple)](https://github.com/duma520/dsh-composer-butler)
[![构建](https://img.shields.io/badge/build-%E9%9B%B6%E6%9E%84%E5%BB%BA-brightgreen)](https://github.com/duma520/dsh-composer-butler)

> 本项目遵守「任何敏感信息不得上传到仓库」的最高红线：仓库里没有你的隐藏清单、没有扫描快照、没有任何密钥。
> 运行期数据（`state.json` / `scan.json` / `rules.json`）全部在 `.gitignore` 里，永远不会被提交。

---

## 目录

- [一、这是什么东西](#一这是什么东西)
  - [1.1 用一句人话说](#11-用一句人话说)
  - [1.2 一个类比](#12-一个类比)
  - [1.3 六个真实场景](#13-六个真实场景)
  - [1.4 它**不**做什么](#14-它不做什么)
  - [1.5 名词表（看不懂先查这里）](#15-名词表看不懂先查这里)
- [二、零基础安装](#二零基础安装)
  - [2.1 装之前先确认三件事](#21-装之前先确认三件事)
  - [2.2 方式一：从 zip / 源码装进 profile（通用）](#22-方式一从-zip--源码装进-profile通用)
  - [2.3 方式二：本机有注入器插件时，一条命令](#23-方式二本机有注入器插件时一条命令)
  - [2.4 方式三：开发调试（改完即生效）](#24-方式三开发调试改完即生效)
  - [2.5 三种验证方法](#25-三种验证方法)
  - [2.6 卸载（含数据清理）](#26-卸载含数据清理)
  - [2.7 装崩了怎么救](#27-装崩了怎么救)
- [三、界面完全图解](#三界面完全图解)
  - [3.1 入口有三个，随便哪个都能进](#31-入口有三个随便哪个都能进)
  - [3.1.1 插件详情页也有配置区](#311-插件详情页也有配置区)
  - [3.2 面板逐行说明](#32-面板逐行说明)
  - [3.3 面板底部的四个动作](#33-面板底部的四个动作)
  - [3.4 勾上之后发生什么](#34-勾上之后发生什么)
  - [3.5 「重复」徽章是什么](#35-重复徽章是什么)
  - [3.6 按钮显示位置（v0.3.0 新增）](#36-按钮显示位置v030-新增)
  - [3.7 其他插件浮层：隐藏「管理员权限」（v0.4.0 新增）](#37-其他插件浮层隐藏管理员权限v040-新增)
  - [3.8 会话头部也能管了（v0.5.0 新增）](#38-会话头部也能管了v050-新增)
- [四、六个手把手场景](#四六个手把手场景)
  - [场景 1：把用不上的按钮全收起来](#场景-1把用不上的按钮全收起来)
  - [场景 2：某个按钮突然不见了，怎么找回来](#场景-2某个按钮突然不见了怎么找回来)
  - [场景 3：换浏览器 / 换电脑，隐藏清单还在吗](#场景-3换浏览器--换电脑隐藏清单还在吗)
  - [场景 4：两个插件功能重复，留哪个](#场景-4两个插件功能重复留哪个)
  - [场景 5：只想临时藏一下，不想它记住](#场景-5只想临时藏一下不想它记住)
  - [场景 6：把会话标题右边那排图标也收掉（v0.5.0）](#场景-6把会话标题右边那排图标也收掉v050)
- [五、配置文件与 HTTP API](#五配置文件与-http-api)
  - [5.1 三个数据文件](#51-三个数据文件)
  - [5.2 `state.json` 逐字段](#52-statejson-逐字段)
  - [5.3 `scan.json` 逐字段](#53-scanjson-逐字段)
  - [5.4 `rules.json`](#54-rulesjson)
  - [5.5 数据目录怎么定](#55-数据目录怎么定)
  - [5.6 HTTP API 全表](#56-http-api-全表)
  - [5.7 浏览器 localStorage 键](#57-浏览器-localstorage-键)
  - [5.8 手工编辑 state.json 的正确姿势](#58-手工编辑-statejson-的正确姿势)
- [六、工作原理（想改代码的人看）](#六工作原理想改代码的人看)
  - [6.1 为什么必须这么做](#61-为什么必须这么做)
  - [6.2 DOM 锚点机制](#62-dom-锚点机制)
  - [6.3 控件身份指纹算法](#63-控件身份指纹算法)
  - [6.4 防自锁](#64-防自锁)
  - [6.5 自愈：MutationObserver](#65-自愈mutationobserver)
  - [6.6 状态单例为何重要](#66-状态单例为何重要)
  - [6.7 host / client 两个半身](#67-host--client-两个半身)
  - [6.8 为什么零构建](#68-为什么零构建)
  - [6.9 一次完整生命周期](#69-一次完整生命周期)
  - [6.10 位置门控：AnchorGate](#610-位置门控anchorgatev030)
  - [6.11 浮层隐藏：为什么只能按节点隐藏](#611-浮层隐藏为什么只能按节点隐藏v040)
- [七、排错手册](#七排错手册)
- [八、FAQ（20 问）](#八faq20-问)
- [九、已知限制与安全说明](#九已知限制与安全说明)
- [十、目录结构、测试与开发](#十目录结构测试与开发)
- [十一、版本更新简介](#十一版本更新简介)
- [十二、贡献与许可](#十二贡献与许可)
- [附录 A：与同类方案对比](#附录-a与同类方案对比)
- [附录 B：一分钟速查卡](#附录-b一分钟速查卡)

---

## 一、这是什么东西

### 1.1 用一句人话说

DSH 的输入框上方、下方、两侧，会挂着很多插件塞进来的小按钮：技能、PUA、Computer Use、语音输入、文件浏览……插件一多，输入框就被挤成一条缝。

**这个插件给你一个「⋯」按钮。点开它，是一个清单，列出输入框工具栏（以及会话头部）里现在有哪些控件；不想要的，勾上就立刻从界面上消失；想要的，取消勾选就回来。它会记住你的选择，下次打开还在。**

v0.3.0 起还多了一件事：**这个「⋯」本身出现在哪，也由你定**。工具栏那一行被挤掉/不渲染时，把它挪到侧栏底部、会话标题右侧，或者干脆变成一个右下角悬浮球——详见 [3.6](#36-按钮显示位置v030-新增)。

v0.4.0 起又多第二件事：**别人插件挂在页面上的常驻浮层也能收掉**，比如右下角那个一直赖着的「管理员权限」图标、CE 任务的进度条——详见 [3.7](#37-其他插件浮层隐藏管理员权限v040-新增)。

v0.5.0 起管得更宽：**会话标题右侧那排也能管**（★📅🛡🔗≡🗑 整组、后台任务指示、M.O. 工作流、标准模式标签）——详见 [3.8](#38-会话头部也能管了v050-新增)。

### 1.2 一个类比

把它想成**工具箱的抽屉**：

- 你的工具箱（DSH 输入框）里有 20 件工具，但常用的只有 3 件。
- 官方没给你抽屉，所有工具都摊在桌面上。
- 这个插件做了一件事：**给每件工具贴标签，然后告诉你「哪些可以收起来」**，收起来只是看不见，工具还在，随时能拿出来。

再换个说法：它像 Windows 的「显示/隐藏桌面图标」。图标藏了，程序还在，双击桌面空白处右键就能调回来——不是卸载。

### 1.3 六个真实场景

**场景 A：输入框被挤爆了**

你装了 8 个插件，输入框右侧排了一长串图标，每点一次都怕点错。打开面板，把「PUA」「Computer Use」「语音输入」勾上（隐藏），输入框瞬间清爽，只剩你每天用的「发送」和「文件」。

**场景 B：某个按钮在开会演示时很碍眼**

你要给同事演示 DSH，不想让他看到一堆实验性按钮。演示前勾上（隐藏），演示后取消勾选（恢复）——不用卸载重装，不用改配置。

**场景 C：你有两个功能重复的插件**

一个插件提供「技能」按钮，另一个也提供，两个并排出现，点哪个都行但看着乱。面板里会给它们都打上「重复」标记，你留一个、把另一个勾上（隐藏）。

**场景 D：孩子/同事借你电脑**

你的插件配置里有些私人用途的入口（比如某些自动化脚本）。临时勾上（隐藏），交还电脑，回来再取消勾选。

**场景 E：你想知道某个按钮到底是谁加的**

面板每一行右侧写着它来自哪个 slot（`left` / `right` / `activity` / `dock` 等）。你看到 `activity` 下有个不认识的控件，就知道它不是输入框右侧的常驻按钮，而是活动区的东西——这一类信息对排查「界面上这个鬼东西是谁」非常有用。

**场景 F：工具栏那一整行都不见了（v0.3.0）**

窄窗口、控件挤爆、或者还没进会话时，官方可能把 `conversation.composer.dock` 整行不渲染——这时候不是某个按钮被隐藏了，而是「放按钮的地方」没了，面板里怎么勾都救不回来。打开面板顶部的「按钮显示位置」，勾上「侧栏最底部」或「悬浮球」，`⋯` 立刻出现在一个**永远都在**的地方。等工具栏恢复了，把旧位置勾回去、新位置取消即可。

### 1.4 它**不**做什么

明确划清边界，避免误会：

| 你可能以为 | 实际上 |
|---|---|
| 它会卸载插件 | ❌ 不。只是给它套一个 `display:none`。被隐藏的插件**仍在后台运行**，仍在消耗资源、仍在响应快捷键。 |
| 它会关掉插件功能 | ❌ 不。要真正停用，去 DSH 侧栏「插件」页关开关。 |
| 它能隐藏任意界面元素 | ❌ 不。它只处理指定的几类 slot 下的**直接子元素**：全部 `conversation.input.*`，加上会话头部的 `actions` / `utilities`（v0.5.0）。侧栏、设置页、消息气泡都不在范围内。 |
| 它能隐藏整个会话头部 / 侧栏 | ❌ 不。v0.5.0 管的是头部**插槽里的控件**（哪个插件塞的按钮），不是那整条头部栏本身。 |
| 它能改按钮顺序 | ❌ 不。顺序由各插件的 `order` 决定，本插件不重排。 |
| 它能同步到别的电脑 | ❌ 不。状态存在**这台机器 ＋ 这个浏览器**里。换机器要重新勾。 |
| 它需要联网 | ❌ 不。全部本地。 |

### 1.5 名词表（看不懂先查这里）

| 词 | 意思 |
|---|---|
| **composer** | DSH 底部那个输入区（含输入框和它周围的按钮）。本项目名里的 composer 就是它。 |
| **slot** | DSH 客户端预留给插件挂 UI 的「插槽」。名字形如 `conversation.input.right`。插件把自己的按钮塞进指定插槽。 |
| **锚点（anchor）** | 一个 slot 在 DOM 里对应的容器元素，带 `data-slot="…"` 属性，且样式为 `display:contents`（本身不占位，子元素直接参与布局）。 |
| **控件（control）** | 本文指锚点的**直接子元素**——也就是各个插件挂上去的按钮本体。 |
| **会话头部（session header）** | 会话标题那一行。插槽有 `actions`（标题右侧）、`utilities`（工具区）、`corner`（`single` 型，官方自用）、`views.actions`（视图菜单内）。v0.5.0 纳入前两个。 |
| **半身** | DSH 插件分两半：**host 半身**跑在 Node 进程里（能读文件、能注册路由和工具）；**client 半身**跑在浏览器里（能操作 DOM、能渲染 UI）。本项目两半都有。 |
| **bundle** | DSH 里能被装配的插件包形态。包里通过 `dsh.bundle.patch` 声明「怎么挂进宿主」。 |
| **profile** | DSH 的配置档案（本机默认是 `desktop` 或 `web`）。插件装在 `<DSH配置目录>/profiles/<profile>/` 下。 |
| **inject 声明** | 插件 `export const inject = [...]`，声明「我需要哪些宿主服务」。声明漏了，注册时会崩。 |

---

## 二、零基础安装

### 2.1 装之前先确认三件事

**① Node.js 版本**

本项目 `engines` 要求：

```
node ^22.19.0 || >=24.0.0
```

在终端里查：

```bat
node -v
```

低于 22.19 就先升级。**为什么要求这么高**：DSH 客户端运行时与 `cordis` 依赖都基于这个区间，低版本可能在加载 ESM 与 `import.meta` 时直接报错。

**② DSH 能正常启动**

装插件的前提是宿主本身能跑。先确认你能打开 DSH 的 Web GUI（本机默认 `http://127.0.0.1:9603`），能在里面正常聊天。

**③ 知道你的 profile 目录在哪**

插件要装进某个 profile。常见位置：

```
C:\Users\<你>\.dsh\profiles\desktop\      ← 桌面版
C:\Users\<你>\.dsh\profiles\web\          ← Web 版
```

不确定就两个都看一眼，哪个里面有你正在用的 `package.json`（里面有 `bundles` 字段）就是它。

> ⚠️ **装之前先备份** `package.json` 与 `pnpm-lock.yaml`。改坏了能一键还原。
> 备份命令（PowerShell，在 profile 目录里执行）：
> ```powershell
> Copy-Item package.json package.json.bak-before-butler
> Copy-Item pnpm-lock.yaml pnpm-lock.yaml.bak-before-butler
> ```

### 2.2 方式一：从 zip / 源码装进 profile（通用）

**第 1 步：拿到包**

两个来源，任选：

- **从 Release 下载**：打开 <https://github.com/duma520/dsh-composer-butler/releases>，下载 `dsh-composer-butler-v0.1.0.zip`，解压。
- **从源码 clone**：
  ```bat
  git clone https://github.com/duma520/dsh-composer-butler.git
  ```

解压/clone 后，你会看到一个目录，里面有 `package.json`、`lib\index.js`、`lib\client.js`、`cordis.patch.yml`。

**第 2 步：放进 profile 的 node_modules**

假设 profile 是 `desktop`：

```bat
mkdir "C:\Users\%USERNAME%\.dsh\profiles\desktop\node_modules\@duma520"
xcopy /E /I /Y "解压出来的目录" "C:\Users\%USERNAME%\.dsh\profiles\desktop\node_modules\@duma520\dsh-composer-butler"
```

> 包名是 `@duma520/dsh-composer-butler`，所以目录必须是 `node_modules\@duma520\dsh-composer-butler`。**层级少一层都加载不到**。

**第 3 步：在 profile 的 `package.json` 里登记两处**

打开 `C:\Users\%USERNAME%\.dsh\profiles\desktop\package.json`，找到两个地方：

```jsonc
{
  "dependencies": {
    // ……原有内容……
    "@duma520/dsh-composer-butler": "0.1.0"     // ← 加上这一行
  },
  "bundles": [
    // ……原有内容……
    "@duma520/dsh-composer-butler"               // ← 再加这一行
  ]
}
```

两处都必须加：

- `dependencies` 让包管理知道它存在（避免 `pnpm install` 把它清掉）；
- `bundles` 是**真正让它被装配**的清单。只加 `dependencies` 不会生效。

**第 4 步：重启 DSH**

完全退出 DSH（不是关窗口，是退出进程），再启动。

**第 5 步：刷新页面**

DSH 起来后，浏览器里按 `Ctrl+F5` 强制刷新一次。原因是**注入/装配只更新服务端的模块表，不会推送给已经打开的页面**。

刷新后，输入框右侧应该出现「⋯」。

### 2.3 方式二：本机有注入器插件时，一条命令

如果你的 DSH 装了超级注入器（`dsh-super-injector`，提供 `dev_*` 工具），可以用它的运行时注入通道，**免重启**：

```
dev_inject_plugin  <源码目录绝对路径>
```

例如（把路径换成你自己的）：

```
dev_inject_plugin  D:\my-plugins\dsh-composer-butler
```

它会做三件事：建 junction → `loader.create` → 立即生效。

**然后仍需刷新浏览器页面**（同上，服务端模块表更新不推给已打开页面）。

验证注入结果：

```
dev_plugin_status
```

看到 `dsh-composer-butler` 的 fiber 是 `active` 就对了。

卸载：

```
dev_uninject_plugin  dsh-composer-butler
```

> ⚠️ 已知缺陷：某些版本的注入器卸载时**不删 junction**（报 `Path is a directory`）。手工清理时必须用 `rmdir` 删链接本身，**绝不能递归删除**，否则会连带删掉你的源码目录。

### 2.4 方式三：开发调试（改完即生效）

你就是要改代码，那就别走上面两条：

1. 把源码目录 junction 到 profile 的 `node_modules\@duma520\dsh-composer-butler`；
2. profile `package.json` 的 `bundles` 加上包名；
3. 改完 `lib\client.js` 或 `lib\index.js` 后：
   - 有注入器：`dev_reload_package dsh-composer-butler`
   - 没注入器：重启 DSH
4. 浏览器刷新页面看效果。

**改完一定要做的三件事**：

```bat
node --check lib\index.js
node --check lib\client.js
npx --yes dsh-plugin-standard@2 . --json
```

第三条是 DSH 插件规范校验，输出里 `failCount` 必须是 0。

### 2.5 三种验证方法

**验证 A：看界面**

输入框右侧出现「⋯」按钮 → client 半身起来了。
点开能列出控件 → host 半身（API）也通了。

**验证 B：问工具**

在会话里让 AI 调：

```
composer_butler_status
```

返回 JSON，里面有 `dataDir`（数据目录）、`scan`（最近一次扫描）、`state`（当前隐藏清单）。有这三样说明两半都正常。

**验证 C：看数据文件**

打开数据目录（默认就是包根目录），应该逐渐出现：

- `state.json` —— 你勾选后立即生成
- `scan.json` —— 页面加载 2 秒后生成

如果 `scan.json` 一直不出现，说明浏览器那半没跑起来（见第七部分）。

### 2.6 卸载（含数据清理）

**第 1 步：让它不再装配**

从 profile `package.json` 的 `bundles` 数组里删掉 `"@duma520/dsh-composer-butler"`（`dependencies` 里那行一起删更干净）。

**第 2 步：删包**

```bat
rmdir /S /Q "C:\Users\%USERNAME%\.dsh\profiles\desktop\node_modules\@duma520\dsh-composer-butler"
```

> 如果这个目录是 junction（链接），**不要**用 `rmdir /S`，改用 `rmdir` 只删链接本身。

**第 3 步：重启 DSH**

**第 4 步（可选）：清数据**

```bat
del 你原来的数据目录\state.json
del 你原来的数据目录\scan.json
del 你原来的数据目录\rules.json
```

浏览器里还有一份缓存，F12 → Application → Local Storage → 删掉键 `composer-butler.hidden.v1`。

### 2.7 装崩了怎么救

症状：DSH 起不来 / 起是起来了但一直报错。

**急救三步**：

1. **还原 profile 配置**
   ```powershell
   Copy-Item package.json.bak-before-butler package.json -Force
   Copy-Item pnpm-lock.yaml.bak-before-butler pnpm-lock.yaml -Force
   ```
2. **移除包目录**（见 2.6 第 2 步）
3. **重启 DSH**

如果还不行，说明问题不在本插件——去看 DSH 自己的日志。

---

## 三、界面完全图解

### 3.1 入口有三个，随便哪个都能进

v0.2.1 起面板有三个**固定**入口（v0.3.0 又能额外把 `⋯` 挂到另外 8 个位置，见 [3.6](#36-按钮显示位置v030-新增)），**共用同一份状态**（在哪一处勾选，另外几处立刻同步）：

| # | 位置 | 官方槽位 | 什么时候看得见 | 排序值 |
|---|---|---|---|---|
| ① | 输入框工具栏的 `⋯` 按钮 | `conversation.composer.dock` | 工具栏正常显示时（位置可改，见 3.6） | `order: 900`（靠右） |
| ② | 设置 → 输入框按钮管家 | `settings.section` | **永远**，不受窗口宽度影响 | `order: 36` |
| ③ | 左侧栏「更多」菜单里的一行 | `sidebar.panellist.actions` | 点开侧栏「更多」时 | `order: -100`（排菜单**最前**） |

**为什么要有三个**：工具栏那一行在窄窗口、控件多、或还没进会话（首页态）时会被官方挤掉或不渲染。
这时三个入口里至少有一个能用——尤其 ② 和 ③ 完全不依赖工具栏是否可见。

**③ 的 `order` 为什么是负数**：`sidebar.panellist.actions` 是 list 槽位，官方按
`(priority, order)` 升序渲染。官方自己的「浏览更多插件」「创建你的插件」没设 order（默认 0），
所以负数能让我们的行排到**所有官方条目之前**，不用往下滚就看得见（v0.2.0 用了 `order: 40`，
排在菜单最底部，屏幕矮时得滚动才看得到，这是本次修正的原因之一）。

「更多」菜单里的样子：

```
┌──────────────────────────────┐
│ 更多                          │  ← 菜单锚点（按钮本身）
├──────────────────────────────┤
│ ⋯  输入框按钮管家   工具栏显隐 │  ← 本插件的行（order: -100，排最前）
│ 浏览更多插件                   │
│ 创建你的插件                   │
│ …官方面板条目…                 │
└──────────────────────────────┘
```

- 槽位：`sidebar.panellist.actions`（不在 super-injector 的白名单里，但同文件有
  `conversation.composer.dock` / `settings.section` 两个白名单注册，校验是「命中任意一个即通过」，
  所以重启不会被判坏骨架跳过恢复）
- 点击行为：先 `onDismiss()` 收起菜单，再打开面板（面板用视口中央的虚拟锚点定位，
  因为菜单行此时已被卸载，不能拿它当 anchor）
- 排序值 `order: -100`

**工具栏 `⋯` 的外观**：
- 槽位：`conversation.composer.dock`
- 控件 id：`composer-butler`
- 排序值 `order: 900`（数值越大越靠右/越靠后）
- 提示文本（鼠标悬停）：`输入框按钮管家：自定义显示哪些控件`
- 无障碍名（读屏器）：`输入框按钮管家`

**再点一次「⋯」会关闭面板**——它是开关，不是「打开」。

### 3.1.1 插件详情页也有配置区

「插件」页点开本插件的详情，会多出一块配置区（`plugins.bundle.config`，keyed 槽位，
key 就是包名 `@duma520/dsh-composer-butler`）。这里的 `page` 视图渲染与设置页完全相同的面板，
`summary` 视图只给「工具栏控件 N 个，已隐藏 M 个」+ 一个「全部恢复」按钮。

> v0.2.0 这里引用了一个**没定义**的组件 `ButlerPluginConfig`，打开插件详情页会抛
> `ReferenceError`，被官方 `SlotErrorBoundary` 吞掉，表现为**配置区一片空白且不报错**。
> v0.2.1 已补齐定义——如果以后又看到配置区空白，先查这一处。

### 3.2 面板逐行说明

> 面板顶部还有一块「按钮显示位置」区（v0.3.0 新增），它管的是**本插件自己的 `⋯` 出现在哪**，
> 和本节讲的控件清单是两回事（一个勾上=出现，一个勾上=隐藏）——详见 [3.6](#36-按钮显示位置v030-新增)。

点开后面板长这样：

```
┌──────────────────────────────────────────────┐
│ 输入框按钮管家                      [×]      │  ← 标题行
├──────────────────────────────────────────────┤
│ ☑ ⚡ 技能                              left  │  ← 每行：勾选框 + 名称 + 槽位
│ ☐ PUA                                 left  │
│ ☑ Computer Use                        left  │
│ ☑ 选择一个技能                         left  │
│ ☐ 文件                               right  │
│ ☐ 发送                               right  │
│ ☐ 4 条排队消息                        dock  │
│ ☐ 标准模式                     会话头部·操作  │  ← v0.5.0 起
│ ☐ ★ 归档/备注/删除（整组）     会话头部·操作  │
│ ☐ 1 个后台任务                 会话头部·操作  │
│ ☐ M.O. · 工作流                会话头部·操作  │
├──────────────────────────────────────────────┤
│ [重新扫描]  [全部恢复]  [关闭]                │
│ 只隐藏界面，不卸载插件——被隐藏的插件仍在      │
│ 后台运行。要彻底停用请用侧栏「插件」页的开关。 │
└──────────────────────────────────────────────┘
```

**勾选框的含义**：勾上 = **隐藏**（从界面上拿掉）；取消勾选 = **显示**（放回界面上）。

> **方向容易记反，务必留意**：内部存的是一个「隐藏清单」（`hidden` 数组），
> 所以勾选 = 把这一项**加进隐藏清单**。这和「勾选=启用」的直觉相反。
> 代码里就一行：`box.checked = hidden.has(control.key)`——勾上的项一定在隐藏清单里。
>
> （README 在 v0.2.1 之前把这段写反了，说是「勾上=显示」。以本段为准；
> 如果你用的是旧版页面，看到的行为也一直是「勾上=隐藏」。）

**每行右侧的灰字**是槽位短名：

| 右侧显示 | 实际槽位 | 位置 |
|---|---|---|
| `left` | `conversation.input.left` | 输入框左侧 |
| `right` | `conversation.input.right` | 输入框右侧 |
| `activity` | `conversation.input.activity` | 活动/状态区 |
| `dock` | `conversation.input.dock` | 停靠条（如排队消息） |
| `overlay` | `conversation.input.overlay` | 浮层 |
| `会话头部·操作` | `conversation.session.header.actions` | 会话标题右侧那排（v0.5.0） |
| `会话头部·工具` | `conversation.session.header.utilities` | 会话头部工具区（v0.5.0） |

> v0.5.0 之前这里写的是「槽位名去掉 `conversation.input.` 前缀」。加了会话头部之后
> 那条规则不再成立（头部 slot 不带这个前缀，去掉后原样留一长串），所以改成显式映射
> `slotShortName()`；未收录的 slot 退回「去掉 `conversation.` 前缀」，总有可读值。

**空面板**显示：

> 未发现可管理的控件，请先打开一个会话，或点「重新扫描」。

原因见排错第 2 条。

### 3.3 面板底部的四个动作

| 按钮 | 作用 | 什么时候用 |
|---|---|---|
| **重新扫描** | 立刻重扫 DOM，刷新列表并上报 `scan.json` | 你刚装了新插件，或某个控件没出现在列表里 |
| **全部恢复** | 清空隐藏清单，所有控件全部显示 | 搞乱了想一键回到出厂状态 |
| **关闭** | 关面板，**不改状态** | 只是不想看了 |
| 点面板外部 / `Esc` | 同「关闭」 | 快速关闭 |

### 3.4 勾上之后发生什么

发生在 0.1 秒内，三步：

1. **写 localStorage**（键 `composer-butler.hidden.v1`）—— 本浏览器立即记住；
2. **上报服务端**（`POST /state`）—— 落盘成 `state.json`，换浏览器也能补回；
3. **改 DOM** —— 给对应控件加属性 `data-composer-butler-hidden`，再用一段注入的 CSS 把它 `display:none !important`。

**关键点**：它没有删 DOM、没有停插件、没有动 React 树。所以：

- 被隐藏的控件**还在运行**（快捷键、后台任务、定时器都照常）；
- 撤销是**零代价**的（去掉一个属性而已）；
- 不会触发插件重渲染导致的副作用。

### 3.5 「重复」徽章是什么

当同一个槽位里出现**两个及以上名称相同**的控件，面板会给它们加一个 `重复` 徽章，鼠标悬停提示：

> 同一工具栏里出现了多个同名控件（多半来自两个功能相近的插件）

**这不是错误**，是提示。你该做的是：留一个、把另一个勾上（隐藏），否则两个按钮占两份地方、可能触发两次相同动作。

> v0.5.0 起「重复」按 **槽位 + 名称** 两个维度统计。之前只比名称，扫描面跨到会话头部后，
> 「输入框有个 PUA、头部也有个 PUA」这种跨区同名会被误报成「同一工具栏里重复」——现在不会了。

### 3.6 按钮显示位置（v0.3.0 新增）

面板顶部多了一块「**按钮显示位置（可多选，勾上即出现）**」。

它解决的是另一个问题：**工具栏那一行本身有时候不显示**——窄窗口、控件太多、还在首页没进会话，官方都可能把 `conversation.composer.dock` 整行挤掉或不渲染。这时候你不是「按钮被隐藏了」，而是「按钮所在的整块地方没了」，面板里怎么勾都救不回来。

所以 v0.3.0 把 DSH 里**所有能安全挂按钮的位置**都列出来，你想让它出现在哪就勾哪，可以同时勾好几个。

#### 9 个可选位置

| # | 界面上的位置 | 槽位 id | 什么时候真的看得见 | 形态 |
|---|---|---|---|---|
| 1 | 输入框底部工具行（和 tok/s、缓存命中同排） | `conversation.composer.dock` | 已打开会话，且工具栏正常渲染 | 小按钮 `⋯` |
| 2 | 输入框左侧（⚡ 技能、Computer Use 旁边） | `conversation.input.left` | 已打开会话 | 小按钮 `⋯` |
| 3 | 输入框右侧（发送键左边） | `conversation.input.right` | 已打开会话；活动区展开时整块被官方隐藏 | 小按钮 `⋯` |
| 4 | 输入卡片左上角的浮层 | `conversation.input.overlay` | 已打开会话 | 小按钮 `⋯` |
| 5 | 输入框上方（排队消息 / 附件条那条） | `conversation.input.dock` | **有排队消息或附件时才出现** | 小按钮 `⋯` |
| 6 | 会话标题右侧 | `conversation.session.header.actions` | 有会话就显示，**不需要输入框** | 小按钮 `⋯` |
| 7 | 会话头部工具区 | `conversation.session.header.utilities` | 有会话就显示 | 小按钮 `⋯` |
| 8 | 左侧栏最底部 | `sidebar.footer.action` | **常驻，不依赖会话** | 小按钮 `⋯` |
| 9 | 屏幕右下角 | `shell.overlay` | **任何时刻都在**（浮在所有页面之上） | 圆形悬浮球 |

**出厂默认只勾第 1 个**（`conversation.composer.dock`），和 v0.2.x 的行为完全一致——升级后不会突然多出好几个 `⋯`。

#### 怎么用

1. 点开面板（任何入口都行）；
2. 在「按钮显示位置」区勾上你想让它出现的格子，**可以一次勾多个**；
3. 立刻生效，不需要「保存」——勾的同时就写进 localStorage 与 `state.json`。

```
┌────────────────────────────────────────────┐
│ 输入框按钮管家                    [×]      │
├────────────────────────────────────────────┤
│ 按钮显示位置（可多选，勾上即出现）          │  ← v0.3.0 新增
│ ☑ 输入框底部工具行           需打开会话     │
│ ☐ 输入框左侧                 需会话         │
│ ☐ 输入框右侧                 需会话         │
│ ☐ 输入卡片左上浮层           需打开会话     │
│ ☐ 输入框上方排队区           有排队才出现   │
│ ☐ 会话标题右侧               有会话即显示   │
│ ☐ 会话头部工具区             有会话即显示   │
│ ☐ 侧栏最底部                 常驻           │
│ ☐ 悬浮球（右下角）           浮在所有页面   │
├────────────────────────────────────────────┤
│ ☑ ⚡ 技能                             left  │  ← 下面是原有的控件清单
│ ☐ PUA                                left  │
│ …                                          │
├────────────────────────────────────────────┤
│ [重新扫描]  [全部恢复]  [关闭]              │
└────────────────────────────────────────────┘
```

**和下面的控件清单是两回事，别混**：

| | 位置选择区 | 控件清单区 |
|---|---|---|
| 勾上意味着 | **出现**一个「⋯」按钮 | **隐藏**一个官方控件 |
| 作用对象 | 本插件自己的按钮 | 别人插件的按钮 |
| 存哪里 | `anchors` 数组 | `hidden` 数组 |

两个区方向相反（一个勾上=出现，一个勾上=隐藏），是历史原因：`hidden` 语义从 v0.1.0 就定型了，改方向会让老用户的配置反过来。位置区是新功能，按直觉设计成「勾上=出现」，界面上写清楚了。

#### 为什么不是每个位置都能挂

DSH 官方一共声明了 **80 个插槽**，但只有 **list 型**（可注册多个）能安全加东西。**single 型**已经被官方占用（比如 `conversation.input.permission` 就是「完全权限」那个下拉、`conversation.input.model` 是模型选择器），再往上注册会直接抛错：

```
slot "conversation.input.permission" is single
```

所以候选位置只从 list 型里筛，再排除掉语义不对的（`conversation.chat.turnTail` 是每条消息尾部、`deliverables.file.actions` 是交付文件操作、`contextMenu.content` 是右键菜单……挂个「⋯」进去只会莫名其妙）。

#### 勾了但没看见？先看「什么时候真的看得见」那列

位置选择区每一行右侧的灰字就是这个提示。最常见的三种：

- **勾了第 5 项（排队区）却什么都没有** → 你没在排队、也没附件，官方根本没渲染那块容器；
- **勾了第 3 项（输入框右侧）却时有时无** → 活动/状态区展开时，官方把整块 `.standardControls` 隐藏了；
- **勾了第 9 项（悬浮球）却在截图/录屏里看不到** → `shell.overlay` 是全局浮层，正常情况下一定在；若被别的全屏遮罩盖住，调高 z-index 或换个位置。

**这不是 bug，是位置本身的条件**。真想要「永远都在」，选第 8 项（侧栏底部）或第 9 项（悬浮球）。

#### 两个固定入口不会被关掉

设置页（`settings.section`）和侧栏「更多」菜单（`sidebar.panellist.actions`）这两个入口**不参与选择、固定保留**。原因很直接：如果连入口本身都能被关掉，你就再也打不开面板了（自锁）。位置选择区只控制「输入框附近那几个 `⋯`」，关不出事。

---

### 3.7 其他插件浮层：隐藏「管理员权限」（v0.4.0 新增）

#### 它解决什么问题

DSH 界面右下角有一个常驻的**「管理员权限」图标**——那是 `dsh-get-admin` 插件在提权后挂上去的，只要提权助手还活着就一直显示，**该插件自己没有提供任何隐藏开关**。

同类问题还有 `dsh-ce-tools` 的**任务进度条**：任务跑起来就浮出来，跑完才收回去。

这两个东西都**不在任何插槽（slot）里**——它们是插件直接 `document.body.appendChild()` 挂到页面上的。所以 3.6 那套「按插槽锚点隐藏子元素」的办法对它们**完全无效**，必须走另一条路：按节点隐藏。

v0.4.0 在面板里加了第三个分区「**其他插件浮层**」。

```
┌──────────────────────────────────────────────┐
│ 其他插件浮层（勾上即隐藏，误关后果见右）        │
├──────────────────────────────────────────────┤
│ ☐ 管理员权限（右下角常驻）                     │
│        dsh-get-admin · 隐藏后「＋」菜单里仍有…  │
│ ☐ CE 任务进度条                                │
│        dsh-ce-tools · 只在跑任务时出现，隐藏…  │
└──────────────────────────────────────────────┘
```

#### 逐项说明

| 项 | 来源插件 | 挂载 selector | 勾上之后 | 代价（右侧灰字写的就是这个） |
|---|---|---|---|---|
| 管理员权限（右下角常驻） | `dsh-get-admin` | `#get-admin-layer` | 右下角那个图标消失 | **释放权限的图形入口没了**。「＋」菜单里仍有「取消管理员权限」指令（`dsh-get-admin/lib/client.js:420-434`），功能不丢，只是多一层 |
| CE 任务进度条 | `dsh-ce-tools` | `#dsh-ce-progress-layer` | 跑 CE 任务时不再有进度条 | **任务静默执行**，你看不到进度也不知道什么时候结束 |

两项**默认都不勾**——它们不是「烦人的按钮」，隐藏了确实会损失信息。

#### 为什么要单独一个分区，不并进控件清单

三个理由，都是「混在一起会出事」：

1. **机制不同**：控件清单是「给插槽锚点里的子元素打属性」，浮层是「按 CSS selector 找 body 上的节点」，一个是结构寻址、一个是全局寻址；
2. **方向相反会撞车**：控件清单是「勾上=隐藏」，浮层也是「勾上=隐藏」，语义一致但作用对象完全不同——混在一起用户会以为「勾了管理员权限，输入框那些按钮也受它管」；
3. **代价不对称**：隐藏一个输入框按钮零代价，隐藏管理员权限图标有信息损失。放在一起，用户会按「零代价」的心态去勾有代价的项。

#### 为什么 `session-manager` 那个没被列进来

本机还有一个插件也往 `document.body` 挂节点：`dsh-session-manager` 的 `#dsh-session-manager-overlay-root`。**它被刻意排除**，原因写在这里，免得以后有人「顺手补上」：

那个节点是会话管理器**全部弹窗的透明承载根**——`position:fixed; width:100%; height:100%; pointerEvents:none`。它自己不可见（透明、不吃点击），所有弹窗都挂在它里面。

把它隐藏掉，等于**一次性关掉会话管理器的全部界面**：点开管理器毫无反应、看不见任何东西、也看不出原因。这不是「可关闭的浮层」，这是「承载容器」。收录它不叫增加功能，叫埋雷。

#### 收录标准（以后想加新项时按这三条判）

1. 必须是**常驻可见**的浮层（用户会抱怨「关不掉」的那种）；
2. 必须能被 `display:none!important` 压住（对方不能写内联 `!important` 的 display，否则压不住）；
3. 隐藏它**不能连带毁掉对方的核心功能**（只是少一个入口/指示，不是整块失灵）。

三条都满足才收录，且**必须在 `hint` 里写明代价**。技术细节见 [6.11](#611-浮层隐藏为什么只能按节点隐藏v040)。

### 3.8 会话头部也能管了（v0.5.0 新增）

v0.5.0 把**可隐藏控件的扫描范围**从「只认输入框」扩展到「输入框 + 会话头部」。

#### 为什么之前管不到

v0.1.0 的原始诉求是「输入框那一行被挤成一条缝」，所以扫描面刻意收得很窄，只有一行：

```js
document.querySelectorAll(`[data-slot^="conversation.input."]`)
```

会话头部那几个控件（★📅🛡🔗≡🗑、后台任务、M.O. 工作流）在
`conversation.session.header.actions` 里，**前缀对不上，扫不到**，面板里自然不出现——
不是坏了，是范围没覆盖。

#### 现在覆盖哪两个槽位

| 槽位 | 界面位置 | 类型（源码核实） |
|---|---|---|
| `conversation.session.header.actions` | 会话标题右侧那排 | `kind: "list"`，`scope: "session"` |
| `conversation.session.header.utilities` | 会话头部工具区 | `kind: "list"`，`scope: "session"` |

官方在 `dsh-client-ui-conversation/lib/client.js:22924-22931` 把这两个声明为 `list`，
语义就是「给插件往里塞东西的列表」，每个直接子元素就是一个独立控件——正是本插件需要的隐藏单位。

#### 刻意**没有**纳入的四个

| 槽位 | 为什么不纳入 |
|---|---|
| `conversation.session.header.corner` | `kind: "single"`，被官方占用，插件往里注册会抛错 |
| `conversation.session.header.views.actions` | 藏在「⋯ 视图」菜单**内部**，隐藏后菜单项缺失比多一项更难察觉 |
| `conversation.composer.dock` | tok/s、缓存命中那排。2026-11-21 明确决定「这次先不动，只做会话头部」 |
| `conversation.session.header.lineage` | `single` 型，且是会话血缘面包屑，官方自用 |

#### 本机实际能勾到哪些

按 2026-11-21 15:29 的 `scan.json`，`conversation.session.header.actions` 下有 4 个直接子元素：

| # | 长什么样 | 归属 | 勾上之后会发生什么 |
|---|---|---|---|
| 0 | 「标准模式」 | 官方 entry-customization | 只是那行标签消失，无副作用 |
| 1 | ★ 📅 🛡 🔗 ≡ 🗑 一整组 | 某插件 | **整组一起消失**，含「归档 / 标签·备注 / 移动至工作区 / 删除会话」四个操作入口 |
| 2 | 「1 个后台任务」 | 插件 | 只剩这个指示消失，任务照跑 |
| 3 | 「M.O. · 工作流」 | `@modusensus/dsh-mneme` | 入口消失，记忆功能本身继续工作 |

> **第 1 项要特别提醒**：那六个图标是**一个** DOM 节点（`div.sm-header`），
> 没法拆开隐藏。隐藏它 = 同时收掉归档、移动至工作区、删除会话这几个操作。
> 它们没有别的替代入口，只能靠「全部恢复」找回来。这是节点结构的客观限制，不是偷懒。

#### 不会自锁

放心勾，隐藏头部任何东西都不会让你失去面板：

1. 面板还有两个入口在会话头部之外——侧栏「更多」菜单、设置 → 输入框按钮管家；
2. 扫描时会跳过带 `data-composer-butler-self` 的节点，本插件自己的 `⋯` 永远不进清单；
3. 实在乱套了，「全部恢复」清空整个隐藏清单。

#### 身份怎么保证不漂

头部有两个控件的文本天然会变（菜单项增删、后台任务数变化），所以 v0.5.0 给会话头部
单独走了一条「class 优先」的身份链，详见 [6.3](#63-控件身份指纹算法)。

---

## 四、六个手把手场景

### 场景 1：把用不上的按钮全收起来

1. 点输入框右侧 `⋯`。
2. 面板列出所有控件，逐个看右侧槽位名。
3. 对不想要的，**勾上**——它立刻从输入框消失。
4. 关面板。
5. 刷新浏览器，确认还是隐藏的。

**结果**：`state.json` 里多了一条 `hidden` 记录，下次打开自动应用。

### 场景 2：某个按钮突然不见了，怎么找回来

1. 点 `⋯`（如果连 `⋯` 都不见了，说明整个插件没加载，看第七部分）。
2. 面板里找到那一行——它现在是**已勾选**状态（勾上 = 隐藏）。
3. 取消勾选，立刻回来。
4. 如果不确定是哪一个，点「全部恢复」，全部出现后再逐个收。

### 场景 3：换浏览器 / 换电脑，隐藏清单还在吗

- **同机换浏览器**：会。打开新浏览器首次加载时，client 发现本地 `localStorage` 为空，会向服务端 `GET /state` 拉一次清单，自动套用。
- **换电脑**：不会。`state.json` 在旧机器上。想带走就把这个文件复制到新机器的数据目录（路径见 5.5）。

### 场景 4：两个插件功能重复，留哪个

1. 面板里找带 `重复` 徽章的行。
2. 两行的名称相同、槽位相同，区别可能在图标（`aria-label` / `title` 不同则不会判重）。
3. 决定留哪个（通常留你更常点的），把另一个勾上（隐藏）。
4. 如果两个都想留，那就都留——徽章只是提醒，不阻止你。

### 场景 5：只想临时藏一下，不想它记住

当前版本**没有「临时隐藏」模式**——所有勾选都会立即持久化。

变通做法：临时勾上（隐藏）→ 用完点「全部恢复」。多两步，但效果一样。

> 如果你确实需要「临时模式」，可以在 Issue 里提，这是合理的功能请求。

### 场景 6：把会话标题右边那排图标也收掉（v0.5.0）

会话标题右侧经常堆一串东西：★ 收藏、📅 日历、🛡 安全、🔗 链接、≡ 菜单、🗑 删除，再往右还有「1 个后台任务」「M.O. · 工作流」。

1. 点任意一个 `⋯` 打开面板，向下滚到 **`会话头部·操作`** 那几行。
2. 逐项判断：
   - **只想清掉「后台任务」和「M.O. 工作流」两个指示** → 勾这两个，其余不动。这是最安全的用法。
   - **连「标准模式」标签也不想要** → 再勾它。只影响显示。
   - **连同 ★/🗑 那一整组也不要** → 勾 `★ 归档/备注/删除（整组）` 那一行。⚠️ 这一行是**整组一个节点**，勾上等于同时失去「归档 / 标签·备注 / 移动至工作区 / 删除会话」四个操作入口，没有别的替代路径。
3. 关面板。头部立刻少几样东西。

想找回来：面板里取消勾选，或点「全部恢复」（后者会把输入框那边的隐藏也一起清掉，介意就逐项取消）。

**注意**：那六个图标是**一个** DOM 节点，不能只隐藏其中某一个。这是对方插件的结构决定的，本插件只能整组处理。

---

## 五、配置文件与 HTTP API

### 5.1 三个数据文件

全部在**数据目录**（默认 = 包根目录，可用 `dataDir` 配置改）：

| 文件 | 谁写 | 内容 | 能删吗 |
|---|---|---|---|
| `state.json` | client → `POST /state` | 你的隐藏清单（`hidden`）+ 按钮位置清单（`anchors`）+ 浮层隐藏清单（`overlays`） | 能删（等于全部恢复显示、位置回默认、浮层全部回来） |
| `scan.json` | client → `POST /scan` | 界面侦察快照（诊断用） | 能删（会自动重建） |
| `rules.json` | 外部 POST `/rules` | 预留的特征表 | 能删（当前 client 不读它） |

> ⚠️ **这三个文件都不会上传到 GitHub**。它们在 `.gitignore` 里，属于「使用者本机状态」。

### 5.2 `state.json` 逐字段

```json
{
  "hidden": [
    "conversation.input.left::text::⚡ 技能",
    "conversation.input.right::svg::M1121h-1l1-7H7.5c-.580-."
  ],
  "anchors": [
    "conversation.composer.dock"
  ],
  "overlays": [
    "get-admin-layer"
  ],
  "updatedAt": "2026-11-10T10:36:56.798Z"
}
```

| 字段 | 类型 | 说明 | 写错会怎样 |
|---|---|---|---|
| `hidden` | 字符串数组 | 要隐藏的控件身份 key | 不是数组 → client 解析失败，按空清单处理（等于全部显示） |
| `anchors` | 字符串数组 | 本插件 `⋯` 按钮出现在哪些位置（v0.3.0 新增） | 不是数组 → 按默认值 `["conversation.composer.dock"]`；含未知 id → 逐项过滤掉，不认识的忽略 |
| `overlays` | 字符串数组 | 要隐藏的其他插件浮层 id（v0.4.0 新增），只认 `get-admin-layer` / `dsh-ce-progress-layer` | 不是数组 → 按空清单处理（浮层全部显示）；含未知 id → 逐项过滤掉 |
| `updatedAt` | ISO 8601 字符串 | 最后更新时间 | 只用于展示/排查，写错不崩 |

**三个数组各管一件事，互不影响**：

- `hidden` 管**别人插槽里的控件**（隐藏掉）；
- `anchors` 管**我们自己的按钮**（出现在哪）；
- `overlays` 管**别人挂在 body 上的浮层**（隐藏掉）——和 `hidden` 的区别是作用域：`hidden` 只在插槽里找，`overlays` 在整个页面找。

所以「全部恢复」只清 `hidden`，**不会**把你的位置选择或浮层隐藏清掉；想让按钮回到只有一个位置，去面板的「按钮显示位置」区自己取消勾选；想让浮层回来，去「其他插件浮层」区取消勾选。

> ⚠️ `state.json` 由三个写入方（`hidden` / `anchors` / `overlays` 的变更）共用，早期版本并发写会写坏文件（末尾出现重复的 `"updatedAt"` 段，整个 JSON 解析失败）。
> v0.3.0 起 host 端改为**同一路径串行 + 临时文件 rename 原子替换**，12 个并发 POST 压测后文件仍是完整合法 JSON。若你在旧版里见过 `state` 读出来是 `null`，就是这个原因。

**key 的构成**：

```
<槽位名>::<指纹类型>::<指纹值>
```

例：`conversation.input.left::text::⚡ 技能`

| 指纹类型 | 什么时候用 | 例子 |
|---|---|---|
| `aria` | 控件有 `aria-label` | `…::aria::输入框按钮管家` |
| `title` | 有 `title` 属性 | `…::title::只控制当前会话` |
| `class` | **仅会话头部**（v0.5.0），class 第一个 token | `…::class::sm-header` |
| `text` | 有可见文本 | `…::text::⚡ 技能` |
| `svg` | 只有图标 | `…::svg::M79A9.59.5001144.5` |
| `index` | 以上都没有 | `…::index::0` |

**为什么用这种 key**：官方渲染层不提供稳定 id，只能用「可观测特征」拼一个。`aria` 最稳、`index` 最脆（顺序一变就失效）。`class` 是 v0.5.0 为会话头部加的（那里文本会漂），完整解释见 [6.3](#63-控件身份指纹算法)。

### 5.3 `scan.json` 逐字段

```json
{
  "capturedAt": "2026-11-10T10:38:59.816Z",
  "hidden": ["…当前的隐藏清单…"],
  "anchors": ["conversation.composer.dock"],
  "overlays": ["get-admin-layer"],
  "overlayHits": [
    {
      "id": "get-admin-layer",
      "selector": "#get-admin-layer",
      "present": true,
      "hidden": true
    },
    {
      "id": "dsh-ce-progress-layer",
      "selector": "#dsh-ce-progress-layer",
      "present": false,
      "hidden": false
    }
  ],
  "slots": [
    {
      "slot": "conversation.input.dock",
      "children": [
        {
          "key": "conversation.input.dock::text::4 条排队消息",
          "tag": "div",
          "className": "F07MqG_dock",
          "ariaLabel": "",
          "title": "",
          "text": "4 条排队消息",
          "hidden": false
        }
      ]
    },
    {
      "slot": "conversation.session.header.actions",
      "children": [
        {
          "key": "conversation.session.header.actions::class::sm-header",
          "tag": "div",
          "className": "sm-header",
          "ariaLabel": "",
          "title": "",
          "text": "归档标签/备注P3移动至工作区删除会",
          "hidden": false
        }
      ]
    }
  ]
}
```

| 字段 | 说明 |
|---|---|
| `capturedAt` | 采集时刻 |
| `hidden` | 采集时的隐藏清单（快照，不参与判断） |
| `anchors` | 采集时的按钮位置清单（快照） |
| `overlays` | 采集时的浮层隐藏清单（快照，v0.4.0 新增） |
| `overlayHits[]` | **浮层的真实命中情况**（v0.4.0 新增，见下） |
| `overlayHits[].id` | 浮层 id（与 `state.json` 的 `overlays` 对应） |
| `overlayHits[].selector` | 用于找节点的 CSS selector |
| `overlayHits[].present` | 这个节点此刻**在不在 DOM 里** |
| `overlayHits[].hidden` | 这个节点此刻**是否已被打了隐藏标记** |
| `slots[].slot` | 槽位名（v0.5.0 起除 `conversation.input.*` 外也含会话头部的 `actions` / `utilities`） |
| `slots[].children[]` | 该槽位下每个控件的信息 |
| `children[].key` | 身份 key（与 `state.json` 里对应）。会话头部形态为 `::class::`，输入框侧多为 `::text::` / `::title::` / `::svg::` |
| `children[].tag` | 标签名（`button` / `div` / `span`…） |
| `children[].className` | 类名（截 60 字节，可能是 CSS Module 哈希） |
| `children[].ariaLabel` / `title` / `text` | 三个候选名称来源（`text` 截 30 字） |
| `children[].text` | **注意**：这是 `textContent`，会话头部的 `sm-header` 会把下拉菜单文字一起带出来，别据此判断界面上显示了什么 |
| `children[].hidden` | 采集时是否处于隐藏状态 |

**为什么要 `overlayHits` 而不是只看 `overlays`**：`overlays` 只是「用户勾了什么」，`overlayHits` 才是「实际发生了什么」。典型场景——你勾了「管理员权限」，但 `dsh-get-admin` 还没挂载（比如还没提权过），此时：

- `overlays` = `["get-admin-layer"]`（勾着）
- `overlayHits[0].present` = `false`（节点根本不存在）

光看前者会以为「已经生效了，怎么图标还在」，看后者才知道**压根没有节点可隐藏**。所以排查浮层问题一律先看 `overlayHits`。

**采集时机**：页面加载后 2 秒一次 + 每次打开面板一次。

**这个文件是干什么的**：它就是你「界面上到底有什么」的体检报告。排查「这个按钮是谁加的」「为什么某控件没被列出来」时，先看它。

### 5.4 `rules.json`

预留接口，`POST /rules` 可写，当前 client **不读取**它。设计意图是将来支持「按规则批量隐藏」（例如「所有 `aria-label` 含『实验』的控件默认隐藏」）。

**现在不用管它**，留着就行。

### 5.5 数据目录怎么定

**默认**：包根目录（`lib` 的上一级），也就是 `state.json` 和 `package.json` 并排。

**自定义**：在 `cordis.patch.yml` 里给 `config` 加 `dataDir`：

```yaml
- insert:
    - id: composer-butler
      name: '@duma520/dsh-composer-butler'
      config:
        dataDir: 'D:\dsh-data\composer-butler'
```

`dataDir` 是**绝对路径**。相对路径会被 `path.resolve` 按进程工作目录解析——**不要用相对路径**，你会找不到文件在哪。

**为什么不放 `lib/`**：代码和数据混放，`git clone` 后容易把运行期状态一起提交（本项目 v0.1.0 开发期就踩过，已改到包根）。

### 5.6 HTTP API 全表

前缀：`/@duma520/dsh-composer-butler/api`

| 方法 | 路径 | 请求体 | 响应 | 说明 |
|---|---|---|---|---|
| `GET` | `/info` | — | `{dataDir, apiBase}` | 查数据目录与 API 前缀 |
| `GET` | `/state` | — | `{hidden:[…], anchors:[…], overlays:[…], updatedAt}`；文件不存在返三个空数组 + `updatedAt:null` | 读状态 |
| `POST` | `/state` | `{hidden:[…], anchors:[…], overlays:[…], updatedAt}` | `{ok:true}` | 写状态（落 `state.json`，原子写） |
| `GET` | `/scan` | — | `{capturedAt, hidden, slots}`；文件不存在 **404** + `scan.json 尚不存在` | 读扫描快照 |
| `POST` | `/scan` | 同上 | `{ok:true}` | 上报扫描快照 |
| `GET` | `/rules` | — | 原样返回 `rules.json` | 读规则表 |
| `POST` | `/rules` | 任意 JSON | `{ok:true}` | 写规则表 |
| 其他 | — | — | **404** + `未知路由` | 兜底 |

**手工调用示例**（PowerShell）：

```powershell
# 看数据目录
Invoke-RestMethod http://127.0.0.1:60159/@duma520/dsh-composer-butler/api/info

# 看当前状态（hidden / anchors / overlays 三个数组 + updatedAt）
Invoke-RestMethod http://127.0.0.1:60159/@duma520/dsh-composer-butler/api/state

# 一键全部恢复（等价于点面板上的「全部恢复」）
# 只清 hidden，anchors 与 overlays 保持你要的值；注意这是整体覆盖，三个数组都要给全
Invoke-RestMethod -Method Post `
  -Uri http://127.0.0.1:60159/@duma520/dsh-composer-butler/api/state `
  -ContentType 'application/json' `
  -Body '{"hidden":[],"anchors":["conversation.composer.dock"],"overlays":[],"updatedAt":"2026-11-21T00:00:00Z"}'
```

> ⚠️ **`POST /state` 是整体覆盖，不是局部合并**。只想清 `hidden` 却漏传 `overlays`，你之前隐藏的浮层会全部显示回来。

> 端口按你自己的 GUI 地址改（历史默认 9603，本会话是 **60159**，以浏览器地址栏为准）。

### 5.7 浏览器 localStorage 键

| 键 | 内容 | 清了会怎样 |
|---|---|---|
| `composer-butler.hidden.v1` | 隐藏清单 JSON | 下次加载会从服务端 `GET /state` 补回（若服务端有）；服务端也没有就全显示 |
| `composer-butler.anchors.v1` | 按钮位置清单 JSON（v0.3.0 新增） | 下次加载会从服务端 `GET /state` 补回；服务端也没有就回到默认 `["conversation.composer.dock"]` |
| `composer-butler.overlays.v1` | 浮层隐藏清单 JSON（v0.4.0 新增） | 下次加载会从服务端 `GET /state` 补回；服务端也没有就全部显示（注意：不是「全部隐藏」） |

**为什么同时存两边**：localStorage 保证「刷新立即生效、不用等网络」；服务端保证「换浏览器能补回」。这是规则「设置实时自动保存并持久化」的落地方式。

### 5.8 手工编辑 state.json 的正确姿势

可以手改，但要注意：

1. **先关浏览器页面**（否则你改完，页面一上报就覆盖回去）。
2. 保持 JSON 合法（用 VSCode 之类带校验的编辑器）。
3. `hidden` 里的字符串必须与 `scan.json` 里的 `key` **逐字符相同**——多一个空格就失效。
4. `anchors` 只接受 `ANCHOR_CATALOG` 里那 9 个 id（见 [3.6](#36-按钮显示位置v030-新增)），写别的一律被忽略；写成 `[]` 是合法的，表示「一个输入框附近的 `⋯` 都不要」（设置页与侧栏那两个人口仍在）。
5. `overlays` 只接受 `OVERLAY_CATALOG` 里那 2 个 id：`get-admin-layer`、`dsh-ce-progress-layer`（见 [3.7](#37-其他插件浮层隐藏管理员权限v040-新增)），写别的被忽略；`[]` 合法，表示浮层全部显示。
6. 改完刷新页面。

最稳的做法其实是**别手改**：点面板。手改只在你需要批量清理时才有价值（比如把整个 `hidden` 清空）。

---

## 六、工作原理（想改代码的人看）

### 6.1 为什么必须这么做

DSH 官方渲染层**没有提供「逐 entry 可见性」的属性或 API**——插件只能声明「我挂在哪个 slot」，不能声明「我默认隐藏」。插件市场也没有显隐管理能力。

所以唯一可行的路径是：**在 DOM 层动手**。

代价是：这条路依赖官方 DOM 结构的稳定性。官方哪天改了 Slots 的实现（比如给每个 child 多包一层 div），本插件就会失效。这是这套方案的根本性限制，写在这里让你心里有数。

### 6.2 DOM 锚点机制

官方 `SlotOutlet` 渲染出来是这样：

```html
<div data-slot="conversation.input.right" style="display:contents">
  <!-- 各插件挂上来的根节点，直接是这里的子元素 -->
  <button aria-label="文件">…</button>
  <button aria-label="发送">…</button>
  <button data-composer-butler-self="1" aria-label="输入框按钮管家">⋯</button>
</div>
```

三个关键事实：

1. **锚点带 `data-slot`**，所以能精确选到。
2. **锚点 `display:contents`**——它自己盒子不参与布局，子元素直接按父级布局规则排。所以「隐藏子元素」在视觉上就等于「这个按钮没出现过」。
3. **错误边界不额外包 DOM**——官方在插件崩了时用错误边界兜底，但没有加包裹 div。所以「锚点的直接子元素」就是「插件的根节点」。

**选中范围（v0.5.0 改过）**：

```js
// v0.4.0 及以前：只认前缀
document.querySelectorAll(`[data-slot^="conversation.input."]`)

// v0.5.0：交给 isScanSlot() 判定
Array.from(document.querySelectorAll('[data-slot]'))
  .filter((el) => isScanSlot(el.getAttribute('data-slot') ?? ''))

function isScanSlot(slot) {
  return slot.startsWith(SLOT_PREFIX) || EXTRA_SCAN_SLOTS.includes(slot)
}
```

两条路各有取舍，写在这里免得以后看不懂为什么这么写：

| 写法 | 优点 | 缺点 |
|---|---|---|
| 前缀选择器 | 一次查询到位，由浏览器引擎过滤，快 | 想加别的 slot 只能改前缀，前缀相同的又全被抓进来 |
| `[data-slot]` 全量 + `filter` | 范围可精确控制（一个函数说了算） | 要先取全部 slot 锚点再筛，节点多时多花一点 |

选后者的实际理由：`scanControls`（列清单、套用隐藏）和 `reportScan`（取证）**必须用同一个判定**。以前两处各写一份前缀判断，v0.5.0 一改范围就得改两遍——**改一处漏一处是必然**（v0.4.0 就踩过同类问题）。现在两处都调 `isScanSlot()`，只有一个地方定义「什么算可隐藏」。

于是隐藏一个控件 = 给这个直接子元素加一个属性 + 一段全局 CSS。

```css
[data-composer-butler-hidden]{ display:none !important; }
```

用 `!important` 是因为个别插件的根节点带内联 `display`，不加会被压不住。

### 6.3 控件身份指纹算法

难点不在「隐藏」，在**「怎么认出同一个控件」**。

官方没给 id。只能拿可观测特征拼：

```js
identityOf(el, slot, fallbackIndex)
```

优先级（前面的拿到就用）：

1. `aria-label`（最稳，语义化，通常不随状态变）
2. `title`（次稳）
3. **会话头部专用**：`class` 的第一个 token（v0.5.0 引入，见下）
4. 可见文本（会被状态文案污染，所以要归一，见下）
5. `svg` 的 `path d`（图标指纹，去空白后截 24 字符）
6. `index`（兜底，最脆——顺序一变就认错）

> 第 3 条只对 `conversation.session.header.actions` / `.utilities` 生效。
> `conversation.input.*` 走的仍是「文本 → svg → index」老链路。

拼出来的 key 形如：

```
conversation.input.left::text::⚡ 技能
conversation.session.header.actions::class::sm-header
```

**v0.5.0 为什么给会话头部单独加一条 `class` 规则**：

扩展扫描范围后发现头部有两个控件的文本身份**天然不稳定**：

| 控件 | 为什么文本会漂 |
|---|---|
| `div.sm-header`（★📅🛡🔗≡🗑 那组） | `textContent` 把**未展开的下拉菜单**文字也算了进来，实测是「归档标签/备注P3移动至工作区删除会话」——菜单项增删它就变 |
| `div`（「1 个后台任务」） | 数字随后台任务数变，`1 个` → `2 个` 后 key 就失效 |

如果继续用文本当身份，表现会很难查：**你勾了「隐藏」，一开始有效；过一会儿菜单一开关、任务数一变，那个控件又冒出来了**，而且面板里会多出一条新条目。

解法是头部改用 `class` 的第一个 token 当身份（`sm-header`、`mneme-pipe-root` 这类，会话内稳定）。代价只有一个：官方换版本时可能改 hash 类名，那时身份失效、需重新勾一次——已写入第九章已知限制。

纯图标、连 class 都没有的节点，文本会先过 `normalizeVolatile()` 把数字压成 `N`（「1 个后台任务」→「N 个后台任务」），再退到 svg 指纹。

**面板上显示的名字**也做了区分：头部控件用 `innerText`（只取当前可见文字）而不是 `textContent`，所以 `sm-header` 在清单里显示的是它真实可见的样子，不会拖出一串菜单项。`innerText` 会强制重排，因此只在需要名字时计算——`applyHidden()` 由 MutationObserver 每 60ms 触发，它传 `scanControls(false)` 直接跳过取名这一步。

**为什么需要 `stableName()` 归一**：

PUA 那个按钮的 `aria-label` 是动态的：

- 会话开着时：`PUA（当前会话已开启）`
- 会话关了时：`PUA（当前会话已关闭）`

如果把整串当 key，你切一个会话，key 就变了，隐藏立刻失效。

解法是取分隔符**之前**的前缀：

```js
text.split(/[，,、（(：:—–]/)[0].trim().slice(0, 24)
```

于是两种状态都归一成 `PUA`。

**分隔符集合为什么刻意不含 ASCII 连字符 `-`**：

这是个踩过的坑。如果 `-` 也算分隔符，`hold-to-dictate`（按住说话）会被截成 `hold`，而这个 `hold` 前缀可能与另一个控件（比如某个叫 `hold to edit` 的）撞车，造成**误隐藏**——你隐藏 A，B 也没了。

所以分隔符最终定为：`[，,、（(：:—–]`（中文逗号/英文逗号、顿号、中文括号/英文左括号、中文冒号/英文冒号、破折号、连接号），**7 类，不含 `-`**。

> 这一条有 7 条真实文案的单测守着，改之前先看测试。

### 6.4 防自锁

最尴尬的 bug 会是：**你把这个插件自己的按钮隐藏了，然后面板再也打不开**——只能手改 state.json 才能救。

所以：

1. 「⋯」按钮带标记 `data-composer-butler-self="1"`；
2. `scanControls()` 里对每个候选做 `child.closest('[data-composer-butler-self]') !== null` 判断，命中就跳过。

于是它**永远不会出现在自己的清单里**，也就永远隐藏不了自己。

> 如果你在面板里看到「输入框按钮管家」这一行，说明这道防线被绕过了（极少见），去 Issue 报。

### 6.5 自愈：MutationObserver

DOM 不是静止的。切会话、插件热装配、组件重渲染，都可能把锚点重建，**重建之后你加的属性就没了**。

对策：

```js
new MutationObserver(callback).observe(document.body, {
  childList: true,
  subtree: true
})
```

- **60ms 节流**：DOM 变化很密集，不节流会把主线程拖死。节流的意思是「60ms 内的多次变化合并成一次处理」。
- **只监听 `childList` + `subtree`**：节点增删才处理，不管属性变化（避免自己改属性又触发自己，形成循环）。
- **一次回调里同时补两种标记**（v0.4.0 起）：
  ```js
  if (hidden.size > 0) applyHidden(Array.from(hidden))
  if (getOverlays().size > 0) applyOverlays(Array.from(getOverlays()))  // v0.4.0
  ```
  别人插件直接挂在 `body` 上的浮层是懒挂载的，重建后也得重新补属性。
- **高频路径不取名**（v0.5.0 起）：`applyHidden()` 调 `scanControls(false)`，跳过 `labelOf`。
  会话头部的 label 要用 `innerText`（强制重排），每 60ms 付一次会拖慢主线程。
- 卸载时 `disconnect()`，不留观察者。

这就是「切会话回来，隐藏还在」的原因。

### 6.6 状态单例为何重要

代码里有一份**全局唯一**的 `hiddenSet`：

```js
const hiddenSet = new Set()
function getHidden() { return hiddenSet }
```

**为什么不能各持一份**：

v0.1.0 开发期踩过——`apply()` 的闭包持有 `Set A`，面板组件持有 `Set B`。你在面板里勾选改了 `B`，`apply` 用的还是 `A`，于是「面板显示已隐藏、界面没有任何变化」。更要命的是 `MutationObserver` 每次回调都持旧引用，改 `B` 永远不生效。

改成单例后，所有路径读写同一份数据，问题消失。

> 这是个典型的「看起来能跑、实则状态不同步」的 bug，改这块代码时别退回多实例写法。

### 6.7 host / client 两个半身

| | host 半身 | client 半身 |
|---|---|---|
| 文件 | `lib/index.js` | `lib/client.js` |
| 运行在 | Node 进程（服务端） | 浏览器 |
| 能做什么 | 注册 HTTP 路由、读写文件、注册工具 | 操作 DOM、渲染 UI、读写 localStorage |
| 导出 `name` | `'@duma520/dsh-composer-butler'` | — |
| 声明 `inject` | `['webServer', 'tools']` | `['slots']` |
| 注册的 effect | `'composer-butler: api'`、`'composer-butler: status tool'` | 一个 slot 注册 |

**`inject` 声明漏了会怎样**：

v0.1.0 开发期踩过——`inject` 只写了 `['webServer']`，没写 `'tools'`，于是注册工具时宿主没注入 `tools` 服务，直接崩，整个插件 entry 变成 `[no-fiber]`（等于没加载）。

**能注册工具却不声明 `tools`，是宿主设计的严格性，不是 bug**。改代码时两个都要声明。

### 6.8 为什么零构建

`lib/client.js` 是**手写的** bundle：

```js
window.__ModuleLoader__.load({ id: '@duma520/dsh-composer-butler/client', factory: (require) => { … } })
```

它只 `require('react')`，而 `react` 由 shell 提供（`dsh.client.inject` 里声明了 `@deepseek-ai/dsh-client-runtime` 与 `@deepseek-ai/dsh-client-ui-slots`）。

**好处**：

- 没有 `npm install` 依赖树、没有 webpack/vite/tsc，`git clone` 就能跑；
- 改一行刷新页面就见效，调试路径最短；
- 包体积极小（client 21KB）。

**代价**：

- 不能用 JSX，只能 `h()` 函数式写法；
- 不能用 TS；
- 依赖手工维护，改错一个字符就可能整页白；

**所以 `node --check` 是必须的**（见 2.4）。

### 6.9 一次完整生命周期

```
┌─ DSH 启动 ─────────────────────────────────────────┐
│ 1. bundles 里发现 @duma520/dsh-composer-butler    │
│ 2. 读 cordis.patch.yml → insert entry              │
│ 3. 加载 lib/index.js（host 半身）                   │
│    ├─ 建 /@duma520/dsh-composer-butler/api 路由    │
│    └─ 注册工具 composer_butler_status               │
└────────────────────────────────────────────────────┘
                     ↓
┌─ 浏览器打开 GUI ───────────────────────────────────┐
│ 4. 加载 lib/client.js（client 半身）                │
│ 5. apply(ctx)：                                     │
│    ├─ ensureStyle()        注入 CSS                 │
│    ├─ applyHidden()        套用本地隐藏清单           │
│    ├─ applyOverlays()      套用本地浮层清单（v0.4.0） │
│    ├─ 本地无隐藏清单 → GET /state 补一次             │
│    ├─ 本地无位置清单 → GET /state 补一次（v0.3.0）   │
│    ├─ 本地无浮层清单 → GET /state 补一次（v0.4.0）   │
│    ├─ MutationObserver    开始盯着 DOM               │
│    └─ slots.inject 12 处：                          │
│         · composer.dock / settings.section /        │
│           sidebar.panellist.actions / 插件配置区     │
│         · 另外 8 个候选位置（v0.3.0，默认不显示）     │
│         → 每个位置都由 AnchorGate 决定是否渲染       │
│ 6. 2 秒后 → 首次 reportScan() → POST /scan          │
└────────────────────────────────────────────────────┘
                     ↓
┌─ 你点「⋯」 ────────────────────────────────────────┐
│ 7. 扫 DOM → 渲染「位置选择区 + 浮层区 + 控件清单」    │
│ 8. 每次打开都再 reportScan() 一次                    │
│ 9. 勾控件 → commitHidden()：                        │
│    writeLocal → POST /state → applyHidden → 重渲染   │
│ 10. 勾位置 → commitAnchors()：                      │
│    writeLocal → POST /state → bumpAnchors → 重渲染   │
│ 11. 勾浮层 → commitOverlays()（v0.4.0）：            │
│    writeLocal → POST /state → applyOverlays → 重渲染 │
└────────────────────────────────────────────────────┘
                     ↓
┌─ 你切会话 / 重渲染 ────────────────────────────────┐
│ 12. MutationObserver 触发（60ms 节流）→             │
│     hidden 非空 → applyHidden                       │
│     overlays 非空 → applyOverlays（v0.4.0）         │
└────────────────────────────────────────────────────┘
```

### 6.10 位置门控：AnchorGate（v0.3.0）

一个按钮要「出现在用户选的位置」，必须解决两件事：**注册到哪** 和 **何时渲染**。

**注册不能动态增删**。slots 的 `register` 是一次性的：`ctx.slots.inject(name, callback)` 之后，这个位置就固定有一个 entry。所以做法是**全部位置都注册**，但每个位置的组件外面套一层门闸：

```js
function makeAnchorGate(anchorId, kind) {
  return function AnchorGate(props) {
    const anchors = useAnchors()          // 订阅位置清单变化
    if (!anchors.has(anchorId)) return null   // 没勾 → 渲染出 null，DOM 里什么都没有
    return kind === 'float' ? h(FloatingButlerButton) : h(ButlerButton, props)
  }
}
```

`return null` 是 React 的合法返回值，官方 slot 容器里不会留下空壳节点，视觉上等于「这个位置没有我们」。

**「重渲染」靠订阅**。`anchorSet` 是模块级单例，`bumpAnchors()` 通知所有 `useAnchors()` 的订阅者。为什么用**递增计数**而不是布尔或数组引用：

```js
setTick(n => n + 1)   // 而不是 setAnchors(new Set(anchorSet))
```

因为 `anchorSet` 是**原地修改**的同一个 Set 引用，`setState` 拿到相同引用会直接 bail，组件不重渲染——用户勾了位置却看不到按钮动。（这是 v0.3.0 开发期特意绕开的坑。）

**九个位置用同一个 `order: 900`**。它们分属不同槽位，排序只在自己槽位内比较，所以同一个数值够用；`900` 保证排在各个容器里靠后的位置（同槽位里若有官方控件，我们靠右）。

**为什么悬浮球单独一种形态**：`shell.overlay` 是一个覆盖全屏的浮层容器，往里塞一个普通按钮会被当作 flex 子项排在某处，只有 `position: fixed` 才能真正「浮」在右下角。所以 `.cb-float` 用 fixed 定位 + `z-index: 9998`（低于面板的 99999，面板打开时压在悬浮球之上）。

### 6.11 浮层隐藏：为什么只能按节点隐藏（v0.4.0）

3.6 的位置门控、6.2 的控件隐藏、6.11 的浮层隐藏，这三件事经常被混为一谈。它们的差别是**寻址范围**：

| | 作用对象 | 怎么找到它 | 能控制的范围 |
|---|---|---|---|
| 位置门控（6.10） | 我们自己的按钮 | 插槽内注册，`return null` 就是不渲染 | 只有我们自己的 12 个注册点 |
| 控件隐藏（6.2） | 插槽锚点的**直接子元素** | `[data-slot^="conversation.input."]` 下的 children | 只在插槽里，body 上挂的一概看不见 |
| 浮层隐藏（6.11） | 任何 `document.body` 上的节点 | 硬编码 CSS selector | 全页面，但每个 selector 都要人工登记 |

#### 为什么浮层走不了插槽那条路

`dsh-get-admin` 的按钮**在插槽之外**。看它的实现（`dsh-get-admin/lib/client.js:393-416`）：

```js
const SLOT = "conversation.input.dock"
ctx.slots.inject(SLOT, () =>
  ctx.slots.register({ name: SLOT, id: "get-admin-status", order: 60 }, AdminStatusLayer)
)
```

它确实注册了一个插槽——但 `AdminStatusLayer` 这个 React 组件的唯一作用是**在挂载时往 `document.body` 追加一个浮层**，然后自己 `return null`。真正让人看见的那个圆形图标，是：

```js
root.id = LAYER_ID               // client.js:257
document.body.appendChild(root)  // client.js:258
```

而 `LAYER_ID` 就是 `"get-admin-layer"`（`client.js:151`）。

所以：**插槽里根本没有这个按钮**。你就算把 `conversation.input.dock` 下所有子元素全隐藏了，右下角那个图标也一个像素都不会动。必须直接对 `#get-admin-layer` 这个节点动手。

#### `display:none!important` 压得住吗

能，前提是对方没写内联 `!important`。CSS 优先级规则里，**内联样式（style 属性）高于任何外部选择器**，但 `!important` 声明可以反转这个顺序——`!important` 的内联 vs `!important` 的外部，外部赢了（因为作者样式表里 `!important` 的层叠顺序是「外部 important > 内联 important」在部分场景有例外，但常规浏览器实现里外部 `!important` 能压内联非 important，这是我们要的情形）。

实测 `dsh-get-admin` 的 `applyState`（`client.js:290-313`）只改这些：

```js
button.disabled / button.style.opacity / button.style.cursor
root.style.visibility = known ? "visible" : "hidden"   // 只改 visibility
button.style.borderColor / button.style.background / button.style.filter
img.src / img.alt / button.title
```

**从不写 `display`**。所以我们的 `display:none!important` 不会被它后续的状态更新冲掉——它每次 setState 只动 `visibility` 和几个颜色，不碰 `display`。

反过来说：**如果对方哪天开始写内联 `display:...!important`，这套就失效了**。这是硬限制，见 9.1。

#### observer 为什么要补标记

浮层是懒挂载的：`dsh-get-admin` 只有在你**真的提权过**之后才会创建 `#get-admin-layer`。你勾上「管理员权限」时，节点可能压根还不存在。

所以 `applyOverlays()` 的策略是**无条件 set/remove 属性和节点当前是否存在无关**——节点在就打标记，不在就静默跳过（返回的 `hit` 只统计真正打上标记的数量）。

然后靠同一个 MutationObserver 兜底：`document.body` 一旦有子节点变动（对方刚 append 了浮层），60ms 后重跑一次：

```js
if (getHidden().size > 0) applyHidden(Array.from(getHidden()))
if (getOverlays().size > 0) applyOverlays(Array.from(getOverlays()))   // v0.4.0
```

代价是每次 DOM 变动都要遍历一次 `OVERLAY_CATALOG`（2 个 selector），`querySelector` 走原生索引，量级可忽略。

#### 为什么不能「自动发现所有浮层」

技术上能做到（遍历 body 直接子元素，挑出 `position: fixed` 的），但**不能这么做**：

1. **分不清承载容器和浮层**：`#dsh-session-manager-overlay-root` 也是 `position:fixed` 的 body 子节点，隐藏它 = 会话管理器整个失灵；
2. **分不清临时节点**：复制到剪贴板的 `<textarea>`、下载用的 `<a>`、注入样式的 `<link>` 都是 body 直接子元素，转瞬即逝；
3. **出错不可逆**：用户勾了「隐藏某个浮层」，结果对方插件正靠它工作——这种事故用户自己都排查不出来。

所以 `OVERLAY_CATALOG` 是**人工登记的硬编码清单**，每一项都经过「来源插件 / selector / 隐藏代价」三问。加新项要改代码，这是有意的摩擦。

---

## 七、排错手册

按「现象 → 原因 → 处置」写。15 条，覆盖绝大多数情况。

### 1. 输入框右侧根本没有「⋯」

**原因**（按概率排序）：

- client 半身没加载（最常见：注入后没刷新页面）
- `bundles` 里没加包名（只加了 `dependencies`）
- 包目录层级不对（不是 `node_modules\@duma520\dsh-composer-butler`）
- slot 名不匹配（你的 DSH 版本里 `conversation.composer.dock` 不存在）
- 工具栏那一行被挤掉了（窄窗口 / 控件多）—— 改用「设置 → 输入框按钮管家」或侧栏「更多」菜单行

**处置**：

1. `Ctrl+F5` 强刷页面。
2. 查 profile `package.json` 的 `bundles` 是否含包名。
3. F12 → Console 看有没有报错（`__ModuleLoader__` 相关）。
4. 重启 DSH。

### 2. 有「⋯」，但面板是空的

**面板原文**：`未在输入框工具栏发现控件。请先打开一个会话。`

**原因**：

- 你还没打开任何会话（输入框没渲染，锚点不存在）
- 或者当前页面的 DOM 结构里没有 `data-slot^="conversation.input."`

**处置**：先打开/新建一个会话，再点「⋯」。若仍为空，点「重新扫描」，然后看 `scan.json` 里 `slots` 是否为空数组。

### 3. 勾上了，但按钮还在

**原因**：

- 控件的 key 在你点完之后变了（DOM 重建 + 以 `index` 为指纹）
- 另一个插件每次渲染都重建根节点，把属性冲掉了（观察者应该在 60ms 内补，但极端情况会闪）
- 你勾上的是另一个同名控件

**处置**：

1. 点「重新扫描」，看该控件现在的 key 是否还和 `state.json` 里一致。
2. 若不一致，说明指纹不稳定（`index` 类），改为隐藏旁边更稳定的那个，或接受它。
3. 看 `aria-label` 是否含动态状态文案——这类应当被 `stableName()` 归一，若没归一是 bug。

### 4. 隐藏了，刷新后又出现

**原因**：

- `POST /state` 失败（服务端没落盘），且 localStorage 被清
- 手工编辑过 `state.json` 且格式非法

**处置**：

1. 调 `GET /state` 看服务端有没有记录。
2. 没有 → 看 host 半身是否正常（`composer_butler_status` 能不能返回）。
3. 有记录但页面没应用 → 强刷，看 Console。

### 5. 隐藏清单里出现 `::index::0` 这种

**说明**：这个控件的三个名称来源（`aria-label` / `title` / 文本 / svg）全都没有，只能退化成「按位置」。**它的隐藏最不稳定**——别的控件一增删，位置就变。

**处置**：能接受就接受；想让作者改进，去 Issue 里贴 `scan.json` 对应片段。

### 6. 面板里看到「输入框按钮管家」自己

**这是防自锁失效**，属 bug。理论上不可能（`closest('[data-composer-butler-self]')` 拦着）。

**处置**：别勾它（勾了面板就再也打不开）。若已勾，手工把 `state.json` 里 `hidden` 清空，刷新。

### 7. 两个按钮并排，都带「重复」

见 3.5。**处置**：把其中一个勾上（隐藏）。

### 8. 切换会话后，隐藏失效了一两秒

**原因**：MutationObserver 60ms 节流 + 浏览器重渲染，会有极短窗口。这是设计取舍（不节流会卡）。

**处置**：不用管，会自愈。若持续不恢复，见第 3 条。

### 9. `GET /scan` 返回 404 `scan.json 尚不存在`

**这不算错误**。含义是「页面还没上报过」。打开页面等 2 秒，或点一次「⋯」就会生成。

### 10. 调 API 报 404 `未知路由`

**原因**：路径拼错。前缀必须完整：

```
/@duma520/dsh-composer-butler/api/info
```

注意开头的 `/@`、中间的 `@duma520/`，以及结尾的 `/api`。

### 11. DSH 启动报错，插件 entry 变 `[no-fiber]`

**原因**：通常是 `inject` 声明缺项（例如缺 `tools`），或者包加载阶段就抛异常。

**处置**：

1. `node --check lib/index.js` 查语法。
2. 看 `export const inject` 是否含 `['webServer', 'tools']`。
3. 从 `bundles` 移除，先保证 DSH 能起来，再逐步排查。

### 12. 装完感觉界面变卡

**原因**：MutationObserver 每 60ms 最多跑一次，全量扫可隐藏 slot 下的直接子元素（`conversation.input.*` + 会话头部两项）。控件数一般 < 50，正常无感。若你装了某个**每秒重建上百个节点**的插件，会叠加。

> v0.5.0 的性能细节：隐藏应用这条高频路径调 `scanControls(false)`，**不计算 label**。
> 会话头部的 label 要用 `innerText`（强制重排），拿不到 label 就不会付这笔代价——
> 只有打开面板、真正要展示名字时才计算。

**处置**：F12 → Performance 录 5 秒，看 `applyHidden` 占比。是它就去 Issue 报，可以加缓存优化。

### 13. 勾了某个位置，但那里没出现「⋯」

**先分清是哪一类**：

1. **那个位置本来就没渲染** → 见 [3.6](#36-按钮显示位置v030-新增) 的「什么时候真的看得见」列。最典型的是 `conversation.input.dock`（要排队消息/附件才出现）和 `conversation.input.right`（活动区展开时整块被隐藏）。
2. **勾了，但状态没保存** → 刷新后回到默认 `composer.dock`。多半是 `POST /state` 失败（host 半身没起来），F12 → Network 看 `/api/state` 是否 4xx/5xx。
3. **位置对了，但按钮被别的插件遮住** → 悬浮球（`shell.overlay`）若被全屏遮罩盖住，属于 z-index 冲突，换个位置即可。
4. **一个位置都没勾** → 允许。`anchors: []` 是合法状态，只是没有 `⋯`；设置页与侧栏「更多」这两个固定入口仍在。

**处置**：先勾一个「铁定会出现」的位置（`sidebar.footer.action` 常驻 / `shell.overlay` 全局）验证插件本身是否正常，再把想要的勾回去。

### 14. 勾了「管理员权限」但右下角图标还在（v0.4.0）

**先查一件事**：调 `composer_butler_status`，看 `scan.overlayHits` 里 `id: "get-admin-layer"` 那条：

```json
{ "id": "get-admin-layer", "selector": "#get-admin-layer", "present": true, "hidden": true }
```

| `present` | `hidden` | 说明 | 处置 |
|---|---|---|---|
| `false` | `false` | **节点根本不存在**——你还没提权过，`dsh-get-admin` 没挂浮层 | 不是故障。提一次权（或点「＋」菜单那次安装）+ 提权助手起来之后再看 |
| `true` | `false` | 节点在、但标记没打上 | 见下三条 |
| `true` | `true` | 标记打上了但你还看得见 | 对方写了内联 `display:...!important`，压不住（见 9.1） |

`present=true, hidden=false` 的三种原因：

1. **refresh 之前勾的**：改完必须 **Ctrl+F5**，旧代码里没有 `applyOverlays`；
2. **`dsh-get-admin` 后来重建了节点**：它每次 `applyState` 不重建根节点，但如果插件被热重载过，旧节点被替换、新节点没有标记——observer 会在 60ms 内补，仍不补就取消再勾一次；
3. **selector 对不上**：对方改了 `LAYER_ID`（`dsh-get-admin/lib/client.js:151`）。这种情况只能改本插件代码（见 9.1），先到 Issue 报告。

**兜底**：如果就是想让它消失，也可以在侧栏「插件」里直接停用 `dsh-get-admin`——但那样会丢掉提权能力，本插件只是隐藏图标、不影响该插件工作。

### 15. 会话头部那几项没出现在面板里（v0.5.0）

**先确认版本**：面板顶部没有 `会话头部·操作` 这一组，说明你跑的还是 v0.4.0 及以前的代码。

| 现象 | 原因 | 处置 |
|---|---|---|
| 面板里只有 `left` / `right` / `dock`，没有 `会话头部·操作` | 旧版代码，扫描面只覆盖 `conversation.input.*` | **Ctrl+F5** 硬刷新。刷新后仍没有，检查 `package.json` 的 `version` 是否 ≥ `0.5.0` |
| 有这一组，但只有「标准模式」「后台任务」两项，没有 ★🗑 那组 | 那组图标的插件这次没渲染（比如当前视图不支持归档） | 不是故障。切到一个普通会话再看 |
| 整组都勾了，但图标还在 | `sm-header` 被对方重建过，标记被清掉 | observer 会在 60ms 内补标记；仍不消失就取消勾选再勾一次 |
| 勾了之后重开浏览器又回来了 | `localStorage` 被清（隐私模式 / 手动清站点数据） | 首次加载会向服务端 `GET /state` 补一次；若服务端也空，就是 `state.json` 被删了，重新勾 |

**关键区分**：`conversation.session.header.actions` 里每一项都是**独立控件**，可以只勾「后台任务」而留 ★🗑 那组。但 ★🗑 那**六个图标是同一个节点**，只能整组处理——勾上它就等于同时关掉归档、移动至工作区、删除会话四个入口。

不放心的话，勾之前先看一眼 [3.8](#38-会话头部也能管了v050-新增) 的逐项说明表。

---

## 八、FAQ（20 问）

**Q1：这是官方插件吗？**
不是。这是第三方插件，基于 DSH 公开的 slot / bundle 机制实现，不改宿主源码。宿主升级可能让它失效，请留意版本发布说明。

**Q2：隐藏按钮会不会让插件不工作？**
不会。只加了一个 CSS 属性和一个 DOM 属性，插件本身完全不知道。它的快捷键、后台任务、定时器全部照常。

**Q3：那我想真正停用某个插件怎么办？**
用 DSH 侧栏的「插件」页开关。本插件面板底部也写了这句提示——就是为了防止混淆这两个概念。

**Q4：会影响别人吗？**
不会。状态存在你的机器上（`state.json`）和你的浏览器里（localStorage）。多用户共用一台机器时，各自浏览器各存一份 localStorage，但**服务端 `state.json` 是共享的**——后打开的人会补到前一个人的清单。这是个已知取舍，记在这里。

**Q5：支持哪些 DSH 版本？**
依赖 `@deepseek-ai/dsh-client-ui-slots` 提供的 `ctx.slots` 与 `conversation.input.*` / `conversation.session.header.actions` / `.utilities` 槽位。作者验证于 DSH 0.2.x。更早的版本可能没有这些槽位。

**Q6：能隐藏侧栏按钮吗？**
不能。范围只有输入框那几类 slot，加上会话头部的 `actions` / `utilities`（v0.5.0）。侧栏、设置页、消息区都不在内。

**Q7：能改按钮顺序吗？**
不能。顺序由插件的 `order` 决定。本插件自己用 `order: 900` 排在右侧偏后。

**Q8：能导出/导入配置吗？**
能，手动：复制 `state.json` 即可（内容就是纯 JSON 数组）。没有做 UI 导入按钮。

**Q9：为什么按钮用「⋯」而不是图标？**
零构建、不引入图标库，且「⋯」在中文界面里表意清楚（更多操作）。想换可以在 `ButlerButton` 里改字符。

**Q10：面板能拖动吗？**
不能。从工具栏 `⋯` 打开时贴着按钮下方（空间不足时上翻）；从侧栏「更多」菜单行打开时用视口中央的虚拟锚点（菜单收起后原按钮已卸载，不能当 anchor）。点击外部或 `Esc` 关闭。

**Q11：能批量操作吗？**
「全部恢复」是唯一的批量操作，其余都得一行一行点。设计上故意不做「一键全部隐藏」——那会让输入框变成空的，容易吓到人。

**Q12：`rules.json` 有什么用？**
预留。将来做「按规则自动隐藏」用。现在写它没有可见效果。

**Q13：会不会和别的显隐插件冲突？**
可能。若两个插件都往同一个控件上加属性，行为叠加。实际中作者没遇到过，因为这类插件极少。

**Q14：源码能改吗？许可允许吗？**
AGPL-3.0，可以改、可以分发，保留版权声明即可。改完建议跑 `dsh-plugin-standard` 校验。

**Q15：我发现 bug / 想加功能，怎么办？**
到 <https://github.com/duma520/dsh-composer-butler/issues> 提。附上：DSH 版本、`scan.json` 对应片段、浏览器 Console 报错（如有）。**不要贴任何密钥、Cookie 或含个人信息的截图**。

**Q16：能让「⋯」出现在输入框以外的地方吗？比如工具条最左边、标题栏左端？**
只能出现在官方**声明为 list 型**的插槽里，而且那个插槽的语义得是「可以加东西」。[3.6](#36-按钮显示位置v030-新增) 列的 9 个就是全部候选——不是挑出来的，是把 80 个插槽逐个看渲染位置后筛剩的。像「工具条最左边」属于 `conversation.input.left` 里的具体排序位置，我们只能保证自己在那个槽位内，不能插到别人控件中间。

**Q17：勾多个位置会不会变成好几个按钮，各占一份资源？**
会显示多个「⋯」，但它们共用同一份状态、同一个面板逻辑（`anchorSet` 单例 + 同一个 `openPanel`）。多出来的只是几个 20px 的按钮 DOM，没有额外的观察器、没有额外的定时器。不想要就取消勾选，立刻消失。

**Q18：为什么「全部恢复」不把我的位置选择也重置？**
因为它俩是两套数据：`hidden`（隐藏哪些官方控件）与 `anchors`（我们自己的按钮在哪）。「全部恢复」按字面意思只清隐藏清单。若连位置一起重置，你刚调好的布局会被一次误点毁掉。想重置位置，手动取消勾选即可。

**Q19：把「管理员权限」图标藏了，我还怎么收回管理员权限？**
两条路。① 「＋」菜单里还有一条「**取消管理员权限**」指令（`dsh-get-admin` 自己注册的，`dsh-get-admin/lib/client.js:420-434`），功能完全一样；② 到侧栏「插件」页把 `dsh-get-admin` 关掉。图标只是**入口之一**，不是唯一入口，隐藏它不损失能力——这也是为什么 3.7 里给它写的「代价」只是「多一层菜单」。

**Q20：能不能把会话管理器那些弹窗也设成可隐藏？**
不行，而且这是**有意**排除的。`dsh-session-manager` 的 `#dsh-session-manager-overlay-root` 是这个插件**全部弹窗的透明承载根**（`position:fixed; width:100%; height:100%; pointerEvents:none`）。它自己不可见、也不吃点击，所有对话框都挂在它里面。把它隐藏掉 = 会话管理器所有界面一次性失灵，而且用户完全看不出原因。它属于「承载容器」，不属于「可关闭浮层」。详见 [6.11](#611-浮层隐藏为什么只能按节点隐藏v040)。

**Q21：为什么不能把会话头部的 ★📅🛡 拆开，只隐藏其中一个？**
因为它们在 DOM 里**本来就是一个节点**（`div.sm-header`），那排图标是这个节点内部渲染出来的，不是六个独立子节点。本插件隐藏的单位是「插槽的直接子元素」，所以只能整组处理。真要拆，得对方插件自己改结构。

**Q22：隐藏了会话头部的东西，会不会把「⋯」自己也藏掉、导致再也打不开？**
不会。三道保护：① 扫描时跳过带 `data-composer-butler-self` 的节点，本插件自己的按钮永远进不了清单；② 面板另有两个入口在头部之外（侧栏「更多」、设置页）；③ 真乱套了点「全部恢复」。详见 [3.8](#38-会话头部也能管了v050-新增) 的「不会自锁」。

**Q23：会话头部的控件勾了之后过一会儿又冒出来，是 bug 吗？**
v0.5.0 之前会是——那时按可见文本取身份，而 `sm-header` 的文本包含下拉菜单项、后台任务带数字，菜单一开关或任务数一变，key 就变了。v0.5.0 给会话头部改用 `class` 优先的身份链修掉了。如果你的版本 ≥0.5.0 还漂，看排错第 15 条。

---

## 九、已知限制与安全说明

### 9.1 硬限制（不是 bug，是方案决定的）

| 限制 | 原因 | 有没有可能解决 |
|---|---|---|
| 只隐藏界面，不卸载 | 官方无卸载 API | 不解决（这是定位） |
| 按钮位置只能从 9 个 list 型插槽里选 | `single` 型插槽已被官方占用，重复注册直接抛错 | 官方新增 list 型插槽才能扩 |
| 只处理 `conversation.input.*` 与会话头部的 `actions`/`utilities` | 其余 slot 结构未逐一验证（`corner` 是 `single` 型、`views.actions` 藏在菜单内） | 可扩展，需逐个实测 |
| 浮层隐藏只覆盖 2 个硬编码 selector | `OVERLAY_CATALOG` 是人工登记清单（见 6.11） | 对方改 id 就失效，需改代码 |
| 浮层隐藏压不住内联 `!important` 的 `display` | 外部 `!important` 无法压过内联 `!important` | 不解决，只能请对方插件配合 |
| 会话头部的控件身份依赖 `class` 名 | 文本会漂（菜单项、任务数），只能退而用 class | 官方换版本可能改 hash 类名，届时需重新勾一次 |
| 会话头部的 ★📅🛡 那组只能整组隐藏 | 它们在 DOM 里就是一个节点 `div.sm-header` | 需对方插件改结构才能拆 |
| 依赖官方 DOM 结构 | 没有官方可见性 API | 官方改结构就得跟着改 |
| 身份指纹可能漂移 | 无稳定 id | 官方给 id 才能根治 |
| 状态不跨机器同步 | 无云端 | 不解决（隐私优先） |
| 服务端 `state.json` 是机器级共享 | 无用户隔离 | 多用户场景需自行隔离数据目录 |

### 9.2 安全说明

- **不联网**。插件只跟本机 DSH 的 webServer 通信（同源）。
- **不收集任何数据**。`scan.json` 只写本机磁盘，且已列入 `.gitignore`。
- **不读凭据**。代码里没有任何读 `cred.db`、`.env`、环境变量的逻辑。
- **仓库不含运行期数据**。`state.json` / `scan.json` / `rules.json` 全部被 git 忽略。
- **提交前扫描**：本项目遵循「任何敏感信息不得上传仓库」的红线，每次提交前扫关键词与高熵串。

### 9.3 一个隐私提醒

`scan.json` 里会记录你输入框工具栏上**可见控件的文本**（例如技能名、按钮文案）。它不包含你聊天内容，但如果你的按钮文案本身含敏感信息（不太可能），它会被记录。**这个文件不会上传**，但如果你要把它贴到 Issue 里求助，先删掉敏感行。

---

## 十、目录结构、测试与开发

### 10.1 目录结构

```
dsh-composer-butler/
├── package.json              # 包声明：exports / dsh.bundle / dsh.client / peerDeps
├── cordis.patch.yml          # bundle 挂载声明（一行 insert）
├── lib/
│   ├── index.js              # host 半身：HTTP 路由 + 状态工具
│   └── client.js             # client 半身：按钮 + 面板 + DOM 显隐
├── README.md                 # 本文
├── LICENSE                   # AGPL-3.0
├── .gitignore                # 排除运行期数据与凭据
├── .gitattributes            # 统一 LF
├── 软件升级迭代记录.md         # 逐版变更记录
└── version/
    ├── 20261101-v1/          # v0.1.0 初版
    ├── 20261110-v2/          # v0.1.0 首发（README 全文）
    ├── 20261110-v3/          # v0.2.0
    ├── 20261110-v4/          # v0.2.1
    ├── 20261110-v5/          # v0.3.0（按钮位置自定义）
    ├── 20261116-v6/          # v0.3.1（包名前缀改名）
    └── 20261121-v7/          # v0.4.0（浮层隐藏）
```

**运行期会出现（不在仓库里）**：

```
├── state.json                # 你的隐藏清单 + 位置清单 + 浮层清单
├── scan.json                 # 界面侦察快照
└── rules.json                # 预留规则表
```

### 10.2 自检命令

```bat
:: 语法
node --check lib\index.js
node --check lib\client.js

:: DSH 插件规范（failCount 必须为 0）
npx --yes dsh-plugin-standard@2 . --json
```

### 10.3 手工核对（浏览器控制台）

`lib/client.js` 末尾有 `exports.__test = { scanControls, identityOf, applyHidden, getAnchors, commitAnchors, ANCHOR_CATALOG, getOverlays, applyOverlays, commitOverlays, OVERLAY_CATALOG }`，这是**构建期与人工核对用的内部导出，不是稳定 API**，随时可能改，不要写进其他插件。

实际核对建议：打开面板 → 点「重新扫描」→ 打开数据目录里的 `scan.json`，逐条对照：

1. `slots[].slot` 是否覆盖你界面上看到的区域？
2. `children[].text` / `ariaLabel` / `title` 是否与界面按钮对得上？
3. `hidden: true` 的条目是否确实在界面上看不见？
4. `overlayHits[].present` 与你在界面上看到的一致吗？（`present:false` 时那个浮层本来就不存在）

四者一致，说明扫描与显隐都正常。

### 10.4 改代码的注意事项（踩过的坑）

1. **`inject` 必须同时含 `webServer` 与 `tools`** —— 漏 `tools` 会让 entry 变 `[no-fiber]`。
2. **状态必须单例** —— 别在组件里另建 `Set`（见 6.6）。
3. **`stableName` 的分隔符不含 `-`** —— 否则 `hold-to-dictate` 被截断造成误隐藏。
4. **数据目录别放 `lib/`** —— 代码与数据分离。
5. **「⋯」必须带 `data-composer-butler-self`** —— 否则会被自己扫进列表，用户误关就锁死。
6. **`MutationObserver` 必须节流** —— 不加 60ms，DOM 密集变化会拖死主线程。
7. **client 里只用 `h()`，不用 JSX** —— 零构建，没编译器。
8. **改完刷新页面才生效** —— 服务端模块表更新不推送已开页面。
9. **写 `state.json` 必须串行 + 原子** —— `hidden` 与 `anchors` 各自会触发 `POST /state`，两个请求几乎同时到达时 `fs.writeFile` 会交错写坏文件（v0.3.0 实测踩到：文件末尾出现重复的 `"updatedAt"` 段，整个 JSON 解析失败）。现为「同路径 Promise 链 + 写临时文件再 `rename`」。

---

## 十一、版本更新简介

| 版本 | 日期 | 一句话 |
|---|---|---|
| **v0.5.1** | 2026-12-13 | 修复 `composer_butler_status` 工具的 `parameters: {}` 被上游判为非法 JSON Schema、导致整轮对话 `INVALID_REQUEST` 的问题；改为合法空对象 Schema `{ type: 'object', properties: {} }` |
| **v0.5.0** | 2026-11-21 | 可隐藏范围扩到会话头部：`conversation.session.header.actions` / `.utilities` 里的控件（★📅🛡🔗≡🗑 整组、后台任务、M.O. 工作流、标准模式）也能勾选隐藏；头部改用 class 优先的身份链，修掉文本漂移导致的勾选失效 |
| **v0.4.0** | 2026-11-21 | 新增「其他插件浮层」隐藏：右下角常驻「管理员权限」（`dsh-get-admin`）与 CE 任务进度条（`dsh-ce-tools`）可一键隐藏，`state.json` 增 `overlays` 字段 |
| **v0.3.1** | 2026-11-16 | 包名前缀 `@lanbaolu` → `@duma520`，HTTP 路由前缀同步变更（旧路由 404），功能零改动 |
| **v0.3.0** | 2026-11-11 | 按钮位置可自定义：9 个位置任选（可多选、即时生效、持久化），新增右下角悬浮球；修复 `state.json` 并发写坏 |
| **v0.2.1** | 2026-11-10 | 侧栏「更多」入口排到菜单最前（`order: -100`），修复插件详情页配置区空白（`ButlerPluginConfig` 未定义），README 勾选方向改正 |
| **v0.2.0** | 2026-11-10 | 入口从 1 个变 3 个：工具栏 `⋯` + 设置页分区 + 侧栏「更多」菜单行；`commitHidden()` 统一提交出口 |
| **v0.1.0** | 2026-11-01 | 首个可用版本：`⋯` 按钮 + 显隐面板 + 持久化 + 自愈 + 防自锁 + 重复标记 |

逐版详细变更见 [`软件升级迭代记录.md`](软件升级迭代记录.md)。

---

## 十二、贡献与许可

### 12.1 贡献

欢迎 Issue 与 PR。提之前请：

1. 先跑 10.2 的两条自检命令；
2. PR 里说明「改了什么、为什么、怎么验证的」；
3. **不要**在 Issue/PR 里贴 `state.json` 全文（含你的个人使用习惯），贴片段即可；
4. **不要**贴任何密钥、Cookie、token。

### 12.2 许可

AGPL-3.0，见 [LICENSE](LICENSE)。Copyright (c) 2026, duma520。

---

## 附录 A：与同类方案对比

| 方案 | 能否隐藏按钮 | 是否需要改宿主 | 状态持久 | 代价 |
|---|---|---|---|---|
| **本插件** | ✅ 逐项 | ❌ 不需要 | ✅ 双写 | 依赖 DOM 结构 |
| 卸载不要的插件 | ✅ 彻底 | ❌ | — | 功能一起没了，重装麻烦 |
| 改宿主源码加可见性 | ✅ 最彻底 | ✅ 要改 | 看实现 | 升级被覆盖，风险高 |
| 插件市场管理 | ❌ 无此能力 | — | — | — |

## 附录 B：一分钟速查卡

```
装：  zip 解压 → node_modules\@duma520\dsh-composer-butler
      → profile package.json 的 dependencies + bundles 各加一行 → 重启 → Ctrl+F5
用：  点「⋯」（或 设置 → 输入框按钮管家 / 侧栏「更多」→ 输入框按钮管家）
      勾上 = 隐藏；取消勾选 = 显示
位置：面板顶部「按钮显示位置」9 个位置可多选，勾上 = 该处出现「⋯」
      默认只勾「输入框底部工具行」；右下角悬浮球要自己勾
浮层：面板中部「其他插件浮层」2 项（管理员权限 / CE 进度条），勾上 = 隐藏
      默认都不勾；隐藏「管理员权限」后仍可用「＋」菜单「取消管理员权限」
救：  「全部恢复」= 一键全显示（只清 hidden，不动位置与浮层）；搞崩了删 state.json
查：  GET  /@duma520/dsh-composer-butler/api/info
      GET  /@duma520/dsh-composer-butler/api/state
      GET  /@duma520/dsh-composer-butler/api/scan
卸：  bundles 删条目 → 删包目录 → 重启 → （可选）删 state/scan/rules
坑：  ① 注入后必须刷新页面 ② 只隐藏不卸载 ③ 别手改 JSON 里的 key
```

---

<div align="center">

**输入框按键管家** · 让工具栏只留你真正在用的东西

[⬆ 回到顶部](#输入框按键管家--dsh-composer-butler)

</div>

## 许可

本项目采用 **GNU Affero General Public License v3.0（AGPL-3.0）** 发布。

- 完整许可证条文见仓库根目录 [LICENSE](LICENSE)。
- 你可以自由使用、修改、分发，包括用于商业用途，无需另行获得授权。
- 若你修改后分发，或以网络服务方式提供本软件，必须按 AGPL-3.0 公开相应源代码。
- 本仓库自 2026-11-23 起改用 AGPL-3.0；此前已按 MIT / BSD-3-Clause 发布的版本，其接收者依原许可证获得的授权继续有效。
