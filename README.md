# 科研绘图与审图

[English](README.en.md)

从论文方法、公式或实验数据出发，画出读者能沿着图走一遍、合作者也能继续修改的科研图。**Scientific Figure Design** 包含两部分：一套让 Codex 绘图、审图和按意见改图的 **Skill**，以及一个可独立运行的 **命令行工具（CLI）**。

## 为什么这样设计

画论文图时，一个容易漏掉的问题是：图上读出来的过程，和正文写的是不是一回事？例如，损失函数比较两张掩膜，图上却从一张掩膜画箭头指向另一张。即使版面对齐、配色清楚，读者仍可能以为前一张生成了后一张。排版检查发现不了这种错误。

Skill 把这项工作拆成三步：

1. **先确定读者要看懂什么。** 动机图交代哪个问题导致了什么后果；方法图让读者沿箭头追踪一个样本或一次更新；实验图让读者能核对比较对象、单位和数据来源。
2. **再用正文、公式或数据核对关系。** 区分生成、比较和参数更新。冻结分支仍可以提供前向输出，但不应接收图中这一步的参数更新。示意图、拟议方案和实测结果要明确区分。
3. **最后检查实际交付件。** 按论文目标栏宽查看导出的 PDF，检查字号、箭尖和标签归属。按意见改图时，从指定基准另存一版，并核对要求保留的区域有没有意外变化。

对节点式方法图和机制图，CLI 用同一份 [`figure.json`](examples/mask-loss/figure.json) 描述节点、标签、箭头、端口和检查规则。SVG、PDF 和 Windows 上的原生 Visio 图稿由同一份定义生成，省去在多个格式中分别重画关键连线。复杂实验图、带真实图像的多面板图仍可用自己的绘图工具制作，交给 Skill 审查；已有的自包含 SVG 也可以单独导出 PDF。

## Skill 包含什么

[`SKILL.md`](SKILL.md) 是入口，按任务调用相应的规则：

