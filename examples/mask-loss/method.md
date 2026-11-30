# 双输入损失示例 / Dual-input mask loss

这是一个合成的教学机制示意。可训练模型输出 `Warped mask`，冻结教师在同一步中独立输出 `Target mask`。两张掩膜分别进入 `Loss = D(Warped mask, Target mask)`；损失只用于更新可训练模型。目标栏宽 246 pt，高 120 pt。

This schematic shows one training step. The trainable model outputs `Warped mask`. A frozen teacher independently outputs `Target mask`. Both masks feed `Loss = D(Warped mask, Target mask)`. Only the trainable model receives a parameter update. The figure is 246 pt wide and 120 pt tall.
