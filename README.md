<p align="center">
  <img src="https://img.shields.io/badge/version-1.0.0-6366f1?style=for-the-badge" alt="Version"/>
  <img src="https://img.shields.io/badge/license-MIT-green?style=for-the-badge" alt="License"/>
  <img src="https://img.shields.io/badge/zero_dependencies-✓-success?style=for-the-badge" alt="Zero Dependencies"/>
  <img src="https://img.shields.io/badge/PWA-Offline_Capable-blue?style=for-the-badge" alt="PWA"/>
  <img src="https://img.shields.io/badge/Web_Audio_API-Native-orange?style=for-the-badge" alt="Web Audio"/>
</p>

<h1 align="center">🎵 HarmonicGrid</h1>

<p align="center">
  <strong>Geometric Music Theory Interactive Browser DAW</strong><br/>
  几何化音乐理论交互式浏览器数字音频工作站
</p>

<p align="center">
  <a href="#-简体中文">简体中文</a> ·
  <a href="#-繁體中文">繁體中文</a> ·
  <a href="#-english">English</a>
</p>

<p align="center">
  <img src="https://img.shields.io/badge/🌐_打开在线演示-6366f1?style=flat-square&logo=data:image/svg+xml;base64,PHN2ZyB4bWxucz0iaHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmciIHdpZHRoPSIxNiIgaGVpZ2h0PSIxNiIgdmlld0JveD0iMCAwIDI0IDI0IiBmaWxsPSJub25lIiBzdHJva2U9IndoaXRlIiBzdHJva2Utd2lkdGg9IjIiIHN0cm9rZS1saW5lY2FwPSJyb3VuZCIgc3Ryb2tlLWxpbmVqb2luPSJyb3VuZCI+PHBhdGggZD0iTTIgMTJoMjAiPjwvcGF0aD48cGF0aCBkPSJNMiAxMmwxMC0xMCAxMCAxMCI+PC9wYXRoPjwvc3ZnPg==" alt="Demo"/>
  <a href="https://gitstq.github.io/HarmonicGrid/">Open Live Demo</a>
</p>

---

## 🎉 简体中文

### 📖 项目介绍

**HarmonicGrid** 是一款基于 **Tonnetz（音调网格）** 理论的交互式浏览器数字音频工作站（DAW）。它将抽象的音乐理论转化为直观的几何可视化，让你通过点击六边形网格来探索和弦、构建进行、创作旋律。

**解决的痛点：**
- 🎹 传统音乐理论学习曲线陡峭，乐理概念抽象难懂
- 🔄 和弦进行创作依赖死记硬背，缺乏直觉性理解
- 🖥️ 现有DAW软件体积庞大、安装复杂、价格昂贵
- 📱 创作灵感冒出来时，无法随时随地快速记录

**自研差异化亮点：**
- 🎯 **零依赖**：纯HTML/CSS/JavaScript，无需安装任何构建工具
- 🔷 **Tonnetz六边形网格**：将音程关系映射到二维几何空间，用视觉直觉理解音乐
- 🤖 **智能和弦引擎**：内置10+种流行/爵士和弦进行，自动推荐下一和弦
- 🎨 **实时音频可视化**：频谱分析与波形显示
- 📱 **PWA离线支持**：安装到桌面后完全离线可用
- 🎵 **MIDI/WAV导出**：一键导出标准MIDI文件和WAV音频

### ✨ 核心特性

| 特性 | 描述 |
|------|------|
| 🔷 **Tonnetz六边形网格** | 水平轴=纯五度，垂直轴=大三度，12个音级完整覆盖 |
| 🔄 **Neo-Riemannian变换** | P（平行）、R（关系）、L（导音）三种经典变换 |
| 🎹 **16步序列器** | 4轨道（Bass/Chord/Melody/Perc），支持Mute/Solo |
| 🎵 **多波形合成器** | 正弦波、方波、锯齿波、三角波，ADSR包络控制 |
| 🤖 **和弦进行引擎** | 10+流行进行 + 8种爵士进行，智能推荐 |
| 🎚️ **音频效果器** | 混响、低通滤波器、动态压缩 |
| 📊 **实时可视化** | 频谱分析器 + 波形显示 |
| 🎼 **15种音阶** | 大调、小调、布鲁斯、全音、减音阶、五声音阶等 |
| 💾 **MIDI导出** | 标准MIDI Format 0/1文件导出 |
| 🔊 **WAV导出** | 44100Hz 16-bit PCM离线渲染导出 |
| 📱 **PWA离线** | Service Worker缓存，完全离线可用 |
| ⌨️ **键盘快捷键** | Space=播放，Esc=停止，P/R/L=变换 |

