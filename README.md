# NEON//PULSE

浏览器中的生成式音乐与实时视觉实验室。无需构建工具，打开即可运行。

## 项目亮点

- 三层空间视觉：远景粒子与透视网格、中景动态声场、近景玻璃控制台
- 指针实时扰动、四种情绪主题、BPM 与调性联动
- Web Audio 双振荡器、低通滤波与真实频谱仪表
- 桌面与移动端响应式布局
- `prefers-reduced-motion` 动效降级与键盘焦点支持
- 纯 HTML / CSS / JavaScript，零生产依赖

## 快速开始

```bash
python3 -m http.server 4173
```

访问 <http://127.0.0.1:4173/>。受浏览器自动播放策略限制，首次点击“启动声场”后才会启用音频。

## 文档导航

- [开发手册](docs/DEVELOPMENT.md)：开发环境、代码约定、调试和发布检查
- [架构说明](docs/ARCHITECTURE.md)：渲染、音频、状态与事件流
- [视觉系统](docs/VISUAL-SYSTEM.md)：设计原则、空间层级、颜色和动效规范
- [变更记录](CHANGELOG.md)：版本演进与重要改动

## 项目结构

```text
neon-pulse/
├── index.html              # 语义结构与控制界面
├── styles.css              # 视觉系统、响应式和动效降级
├── app.js                  # Canvas、Web Audio 与交互状态
├── docs/
│   ├── ARCHITECTURE.md
│   ├── DEVELOPMENT.md
│   └── VISUAL-SYSTEM.md
└── CHANGELOG.md
```

## 浏览器支持

面向支持 Canvas 2D、Web Audio API、CSS `color-mix()` 与 `backdrop-filter` 的现代浏览器。建议使用最新版 Chrome、Edge、Safari 或 Firefox。

## License

当前仓库未声明开源许可证；未经仓库所有者许可，请勿将代码作为开源项目再分发。
