# 科研绘图与审图

[English quickstart](README.en.md)

同一份 `figure.json` 可以生成可编辑 SVG、单页 PDF 和原生 Visio 图稿。研究者可以从论文方法段调用 Skill，也可以用终端重复生成图并核对关键关系。

## 论文图展示

展示图经模糊处理，以减少未公开研究的技术细节和图中潜在隐私信息的披露。

![方法总览，光流、分割和点轨迹分支从左至右展开](examples/gallery/overview-reference.png)

![三幅实验曲线并排展示，左侧给出示例输入](examples/gallery/experiment-reference.png)

![双向关系动机图，上下两组轮廓与点标记展示误差传播](examples/gallery/motivation.png)

![双分支训练流程，箭头连接不同阶段的输入、比较和更新](examples/gallery/training-workflow.png)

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

打开 `build/mask-loss.svg` 和 `build/mask-loss.pdf`。示例是一张 246 × 120 pt 的教学图，包含 5 个节点、5 条箭头和 6 个标签。两张掩膜分别进入损失，只有可训练模型接收参数更新。[示例方法](examples/mask-loss/method.md) · [图稿定义](examples/mask-loss/figure.json)

在 Linux 上若缺 Chromium 系统依赖，可用 `npx playwright install --with-deps --only-shell chromium`。也可以将 `FIGURE_CHROME` 指向已安装的 Chrome 可执行文件。`render` 加 `--svg-only` 可只生成 SVG。将 `build` 换成新目录可以另存下一版。

| 任务 | 命令 |
|---|---|
| 检查环境 | `npm run figure -- doctor` |
| 核对结构与声明的科学关系 | `npm run figure -- check figure.json` |
| 从图稿定义生成 SVG/PDF | `npm run figure -- render figure.json --out build/figure1` |
| 从已有的自包含 SVG 生成 PDF | `npm run figure -- svg-pdf figure.svg --out build/figure.pdf` |
| 在 Windows 生成原生 Visio 图和 PDF | `npm.cmd run figure -- visio examples/mask-loss/figure.json --out build/visio` |

## 在 Codex 中用自然语言

将此仓库克隆到 `$HOME/.agents/skills/scientific-figure-design`。在仓库运行 `npm ci` 和 Chromium 安装命令，再在新会话中调用 `$scientific-figure-design`。如果已有同名 Skill，可以从普通目录使用此仓库，在对话中指定它的 `SKILL.md` 路径。[Skill 入口](SKILL.md) · [Codex 技能目录](https://developers.openai.com/codex/skills)

- 「根据这段方法画一张单栏图，给我可编辑 SVG 和 PDF。」
- 「画成我能在 Visio 里继续改的方法图，保留节点和连线。」
- 「审一下这张图，对照公式核对两个损失输入和冻结分支。」
- 「只给绘图 Agent 一份完整提示词，把所有冻结项写进去。」
- 「基于 V3 只修这一条箭头，另存新版并对照其他区域。」

## 在 Windows 用 Visio

在 PowerShell 可使用 `npm.cmd` 和 `npx.cmd` 执行上述命令。Visio 导出需要安装并激活 Microsoft Visio 桌面版。运行 `visio` 会生成原生 `.vsdx` 和它的 PDF，使用前请按桌面清单检查形状与连线。该后端为预览，待授权桌面版实测。[安装、命令与验收步骤](references/visio.md)

## 检查与版本

`check` 会指出缺失的损失输入、失效的节点引用和指向冻结节点的更新。正文与图的一致性、实际栏宽可读性和改图后的回退检查依赖审图材料。`npm test` 跑核心检查；安装 Chromium 后用 `npm run test:integration` 跑 SVG/PDF 导出测试。[图稿定义与导出](references/draw.md) · [审图量表](references/review.md)

## 署名与许可

展示区前两幅图节选自 Laurynas Karazija、Iro Laina、Christian Rupprecht 和 Andrea Vedaldi 的 *Learning Segmentation from Point Trajectories*（原文图 2、图 3），已裁去图注并做整图模糊处理。[论文](https://arxiv.org/abs/2501.12392) · [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0/)

后两幅图由作者提供，仅供展示。工具代码与使用说明采用 [MIT 许可证](LICENSE)。
