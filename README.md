# 拼写星球 · TypeWorld

纯前端的手机拼音盲打训练场，无需任何后端服务。

在线访问：<https://eathoublu.github.io/TypeWorld/>

## 本地开发

```bash
npm install
npm run dev
```

## 构建与测试

```bash
npm run typecheck
npm run lint
npm test
npm run build
```

## 目录说明

- `src/`：应用源码（TypeScript + Vite）
- `public/wordbanks/it.json`：静态内置词库资源，运行时由前端直接加载
- `.github/workflows/deploy.yml`：推送 `main` 分支后自动构建并部署到 GitHub Pages

## 自定义词库

在页面中导入即可，支持两种格式：

- 文本：每行 `汉字 拼音`（ü 写作 `v`），以 `#` 或 `//` 开头的行为注释
- JSON：`[{ "word": "编程", "pinyin": "bian cheng" }]`
