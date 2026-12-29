# 文案去 AI 味（Copy & Voice）

新写或改写成段界面文案（首屏标题、功能介绍、空态、报错、引导），或执行 `refine` 的 `clarify` 模式前必读本文件。

**边界**：只改表达，不改业务事实。缺少真实数字、功能名或限制条件时，留 `TODO` 并向用户提问，不编造数据。

## 1. 文案病灶表

| 病灶 | 典型写法 | 替换做法 |
| --- | --- | --- |
| 宣传腔拔高 | 重新定义团队协作 | 写一个可验证的结果；无数据就删 |
| 空泛动词 | 赋能、助力、打造、解锁、Elevate、Supercharge | 换成用户实际做的动作 |
| 三连排比 | 更快、更稳、更智能 | 只留一个有证据的点 |
| 否定式平行 | 不只是工具，更是伙伴 | 直接说它是什么、做什么 |
| 万能修饰词 | 一站式、全方位、无缝、极致、Seamless | 删掉，或换成具体范围 |
| 格言体标语 | 让每一次协作都有意义 | 标题直说产品做的事 |
| 模糊按钮 | 立即开始、了解更多、Get started | 动词 + 对象：「导出 CSV」 |
| 兜底报错 | 出错了，请稍后再试 | 写清哪里失败与下一步动作 |
| 卖萌空态 | 这里空空如也 | 写清为什么空，给一个创建按钮 |
| 假具体 | 效率提升 47%（编造数字） | 不编数字；留 `TODO` 给用户填 |

## 2. 微文案职责表

| 元素 | 必须回答 | 反例 |
| --- | --- | --- |
| 首屏标题 | 这是什么、给谁用、解决什么 | 开启效率新纪元 |
| 副标题 | 具体怎么做，不重复标题 | 全方位赋能你的团队 |
| 按钮 / 链接 | 点击后会发生什么（动词 + 对象） | 立即开始、了解更多 |
| 表单标签与帮助 | 要填什么、格式与限制 | 请输入内容 |
| 报错 | 哪里失败 + 怎么恢复 | 出错了，请稍后再试 |
| 空态 | 为什么是空的 + 下一步动作 | 暂无数据 |
| 加载 | 正在做什么，不装进度 | 请稍候… |
| 成功 | 已完成了什么、影响范围 | 操作成功 |
| 确认弹窗 | 后果是什么（按钮写「删除 3 个文件」） | 确定 / 取消 |

## 3. 文案改写 pass

1. 先列出页面真实事实：功能名、真实数字、用户主任务。
2. 逐句对照第 1 节病灶表，命中就改写或删除。
3. 做换名测试：把产品名换成竞品名，句子仍然成立就删。
4. 把每个按钮改成「动词 + 对象」，确认弹窗按钮写出后果。
5. 给报错、空态、加载各写清现状和下一步动作。
6. 缺真实数字或业务边界时留 `TODO`，在交付回报中列给用户。
7. 跑 `lint-ui.mjs`，逐条处理文案规则 `warn` 并评估 `advisory`。

## 4. 机械检查（`lint-ui.mjs`）

| 规则 | 抓什么 | 级别 |
| --- | --- | --- |
| `no-ai-copy-phrase` | 命中内置中英套话词表或 `DESIGN.md` 的 `copy.banned` | warn（immediate） |
| `no-vague-cta` | `<button>`/`<a>`/`<Button>`/`<Link>` 文本为泛化 CTA | warn（immediate） |
| `no-generic-error` | 兜底报错且同句无恢复动作关键词 | advisory |
| `no-negative-parallel` | 「不只是…更是…」「not just」等否定式平行 | advisory |
| `no-triad-slogan` | 「更 A、更 B、更 C」或英文三连形容词口号 | advisory |
| `cjk-latin-spacing` | 中文与英文或数字紧贴无空格（每片段报首处） | advisory |

内置词表 ID（用于 `copy.allowed` 精确豁免）：
- 中文：`赋能`、`助力`、`打造`、`一站式`、`全方位`、`全链路`、`无缝`、`极致`、`颠覆`、`重新定义`、`开启之旅`、`释放潜能`、`解锁`、`前所未有`、`触手可及`、`尽在掌握`、`沉浸式`、`新纪元`、`新篇章`、`革命性`、`引领未来`、`让更简单`
- 英文：`unlock`、`elevate`、`supercharge`、`seamless`、`effortless`、`empower`、`revolutionize`、`game-changer`、`cutting-edge`、`next-gen`、`all-in-one`、`unleash`、`delve`、`world-class`、`next-level`、`fast-paced`、`say-goodbye`、`look-no-further`、`transform-way`

**扫描范围**：仅扫 UI markup 的文本节点、可见属性（`placeholder`/`title`/`aria-label`/`alt`/`label`）、含中文的字符串字面量，以及 `title`/`description`/`label` 等文案键的字面量。**不扫** JSON、YAML、Markdown 与独立 i18n 文件，这些按第 1 节人工过一遍。

**豁免方式**：
- 规则级：`DESIGN.md` 顶层 `allow: [cjk-latin-spacing]`。
- 词条级：`DESIGN.md` 的 `copy.allowed: [一站式]`。
- 行内级：`{/* pd-disable-next-line no-vague-cta: 原因 */}` 或 `<!-- pd-disable-next-line ... -->`。

## 5. `DESIGN.md` 文案契约

```yaml
copy:
  voice: [直接, 精确, 克制]
  banned: [黑科技]
  allowed: []
```

正文 `## Voice & Copy` 建议写明：语气三词对应的「是 / 不是」、产品术语表（一物一名）、额外禁用词理由，以及缺失数据的 `TODO` 约定。

## 6. 参考来源

- Wikipedia: Signs of AI writing（`WP:AISIGNS`）
- Impeccable `clarify` 微文案职责框架
- Vercel Web Interface Guidelines（主动语态与具体按钮）
- ASD-STE100 / `ste-zh`（受控语言与可机检词表）
- 中文文案排版指北（中英文间距与标点）
