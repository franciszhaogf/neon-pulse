# 架构说明

## 总览

NEON//PULSE 是零依赖的单页静态应用，由三个相互独立但共享主题状态的系统组成：DOM 控制界面、Canvas 视觉引擎和 Web Audio 声音引擎。

```text
Pointer / Buttons
       │
       ▼
  state + applyMood / setPlaying
       ├─────────────► CSS variables + DOM labels
       ├─────────────► Canvas render loop
       └─────────────► Web Audio graph
```

## 视觉渲染

`requestAnimationFrame(render)` 驱动一个 Canvas 2D 渲染循环，绘制顺序由远到近：

1. `drawParticles()`：稀疏空间尘埃，提供最远景深度。
2. `drawGrid()`：向地平线收束的透视网格，建立空间坐标。
3. `drawField()`：18 条响应指针和播放状态的波形，构成主体能量层。
4. DOM/CSS 层：控制台、轨道、颗粒和扫描线，位于 Canvas 上方。

指针保存目标坐标，渲染循环使用插值更新当前坐标，从而避免输入事件直接导致画面跳动。Canvas DPR 最大为 2，粒子数量随视口宽度变化并设上限。

## 音频图

```text
Sine oscillator ─┐
                 ├─► low-pass filter ─► analyser ─► master gain ─► output
Triangle osc. ───┘
```

- AudioContext 在首次用户点击时惰性创建。
- 两个振荡器提供基频与泛音层次。
- 情绪切换同步调整振荡器频率与滤波器截止频率。
- Analyser 的频域数据驱动界面仪表，视觉反馈来自真实音频而非纯随机数。
- 播放/暂停通过 master gain 平滑过渡，节点保持连接以便快速恢复。

## 状态模型

`state` 是唯一的运行期状态源，主要字段包括：

| 字段 | 用途 |
| --- | --- |
| `playing` | 播放与视觉增强状态 |
| `accent` | 当前主题色 |
| `pointer` | 当前及目标归一化坐标 |
| `audio/master/filter/analyser` | Web Audio 节点引用 |
| `particles` | 响应式粒子数据 |
| `time` | 视觉动画时间 |

## 扩展边界

当需求仍是单屏实验体验时维持零构建架构。出现以下任一情况时，建议迁移到模块化构建：多页面、音序器编辑、音频采样资源、用户配置持久化、自动化测试规模扩大。迁移时优先拆分为 `visual-engine.js`、`audio-engine.js`、`ui.js` 和 `state.js`，不要先引入 UI 框架。