### 🚀 快速开始

**无需安装！** 直接在浏览器中打开 `index.html` 即可运行。

```bash
# 方式一：直接打开
双击 index.html 文件

# 方式二：本地服务器（推荐，支持PWA）
cd HarmonicGrid
python3 -m http.server 8080
# 浏览器访问 http://localhost:8080

# 方式三：Node.js
npx serve .

# 方式四：在线演示
# 访问 https://gitstq.github.io/HarmonicGrid/
```

**环境要求：**
- 现代浏览器（Chrome 80+、Firefox 78+、Safari 14+、Edge 80+）
- 无需Node.js、无需npm、无需任何构建工具

### 📖 详细使用指南

#### Tonnetz网格操作
1. **点击六边形** → 播放对应音符并选中
2. **多选音符** → 自动识别和弦类型（大三、小三、属七等）
3. **P/R/L按钮** → 对选中和弦执行Neo-Riemannian变换
4. **鼠标滚轮** → 缩放网格
5. **双击六边形** → 播放音符

#### 序列器操作
1. **点击网格格子** → 切换音符开/关
2. **M/S按钮** → 静音/独奏对应轨道
3. **BPM滑块** → 调节速度（40-240 BPM）
4. **Swing滑块** → 添加摇摆感（0-100%）

#### 和弦进行
1. 在右侧面板选择调性和音阶
2. 从「Chord Progressions」下拉菜单选择预设进行
3. 和弦自动填入序列器的Chord轨道

#### 导出
- **Export MIDI** → 下载标准.midi文件，可在任何DAW中打开
- **Export WAV** → 离线渲染当前序列为WAV音频文件

### 💡 设计思路与迭代规划

**设计理念：** 音乐理论本质上是数学与几何的关系。Tonnetz将音程映射到二维空间，让「听起来好听」变成「看起来和谐」。HarmonicGrid的目标是让每个人都能通过视觉直觉理解音乐。

**技术选型：**
- **纯原生JS**：零依赖意味着永不失效、加载极快、无安全风险
- **Web Audio API**：浏览器原生音频处理，延迟低、性能好
- **Canvas API**：高性能2D渲染，适合六边形网格和可视化
- **PWA**：离线优先设计，随时随地创作

**后续迭代计划：**
- [ ] MIDI输入/输出支持（外部键盘）
- [ ] 更多合成器波形（FM合成、噪声）
- [ ] 音阶叠加显示（同时查看多个音阶）
- [ ] 和弦进行路径动画
- [ ] 社区分享功能（导出/导入项目文件）
- [ ] 移动端触控优化

### 📦 部署指南

**静态部署（推荐）：**
项目是纯静态文件，可部署到任何静态托管服务：

```bash
# GitHub Pages
git push origin main
# Settings → Pages → Source: main branch

# Vercel
npx vercel

# Netlify
# 拖拽项目文件夹到 Netlify Drop

# 任何Nginx/Apache服务器
# 将所有文件复制到web根目录
```

### 🤝 贡献指南

欢迎贡献！请遵循以下规范：

1. Fork本仓库
2. 创建功能分支：`git checkout -b feat/your-feature`
3. 提交更改：`git commit -m "feat: 添加你的功能"`
4. 推送分支：`git push origin feat/your-feature`
5. 提交Pull Request

**提交规范：**
- `feat:` 新功能
- `fix:` 修复问题
- `docs:` 文档更新
- `style:` 代码格式
- `refactor:` 代码重构
- `perf:` 性能优化

### 📄 开源协议

本项目基于 [MIT License](LICENSE) 开源。

---

## 🎉 繁體中文

### 📖 專案介紹

