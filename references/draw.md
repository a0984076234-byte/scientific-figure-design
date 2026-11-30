# 图稿定义与导出

## 从方法段到图稿

先排一遍主路径。输入、并列机制和比较节点留出端口。标题贴近所属面板，同级元素共用基线。以[双输入损失示例](../examples/mask-loss/figure.json)为起点，按 [JSON Schema](../schema/figure.schema.json)填写：

| 字段 | 表达内容 |
|---|---|
| `version`, `id`, `title`, `page` | 版本 `1`，图稿 ID 用于输出文件名。页面宽、高和坐标都以 pt 计，原点在左上。 |
| `nodes` | 节点唯一 ID、准确标签、类型 `trainable` / `frozen` / `data` / `loss` / `process`、矩形位置及尺寸。可选 `fontSize`。 |
| `edges` | 唯一 ID、类型 `flow` / `compare` / `update`。`from`、`to` 为 `{node, port}`，端口取 `top/right/bottom/left` 的边中点。`via` 可给定中间折点；`label` 包含文字及居中坐标。 |
| `assertions` | 可选。`lossInputs` 声明某 `loss` 的全部 `sources`，`updateTargets` 声明某 `from` 的全部 `targets`。按方法或公式填写，不按图面反推。 |

一次训练可在多阶段展开；每个节点的冻结或训练状态对应本图所示阶段。角色改变时用阶段专属节点，并在图注说明对应关系。图稿定义用于单页矩形节点、文字和连线。需要真实图像或复杂图表时保留可编辑 SVG 或绘图源码，保持原始影像比例，等尺度对照使用相同视野。

## 生成与交付

在含 `package.json` 的 Skill 目录运行[快速入门](../README.md)的安装步骤，随后：

```sh
npm run figure -- check examples/mask-loss/figure.json
npm run figure -- render examples/mask-loss/figure.json --out build
npm run figure -- svg-pdf input.svg --out build/input.pdf
```

`check` 验证节点、端口、页面边界和声明的关系。读者能否理解关系、图是否与论文章节一致，仍按[审图规则](review.md)核对。

输出 `.svg` 的 `<text>`、节点组和箭线路径各自可编辑。已有 SVG 使用物理宽高与 `viewBox`，用 `data:` 内嵌位图；保留原始比例。输出一个版本时选择新目录或新文件名。Windows 原生 `.vsdx` 及其 PDF 用 [`visio`](visio.md) 生成。已在 Visio 内手改的版本另存，并如实记录它与 `figure.json` 的版本关系。

打开最终 PDF 的渲染图，在实际插入宽度下读核心路径，再放大查箭尖、裁切和重叠。用 `pdfinfo`、编辑器或渲染工具核对尺寸。若最终宽度未知，报告已检查的测试宽度。复杂图加查图注、图号、变量和图表一致性。
