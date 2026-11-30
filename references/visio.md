# Windows Visio 原生绘图

**预览功能，待授权桌面版实测。** 在 Windows 安装并激活 Visio 桌面应用，打开一次完成登录或激活，再使用当前用户的 Windows PowerShell。根据 Microsoft 的安装说明，桌面应用可来自支持桌面版的 Visio Plan 2 或兼容的 Standard / Professional 授权。Plan 1 提供网页版。[微软安装说明](https://support.microsoft.com/en-us/office/install-visio-or-access-visio-for-the-web-f98f21e3-aa02-4827-9167-ddab5b025710)

```powershell
npm.cmd ci
npm.cmd run figure -- doctor
npm.cmd run figure -- check examples/mask-loss/figure.json
npm.cmd run figure -- visio examples/mask-loss/figure.json --out build/visio
```

CLI 用 Windows PowerShell 调起独立 Visio 自动化实例，建立原生图形和连接点。生成 `build/visio/mask-loss.vsdx` 及 `build/visio/mask-loss-visio.pdf`。`doctor` 查询 COM 注册。实际运行导出后才能检查授权和连接情况。端点分别绑定到具体形状端口，PDF 从重新打开的 VSDX 导出。Visio 内手动改图另存一版。[GlueTo](https://learn.microsoft.com/en-us/office/vba/api/visio.cell.glueto) · [PDF 导出](https://learn.microsoft.com/en-us/office/vba/api/visio.document.exportasfixedformat)

**桌面验收**

1. 打开生成的 `.vsdx`，逐一选中 5 个模块和 5 条线，确认 6 个标签。检查 `Loss` 有两条入边，`Parameter update` 只到可训练模块。
2. 双击一个模块改标签，拖动 `Loss`，检查两条输入线和更新线的端点仍贴在对应边上。另存为新版本。折点为本图指定坐标；移动节点后可以调整走线。
3. 打开 CLI 刚生成的原版 PDF，对照原版 VSDX 查看单页、246 × 120 pt、箭尖、线型和标签。Visio 的打印设置可能影响 PDF；若 CLI 报尺寸不同，复核绘图页与打印设置，再导出到新文件。跨平台 `render` 可用于同一图稿定义的投稿版。

若 `doctor` 提示未注册，确认在 Windows 本机装有已激活的桌面程序，然后从同一用户会话重跑。若 PowerShell 策略阻止运行，先确认脚本来源并检查本机策略；托管设备按管理员提供的方式执行。可以保留 `figure.json` 在另一台获授权的 Windows 机器导出，或先生成 SVG/PDF。
