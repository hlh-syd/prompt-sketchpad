# prompt-sketchpad
一个基于 **Electron + React + TypeScript** 的提示词工作台，以解决日常工作使用AI编程时提示词编辑工具的问题；提供纸感（Crayon）风格 UI、顶栏快捷操作、模板插入、AI 优化、日历事项与缩小态悬浮球等功能。

## 功能亮点

- **编辑工作台**：支持 `TXT / MD` 双格式编辑与切换。
- **AI 优化**：支持阿里云百炼 / Dify，将草稿优化为可直接使用的提示词。
- **模板系统**：顶栏模板入口，支持选择并插入模板内容。
- **框架模板**：可在“框架”对话框中快速插入结构化提示词框架。
- **日历与今日事项**：内置任务记录与完成状态统计。
- **缩小态悬浮球**：最小化后保留会话状态与计时。
- **主题支持**：浅色 / 深色主题切换，统一图标与交互风格。

---

## 技术栈

- **Desktop**: Electron
- **Frontend**: React 18
- **Build**: electron-vite
- **Language**: TypeScript
- **Packaging**: electron-builder

---

## 本地开发

### 1) 安装依赖

```bash
npm install
```

### 2) 启动开发模式

```bash
npm run dev
```

### 3) 构建

```bash
npm run build
```

### 4) 打包 Windows 版本

```bash
npm run build:win
```

---

## 常用脚本

- `npm run dev`：启动开发环境
- `npm run build`：构建应用
- `npm run preview`：预览构建结果
- `npm run build:unpack`：生成解包目录
- `npm run build:win`：构建 Windows 安装包

---

## 目录结构（核心）

```text
src/
  main/                 # Electron 主进程
  preload/              # Preload 桥接
  renderer/
    src/
      components/       # UI 组件（topbar/sidebar/modules/crayon 等）
      contexts/         # 全局状态
      utils/            # 工具函数（含 aiOptimize）
template.yml            # AI 工作流模板（百炼）
```

---

## AI 工作流说明

项目内置 `template.yml`，用于提示词优化工作流配置。  
若你使用阿里云百炼，请在控制台导入并发布该工作流，保证入参与输出与客户端一致。

- 输入关键字段：`content`
- 输出：优化后的正文文本（非 JSON）

---

## 安全建议

- 发布到 GitHub 前，请检查并移除敏感信息（如 API Key、私有配置）。
- 建议将密钥放在本地配置或环境变量中，不要直接提交到仓库。

---

## License

MIT