| 你可以这样说 | 会得到什么 |
|---|---|
| 「根据这段方法画一张单栏图，给我 SVG 和 PDF。」 | 可编辑的 SVG、同源 PDF，以及目标栏宽下的检查结果。[绘制与导出](references/draw.md) |
| 「审一下这张图，对照公式核对损失输入和冻结分支。」 | 默认不改文件。按 P0–P3 列出位置、问题、影响、最小改法和验收条件，并报告八维评分与已核验范围。[审图量表](references/review.md) |
| 「基于 V3 只修这条箭头，其他部分保持不变。」 | 保存新版，对照基准检查本次修改和冻结区，报告意外变化。[版本验收](references/review.md#按意见改图) |
| 「只给另一个绘图 Agent 写一份提示词。」 | 一份脱离当前对话也能使用的提示词，写清科学主张、素材、精确标签、箭头、冻结项和验收条件。[提示词规范](references/prompt.md) |
| 「画成我能在 Visio 里继续改的方法图。」 | 共享图稿定义；在符合条件的 Windows 桌面环境中，可导出原生 `.vsdx` 和 PDF。Visio 后端为预览。[Visio 指南](references/visio.md) |

只有 PDF 也可以审：先指出图内看得见的问题；缺正文或公式时，**图文一致性标为待核验**。已确认会改变科学含义的错误单独列为阻断项，不会被较高的排版分冲掉。[科学关系与证据](references/relations.md)

## 看一个完整例子：两张掩膜如何进入损失

![合成示例：两张掩膜分别输入 Loss，参数更新只回到可训练模型](examples/mask-loss/preview.png)

1. **从方法确定关系。** `Warped mask` 和 `Target mask` 各自进入 `Loss`，损失只更新 `Trainable model`。冻结教师仍提供 `Target mask`。[示例方法](examples/mask-loss/method.md)
2. **把关系写成可检查的约束。** `figure.json` 用 `lossInputs` 声明两个操作数，用 `updateTargets` 声明唯一的更新接收者。若把 `Warped mask → Loss` 改接到 `Target mask`，`check` 会指出 `Loss` 缺少 `Warped mask`，并返回非零退出码。[图稿定义](examples/mask-loss/figure.json)
3. **打开实际导出件核对。** 命令通过只说明图稿定义满足已声明的约束。公式有没有转述正确、箭头在导出的图上能不能读清楚，仍要对照正文并查看最终 PDF。

## 在 Codex 中使用

将此仓库克隆到 `$HOME/.agents/skills/scientific-figure-design`，在该目录执行下方的 `npm ci` 和 Chromium 安装命令（需要 CLI 导出时），再在 Codex 会话中调用 `$scientific-figure-design`。

已有同名 Skill 时，可把公开版克隆到普通工作目录，在对话里明确指定它的 `SKILL.md` 路径。审图时可同时提供当前图稿、对应的正文或公式、目标栏宽；需要验收改动时，再提供上一版及修改意见。[Codex 技能目录](https://developers.openai.com/codex/skills)

## 命令行入门

安装 Node.js 22 或以上，然后克隆仓库。[Node.js 下载](https://nodejs.org/)

```sh
git clone https://github.com/a0984076234-byte/scientific-figure-design.git
cd scientific-figure-design
npm ci
npx playwright install --only-shell chromium
npm run figure -- doctor
npm run figure -- check examples/mask-loss/figure.json
npm run figure -- render examples/mask-loss/figure.json --out build
```

打开 `build/mask-loss.svg` 和 `build/mask-loss.pdf`。示例是一张 246 × 120 pt 的单页图，包含 5 个节点、5 条箭头和 6 个标签。

在 Linux 上若缺 Chromium 系统依赖，可用 `npx playwright install --with-deps --only-shell chromium`。也可以将 `FIGURE_CHROME` 指向已安装的 Chrome 可执行文件。`render` 加 `--svg-only` 可只生成 SVG。将 `build` 换成新目录可以另存下一版。

| 任务 | 命令 |
|---|---|
| 检查环境 | `npm run figure -- doctor` |
| 核对结构与声明的科学关系 | `npm run figure -- check figure.json` |
| 从图稿定义生成 SVG/PDF | `npm run figure -- render figure.json --out build/figure1` |
| 从已有的自包含 SVG 生成 PDF | `npm run figure -- svg-pdf figure.svg --out build/figure.pdf` |
| 在 Windows 生成原生 Visio 图和 PDF | `npm.cmd run figure -- visio examples/mask-loss/figure.json --out build/visio` |

## 在 Windows 用 Visio

在 PowerShell 可使用 `npm.cmd` 和 `npx.cmd` 执行上述命令。Visio 导出需要安装并激活 Microsoft Visio 桌面版。运行 `visio` 会生成原生 `.vsdx` 和它的 PDF，使用前请按桌面清单检查形状与连线。该后端为预览，待授权桌面版实测。[安装、命令与验收步骤](references/visio.md)

## 检查与测试

`check` 核对节点引用、端口、页面边界、指向冻结节点的更新，以及图稿中显式声明的损失输入和更新目标。它不会读取论文或判断视觉布局。[字段定义](schema/figure.schema.json) · [图稿与导出规范](references/draw.md)

`npm test` 跑核心检查；安装 Chromium 后，用 `npm run test:integration` 跑 SVG/PDF 导出测试。CI 在 Linux、macOS 和 Windows 上运行快速入门；Windows 流程包含 PowerShell 语法检查，不包含 Visio 桌面验收。[CI 配置](.github/workflows/ci.yml)

## 论文图展示

展示图经模糊处理，以减少未公开研究的技术细节和图中潜在隐私信息的披露。

![方法总览，光流、分割和点轨迹分支从左至右展开](examples/gallery/overview-reference.png)

![三幅实验曲线并排展示，左侧给出示例输入](examples/gallery/experiment-reference.png)

![双向关系动机图，上下两组轮廓与点标记展示误差传播](examples/gallery/motivation.png)

![双分支训练流程，箭头连接不同阶段的输入、比较和更新](examples/gallery/training-workflow.png)

## 署名与许可

展示区前两幅图节选自 Laurynas Karazija、Iro Laina、Christian Rupprecht 和 Andrea Vedaldi 的 *Learning Segmentation from Point Trajectories*（原文图 2、图 3），已裁去图注并做整图模糊处理。[论文](https://arxiv.org/abs/2501.12392) · [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0/)

后两幅图由作者提供，仅供展示。工具代码与使用说明采用 [MIT 许可证](LICENSE)。
