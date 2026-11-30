# 科研绘图与审图

[English](README.en.md)

从论文方法、公式或实验数据出发，画出读者能沿着图走一遍、合作者也能继续修改的科研图。**Scientific Figure Design** 包含两部分：一套让 Codex 绘图、审图和按意见改图的 **Skill**，以及一个可独立运行的 **命令行工具（CLI）**。

## 绘图与审图方法

一张论文图需要让读者知道**先看哪里、图里的关系是什么、结论靠什么支撑**。Skill 先解决这三个问题，再做布局和导出。这样，改配色、调位置或换格式时，图里表达的科学关系不会跟着变。

### 1. 先确定这张图要回答的问题

先用一句话写下读者看完图应该能回答什么，再判断哪些信息需要占据主视觉位置，哪些可以留在图注或正文。

| 图的用途 | 读者要能回答的问题 |
|---|---|
| 动机图 | 问题出在哪里？能看到什么现象？它带来了什么后果？ |
| 方法图 | 输入从哪里来？经过哪些步骤？输出去了哪里？ |
| 机制图 | 哪些对象发生交互？交互改变了什么？图里展示的是观察结果还是解释？ |
| 实验图 | 比较了哪些对象？比较条件是否一致？指标、单位和数据来自哪里？ |

### 2. 用来源核对每条关键关系

对每条关键箭头，记下**从哪里来、传递什么、到哪里去**，再标记它对应正文、公式或数据的哪个位置。生成或变换的箭头沿实际过程走；比较的各方分别连到比较位置；更新可以用虚线和短标签与主流程区分，并标清谁会被更新、更新发生在哪一步。示意、拟议方案和实测结果需要明确区分；时间上的先后也不能单凭连线画成因果。[科学关系与证据](references/relations.md)

### 3. 按读者的视线安排布局

给读者一个清楚的起点，让关键路径可以连续追踪。并列的步骤或面板对齐，标签贴近它说明的对象，箭头终点要能看出落在哪个框或端口。颜色用来帮助分组，关键区别也要能靠文字、线型或位置辨认。并排对照图像时，保留原始比例；需要比较同一视野时，让裁切范围和显示尺度一致。[绘制与导出](references/draw.md)

### 4. 先查会误导读者的问题，再查排版

审图先看主张能否从图上读出来，再沿关键路径核对关系，最后**按插入论文后的栏宽打开导出的 PDF**，检查文字、箭尖、标签归属和遮挡。实验图还要回查数值从哪里来、按哪些样本汇总、误差条表示什么。

每条意见写清位置、影响、最小改法和验收条件。把关系画反或把示意标成实测，确认后必须先修，不能靠排版得分抵消。只有图、没有正文时，可审核图面，图文一致性标为「待核验」。[审图量表](references/review.md)

### 5. 交付后还能修改和复核