**HarmonicGrid** 是一款基於 **Tonnetz（音調網格）** 理論的互動式瀏覽器數位音訊工作站（DAW）。它將抽象的音樂理論轉化為直觀的幾何視覺化，讓你透過點擊六邊形網格來探索和弦、建構進行、創作旋律。

**解決的痛點：**
- 🎹 傳統音樂理論學習曲線陡峭，樂理概念抽象難懂
- 🔄 和弦進行創作依賴死記硬背，缺乏直覺性理解
- 🖥️ 現有DAW軟體體積龐大、安裝複雜、價格昂貴
- 📱 創作靈感冒出來時，無法隨時隨地快速記錄

**自研差異化亮點：**
- 🎯 **零依賴**：純HTML/CSS/JavaScript，無需安裝任何建置工具
- 🔷 **Tonnetz六邊形網格**：將音程關係對應到二維幾何空間，用視覺直覺理解音樂
- 🤖 **智慧和弦引擎**：內建10+種流行/爵士和弦進行，自動推薦下一和弦
- 🎨 **即時音訊視覺化**：頻譜分析與波形顯示
- 📱 **PWA離線支援**：安裝到桌面後完全離線可用
- 🎵 **MIDI/WAV匯出**：一鍵匯出標準MIDI檔案和WAV音訊

### ✨ 核心特性

| 特性 | 描述 |
|------|------|
| 🔷 **Tonnetz六邊形網格** | 水平軸=純五度，垂直軸=大三度，12個音級完整覆蓋 |
| 🔄 **Neo-Riemannian變換** | P（平行）、R（關係）、L（導音）三種經典變換 |
| 🎹 **16步序列器** | 4軌道（Bass/Chord/Melody/Perc），支援Mute/Solo |
| 🎵 **多波形合成器** | 正弦波、方波、鋸齒波、三角波，ADSR包絡控制 |
| 🤖 **和弦進行引擎** | 10+流行進行 + 8種爵士進行，智慧推薦 |
| 🎚️ **音訊效果器** | 混響、低通濾波器、動態壓縮 |
| 📊 **即時視覺化** | 頻譜分析器 + 波形顯示 |
| 🎼 **15種音階** | 大調、小調、藍調、全音、減音階、五聲音階等 |
| 💾 **MIDI匯出** | 標準MIDI Format 0/1檔案匯出 |
| 🔊 **WAV匯出** | 44100Hz 16-bit PCM離線渲染匯出 |
| 📱 **PWA離線** | Service Worker快取，完全離線可用 |
| ⌨️ **鍵盤快捷鍵** | Space=播放，Esc=停止，P/R/L=變換 |

### 🚀 快速開始

**無需安裝！** 直接在瀏覽器中開啟 `index.html` 即可執行。

```bash
# 方式一：直接開啟
雙擊 index.html 檔案

# 方式二：本地伺服器（推薦，支援PWA）
cd HarmonicGrid
python3 -m http.server 8080
# 瀏覽器造訪 http://localhost:8080

# 方式三：Node.js
npx serve .

# 方式四：線上演示
# 造訪 https://gitstq.github.io/HarmonicGrid/
```

**環境要求：**
- 現代瀏覽器（Chrome 80+、Firefox 78+、Safari 14+、Edge 80+）
- 無需Node.js、無需npm、無需任何建置工具

### 📖 詳細使用指南

#### Tonnetz網格操作
1. **點擊六邊形** → 播放對應音符並選取
2. **多選音符** → 自動識別和弦類型（大三、小三、屬七等）
3. **P/R/L按鈕** → 對選取和弦執行Neo-Riemannian變換
4. **滑鼠滾輪** → 縮放網格
5. **雙擊六邊形** → 播放音符

#### 序列器操作
1. **點擊網格格子** → 切換音符開/關
2. **M/S按鈕** → 靜音/獨奏對應軌道
3. **BPM滑桿** → 調節速度（40-240 BPM）
4. **Swing滑桿** → 新增搖擺感（0-100%）

#### 和弦進行
1. 在右側面板選擇調性和音階
2. 從「Chord Progressions」下拉選單選擇預設進行
3. 和弦自動填入序列器的Chord軌道

