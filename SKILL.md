---
name: scientific-figure-design
description: Design scientific paper figures as editable SVG/PDF or native Visio, write standalone drawing prompts, and review scientific relationships, layout, and revisions. 适用于论文动机图、方法图、机制图、实验图及只读审图。
---

# 科研绘图与审图

| 用户意图 | 交付 |
|---|---|
| 根据方法画图 | 可编辑 SVG、同源 PDF 和目标栏宽下的渲染检查。 |
| 画成我能在 Visio 里继续改的方法图 | `figure.json`，以及 Windows 上生成的原生 VSDX 和同源 PDF；缺桌面环境时交付图稿定义和运行命令。 |
| 给绘图 Agent 写提示词 | 独立可用的[绘图提示词](references/prompt.md)。 |
| 审一下这张图 | [只读审图](references/review.md)，包括位置、证据、P0–P3、八维分数和最小改法。 |
| 按意见改图 | 基于指定文件另存，验收修改区和冻结区；按[版本审查](references/review.md)记录差异。 |

1. 先写本图要让读者看懂的一句话。动机图呈现失败及后果；方法图让读者能追踪一个样本或一轮更新；实验图逐项对应数据、统计口径和比较条件。
2. 从当前正文、公式或数据提取输入、输出、操作、箭头类型和更新接收者。按[科学关系](references/relations.md)核对生成、比较、冻结与拟议状态。标出缺失证据和待核验关系。
3. 对方法或机制示意按[图稿定义与导出](references/draw.md)组织 `figure.json`，在 Skill 目录安装依赖后运行 `check` 和所选导出。支持独立插画、实验图及已有 SVG 的可编辑源文件工作流。
4. 从最终交付的 PDF 实际渲染，按目标栏宽检查箭尖、文字、标签归属和遮挡。区分结构检查、正文核对、版面验收和 Visio 桌面验收的结果。
