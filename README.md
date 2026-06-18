# opensquilla-zh

OpenSquilla Web UI 简体中文运行时翻译器（zh-CN runtime translator）。

## 原理

OpenSquilla Gateway 的 Web UI 所有可见文本都在前端 JS 模板里。本项目**不修改 OpenSquilla 任何源文件**——只通过一个 100KB 的 `zh-CN.js` 注入到 `index.html` 末尾，运行时扫描 DOM 文本节点 + 监听 MutationObserver，按 DICT 词典做翻译。配合少量 block overlay 处理卡片 / 对话框 / 长句等结构化内容。

## 文件

| 文件 | 作用 |
|---|---|
| `zh-CN.js` | 翻译器本体（含 DICT ~1320 条 + 6 个 block overlay） |
| `zh-CN-apply.sh` | 部署脚本：把 `zh-CN.js` 复制到 OpenSquilla 包目录，并改 `templates/index.html` 加 `<script>` 引用 |

## 安装（3 步）

```bash
# 1. 复制文件到 ~/.opensquilla/
mkdir -p ~/.opensquilla
cp zh-CN.js zh-CN-apply.sh ~/.opensquilla/

# 2. 跑 apply 脚本（首次会自动修改 index.html 加 <script>）
bash ~/.opensquilla/zh-CN-apply.sh

# 3. 启动 / 重启 OpenSquilla gateway
opensquilla gateway restart --config ~/.opensquilla/config.toml
```

打开 `http://127.0.0.1:18791/control/`，所有 UI chrome（侧栏导航、按钮、状态瓦片、对话框标题、状态 chip、命令标签）应已翻译为中文。

## 升级 OpenSquilla 后

每次 `opensquilla` 升级，`templates/index.html` 会被覆盖、`static/js/zh-CN.js` 会被覆盖。**重新跑一次 apply 即可**：

```bash
bash ~/.opensquilla/zh-CN-apply.sh
```

apply 脚本会：
- 检测 `index.html` 是否还有 `zh-CN.js` 引用 → 没有就重新注入
- **总是**复制最新的 `zh-CN.js` 到包目录（增量同步）

## 调试模式

URL 加 `?zh-debug=1`（或 `localStorage.setItem('zh-debug', '1')`）启用调试层：

- 未命中 DICT 的 textNode 父元素会有红框标记（`data-zh-miss="1"`）
- 右上角 banner 实时显示 miss 计数 + DICT 词条总数
- 浏览器 console 输出按 selector 分组的 miss 报告
- `window.__OSQ_ZH_STATS__` 暴露给 Playwright / devtools 抓取

## 添加新翻译

1. 加 DICT 条目：编辑 `zh-CN.js`，在 `DICT = Object.freeze({...})` 里加一行 `'English string': '中文翻译'`
2. 长句 / 含内联 `<code>` 的句子 / 卡片对话框等结构化内容：在 `BLOCK_OVERLAIDS` 数组里加一项（参考已有 6 个 overlay 的写法）
3. 不要翻的内容（用户写的 skill 描述、子技能名、触发词等）：在 `SKIP_SELECTOR` 的 USER_CONTENT 区加 selector
4. `bash ~/.opensquilla/zh-CN-apply.sh` 重新部署

## 已知限制

- **后端生成的英文句子**（如 doctor 报告的 finding 标题 "Sandbox posture is bypass"）只能做 DICT substring-replace 局部翻译，"is" 等连词可能残留
- **`<b>` / `<strong>` 里的纯数字 / 版本号 / UUID** 自动跳过翻译（内容豁免），但其他用法会被翻
- **OpenSquilla 升级改 class 名** 会让 block overlay 失效，需手动更新 selector

## License

MIT