#### 匯出
- **Export MIDI** → 下載標準.midi檔案，可在任何DAW中開啟
- **Export WAV** → 離線渲染當前序列為WAV音訊檔案

### 💡 設計思路與迭代規劃

**設計理念：** 音樂理論本質上是數學與幾何的關係。Tonnetz將音程對應到二維空間，讓「聽起來好听」變成「看起來和諧」。HarmonicGrid的目標是讓每個人都能透過視覺直覺理解音樂。

**技術選型：**
- **純原生JS**：零依賴意味著永不失效、載入極快、無安全風險
- **Web Audio API**：瀏覽器原生音訊處理，延遲低、效能好
- **Canvas API**：高效能2D渲染，適合六邊形網格和視覺化
- **PWA**：離線優先設計，隨時隨地創作

**後續迭代計畫：**
- [ ] MIDI輸入/輸出支援（外部鍵盤）
- [ ] 更多合成器波形（FM合成、雜訊）
- [ ] 音階疊加顯示（同時查看多個音階）
- [ ] 和弦進行路徑動畫
- [ ] 社群分享功能（匯出/匯入專案檔案）
- [ ] 行動端觸控優化

### 📦 部署指南

**靜態部署（推薦）：**
專案是純靜態檔案，可部署到任何靜態託管服務：

```bash
# GitHub Pages
git push origin main
# Settings → Pages → Source: main branch

# Vercel
npx vercel

# Netlify
# 拖拽專案資料夾到 Netlify Drop

# 任何Nginx/Apache伺服器
# 將所有檔案複製到web根目錄
```

### 🤝 貢獻指南

歡迎貢獻！請遵循以下規範：

1. Fork本倉庫
2. 建立功能分支：`git checkout -b feat/your-feature`
3. 提交變更：`git commit -m "feat: 新增你的功能"`
4. 推送分支：`git push origin feat/your-feature`
5. 提交Pull Request

**提交規範：**
- `feat:` 新功能
- `fix:` 修復問題
- `docs:` 文件更新
- `style:` 程式碼格式
- `refactor:` 程式碼重構
- `perf:` 效能優化

### 📄 開源協議

本專案基於 [MIT License](LICENSE) 開源。

---

## 🎉 English

### 📖 Introduction

**HarmonicGrid** is an interactive browser-based Digital Audio Workstation (DAW) built on **Tonnetz (tone grid)** theory. It transforms abstract music theory into intuitive geometric visualization, letting you explore chords, build progressions, and compose melodies by clicking on a hexagonal grid.

**Pain Points Solved:**
- 🎹 Traditional music theory has a steep learning curve with abstract concepts
- 🔄 Chord progression creation relies on memorization, lacking intuitive understanding
- 🖥️ Existing DAWs are bloated, complex to install, and expensive
- 📱 Can't quickly capture inspiration when it strikes

**Unique Differentiators:**
- 🎯 **Zero Dependencies**: Pure HTML/CSS/JavaScript, no build tools needed
- 🔷 **Tonnetz Hexagonal Grid**: Maps interval relationships to 2D geometric space
- 🤖 **Smart Chord Engine**: 10+ pop/jazz progressions with auto-recommendation
- 🎨 **Real-time Audio Visualization**: Spectrum analyzer + waveform display
- 📱 **PWA Offline Support**: Fully functional offline after installation
- 🎵 **MIDI/WAV Export**: One-click export of standard MIDI and WAV files

### ✨ Core Features

| Feature | Description |
|---------|-------------|
| 🔷 **Tonnetz Hexagonal Grid** | Horizontal axis = perfect fifth, vertical axis = major third, all 12 pitch classes |
| 🔄 **Neo-Riemannian Transformations** | P (Parallel), R (Relative), L (Leading-tone) classical transformations |
| 🎹 **16-Step Sequencer** | 4 tracks (Bass/Chord/Melody/Perc) with Mute/Solo |
| 🎵 **Multi-Waveform Synthesizer** | Sine, Square, Sawtooth, Triangle with ADSR envelope |
| 🤖 **Chord Progression Engine** | 10+ pop progressions + 8 jazz progressions, smart suggestions |
| 🎚️ **Audio Effects** | Reverb, Low-pass filter, Dynamic compression |
| 📊 **Real-time Visualization** | Spectrum analyzer + waveform display |
| 🎼 **15 Scales** | Major, Minor, Blues, Whole Tone, Diminished, Pentatonic, etc. |
| 💾 **MIDI Export** | Standard MIDI Format 0/1 file export |
| 🔊 **WAV Export** | 44100Hz 16-bit PCM offline rendering export |
| 📱 **PWA Offline** | Service Worker caching, fully offline capable |
| ⌨️ **Keyboard Shortcuts** | Space=Play, Esc=Stop, P/R/L=Transforms |