可编辑源文件和最终 PDF 一并交付。按意见改图前，先锁定基准和允许修改的范围，另存新版，再分别核对修改点与应保持不变的区域。把任务交给其他绘图 Agent 时，交接内容包含图要说明什么、可用素材、准确标签、连线关系、哪些内容不能改，以及怎样算完成。[版本验收](references/review.md#按意见改图) · [提示词规范](references/prompt.md)

## Skill 包含什么

[`SKILL.md`](SKILL.md) 是入口，按任务调用相应的规则：

| 工作方式 | 会得到什么 |
|---|---|
| 绘图 | 可编辑的 SVG、同源 PDF，以及目标栏宽下的检查结果。 |
| 只读审图 | P0–P3 分级意见、八维评分、已核验范围和可复制的修改要求。 |
| 按意见改图 | 独立的新版本，以及修改点和保留区域的对照结果。 |
| 编写绘图提示词 | 不依赖当前对话、可以直接交接的绘图任务书。 |
| 生成 Visio 图稿 | 共享图稿定义；在符合条件的 Windows 桌面环境中，可导出原生 `.vsdx` 和 PDF。[Visio 指南](references/visio.md) |

对由节点和连线组成的图，CLI 用同一份 `figure.json` 记录位置、标签、连线和检查规则，生成 SVG、PDF 或 Windows 原生 Visio，避免各个格式分别重画。复杂图表或含真实影像的多面板图可以继续使用各自的绘图工具，保留原始源文件，由 Skill 审查成图。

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
```

用下表导出自己的 `figure.json`；如果只是验证环境，可以按[导出指南](references/draw.md#生成与交付)运行仓库自带的测试图稿。

在 Linux 上若缺 Chromium 系统依赖，可用 `npx playwright install --with-deps --only-shell chromium`。也可以将 `FIGURE_CHROME` 指向已安装的 Chrome 可执行文件。`render` 加 `--svg-only` 可只生成 SVG。将 `build` 换成新目录可以另存下一版。

| 任务 | 命令 |
|---|---|
| 检查环境 | `npm run figure -- doctor` |
| 核对结构与声明的科学关系 | `npm run figure -- check figure.json` |
| 从图稿定义生成 SVG/PDF | `npm run figure -- render figure.json --out build/figure1` |
| 从已有的自包含 SVG 生成 PDF | `npm run figure -- svg-pdf figure.svg --out build/figure.pdf` |
| 在 Windows 生成原生 Visio 图和 PDF | `npm.cmd run figure -- visio figure.json --out build/visio` |

## 在 Windows 用 Visio

在 PowerShell 可使用 `npm.cmd` 和 `npx.cmd` 执行上述命令。Visio 导出需要安装并激活 Microsoft Visio 桌面版。运行 `visio` 会生成原生 `.vsdx` 和它的 PDF，使用前请按桌面清单检查形状与连线。该后端为预览，待授权桌面版实测。[安装、命令与验收步骤](references/visio.md)

## 检查与测试

`check` 核对图稿结构和显式声明的关系，包括连线端点、页面边界、比较输入和更新目标。通过检查只说明图稿满足这些规则；图与论文是否一致、导出后是否容易读，仍要对照原文和最终 PDF。[字段定义](schema/figure.schema.json) · [图稿与导出规范](references/draw.md)

`npm test` 跑核心检查；安装 Chromium 后，用 `npm run test:integration` 跑 SVG/PDF 导出测试。CI 在 Linux、macOS 和 Windows 上运行快速入门；Windows 流程包含 PowerShell 语法检查，不包含 Visio 桌面验收。[CI 配置](.github/workflows/ci.yml)

## 论文图展示

展示图经模糊处理，以减少未公开研究的技术细节和图中潜在隐私信息的披露。

![方法总览，光流、分割和点轨迹分支从左至右展开](examples/gallery/overview-reference.png)

![三幅实验曲线并排展示，左侧给出示例输入](examples/gallery/experiment-reference.png)

![双向关系动机图，上下两组轮廓与点标记展示误差传播](examples/gallery/motivation.png)

![双分支训练流程，箭头连接不同阶段的输入、比较和更新](examples/gallery/training-workflow.png)

<p align="center">
  <img src="examples/gallery/figure-05.png" width="49%" alt="论文图预览 5">
  <img src="examples/gallery/figure-06.png" width="48%" alt="论文图预览 6">
</p>

<p align="center">
  <img src="examples/gallery/figure-07.png" width="44%" alt="论文图预览 7">
  <img src="examples/gallery/figure-08.png" width="53%" alt="论文图预览 8">
</p>

<p align="center">
  <img src="examples/gallery/figure-09.png" width="24%" alt="论文图预览 9">
  <img src="examples/gallery/figure-10.png" width="32%" alt="论文图预览 10">
  <img src="examples/gallery/figure-11.png" width="41%" alt="论文图预览 11">
</p>

## 许可

工具代码与使用说明采用 [MIT 许可证](LICENSE)。