### 🚀 Quick Start

**No installation required!** Simply open `index.html` in your browser.

```bash
# Method 1: Direct open
Double-click index.html

# Method 2: Local server (recommended, enables PWA)
cd HarmonicGrid
python3 -m http.server 8080
# Visit http://localhost:8080

# Method 3: Node.js
npx serve .

# Method 4: Live Demo
# Visit https://gitstq.github.io/HarmonicGrid/
```

**Requirements:**
- Modern browser (Chrome 80+, Firefox 78+, Safari 14+, Edge 80+)
- No Node.js, no npm, no build tools required

### 📖 Detailed Usage Guide

#### Tonnetz Grid Operations
1. **Click a hexagon** → Play the note and select it
2. **Select multiple notes** → Auto-detect chord type (Major, Minor, Dominant 7th, etc.)
3. **P/R/L buttons** → Apply Neo-Riemannian transformations to selected chord
4. **Mouse scroll** → Zoom in/out of the grid
5. **Double-click** → Play the note

#### Sequencer Operations
1. **Click grid cells** → Toggle notes on/off
2. **M/S buttons** → Mute/Solo corresponding tracks
3. **BPM slider** → Adjust tempo (40-240 BPM)
4. **Swing slider** → Add swing feel (0-100%)

#### Chord Progressions
1. Select key and scale in the right panel
2. Choose a preset progression from the "Chord Progressions" dropdown
3. Chords are automatically filled into the Chord track

#### Export
- **Export MIDI** → Download standard .midi file, openable in any DAW
- **Export WAV** → Offline render current sequence as WAV audio file

### 💡 Design Philosophy & Roadmap

**Design Philosophy:** Music theory is fundamentally mathematical and geometric. Tonnetz maps intervals to 2D space, turning "sounds good" into "looks harmonious." HarmonicGrid's goal is to let everyone understand music through visual intuition.

**Tech Stack Choices:**
- **Vanilla JS**: Zero dependencies means it never breaks, loads instantly, and has no security risks
- **Web Audio API**: Native browser audio processing with low latency and great performance
- **Canvas API**: High-performance 2D rendering, perfect for hexagonal grids and visualization
- **PWA**: Offline-first design for creating music anytime, anywhere

**Roadmap:**
- [ ] MIDI input/output support (external keyboards)
- [ ] Additional synth waveforms (FM synthesis, noise)
- [ ] Scale overlay display (view multiple scales simultaneously)
- [ ] Chord progression path animations
- [ ] Community sharing (export/import project files)
- [ ] Mobile touch optimization

### 📦 Deployment Guide

**Static Deployment (Recommended):**
This is a pure static project, deployable to any static hosting service:

```bash
# GitHub Pages
git push origin main
# Settings → Pages → Source: main branch

# Vercel
npx vercel

# Netlify
# Drag and drop the project folder to Netlify Drop

# Any Nginx/Apache server
# Copy all files to the web root directory
```

### 🤝 Contributing

Contributions are welcome! Please follow these guidelines:

1. Fork this repository
2. Create a feature branch: `git checkout -b feat/your-feature`
3. Commit your changes: `git commit -m "feat: add your feature"`
4. Push the branch: `git push origin feat/your-feature`
5. Submit a Pull Request

**Commit Convention:**
- `feat:` New feature
- `fix:` Bug fix
- `docs:` Documentation update
- `style:` Code formatting
- `refactor:` Code refactoring
- `perf:` Performance optimization

### 📄 License

This project is licensed under the [MIT License](LICENSE).

---

<p align="center">
  Made with 🎵 by <a href="https://github.com/gitstq">gitstq</a>
</p>
