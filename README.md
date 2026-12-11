# Lexiroom · 把英语放进生活

[![CI](https://github.com/Zhao-YB/lexiroom/actions/workflows/ci.yml/badge.svg)](https://github.com/Zhao-YB/lexiroom/actions/workflows/ci.yml)
[![License: MIT](https://img.shields.io/badge/License-MIT-green.svg)](LICENSE)

**Learn English in a room you can explore.** 一个可探索的 3D 英语学习空间：把单词与身边的物品、动作和位置联系起来。

[在线体验](https://lexiroom-english-space-zhao.limitlessazure64.chatgpt.site/) · [更新日志](CHANGELOG.md) · [参与开发](CONTRIBUTING.md) · [反馈问题](https://github.com/Zhao-YB/lexiroom/issues)

## 可以做什么

- 探索三维客厅：拖动环顾、滚轮缩放、WASD 移动视角。
- 悬停或点击物品，查看英文、中文、音标和例句，播放系统英语发音。
- 体验开关灯、开关门、拿起杯子、翻开书等动作。
- 自定义词条：将名词、动词或短语绑定到现有物体，随时编辑和删除。
- 找物挑战、已掌握标记、词库搜索、JSON 导入导出。
- 浏览器本地保存词库和进度，无需账号或后端数据库。

当前版本为 **v0.3.1 交互原型**，包含朋友的客厅、自助洗衣房、花园婚礼等八个空间，保留 29 个公共默认词条。画面采用材质、光影和圆角家具，偏写实插画风格；暂不支持上传模型、多人协作或云同步。

### 《老友记》情境词组

| 词条 | 学习场景 | 可体验的画面或动作 |
| --- | --- | --- |
| altar | 花园婚礼 | 沿花径走近婚礼圣坛，理解 at the altar |
| madcap | 朋友的客厅 | 人物突然蹦跳、挥手，呈现胡闹而夸张的舞步 |
| nibbley / nibble | 朋友的客厅 | 饼干出现小缺口，联想小口啃食 |
| detergent | 自助洗衣房 | 把洗衣液倒入洗衣机，滚筒开始转动 |
| crooked | 朋友的客厅 | 观察挂歪的画，再摆正，对比 crooked 与 straight |

`nibbley` 保留用户截图中的对白拼写，并在词条内标明为口语化构词；另附常用动词 `nibble`。`madcap` 采用古怪疯狂、胡闹的含义。用户提供的原句收在词条的可展开面板中。

词义参考：[madcap](https://dictionary.cambridge.org/us/dictionary/english/madcap)、[nibble](https://dictionary.cambridge.org/us/dictionary/english/nibble)、[crooked](https://www.oxfordlearnersdictionaries.co.uk/definition/english/crooked)。场景例句由本项目编写。

## 本地运行

安装 Node.js 22 或更新版本，然后执行：

```bash
git clone https://github.com/Zhao-YB/lexiroom.git
cd lexiroom
npm start
```

打开 **http://localhost:8790**。没有额外 npm 依赖，无需先执行 `npm install`。Windows 用户也可双击 `启动原型.cmd`。

需要支持 WebGL 的现代浏览器，并开启硬件加速。英语朗读使用浏览器 Speech Synthesis，实际声音取决于系统安装的英语语音。

## 自定义词库

1. 点击右上角「添加词条」，选择要绑定的物体。
2. 填写英文、中文和词性，可以补充音标与双语例句。
3. 保存后，点击对应物体即可找到新词；同一物体可以绑定多个词。
4. 在「词库」中导出 JSON 备份，也可以将备份导入另一个浏览器。导入会合并词条。

数据存储在当前域名、当前浏览器的 `localStorage`，键名为 `lexiroom-v1`。换浏览器、换站点或清除站点数据前，请先导出。Git 只管理代码和默认词条，不包含你的个人词库。v0.1.0 的旧词库会自动补上本次新增词，保留已有编辑和进度；之后删除的新词不会在刷新时复活。

## 项目结构

```text
dist/
  index.html          页面与表单
  style.css           界面及响应式布局
  room.js             Three.js 场景、模型、镜头、拾取和动作
  app.js              兼容入口
  experience.js       场景切换、词条编辑、挑战、本地存储
  vocabulary.js       场景目录、默认词库及升级逻辑
  scenes.css          多场景界面与词条情境面板
  vendor/             固定版本 Three.js 及其许可证
scripts/smoke.mjs     静态站点 HTTP 冒烟检查
serve.mjs             本地静态服务器（仅监听 127.0.0.1）
.github/workflows/    GitHub Actions 自动检查
```

直接修改 `dist/vocabulary.js` 中的 `SEED_WORDS` 可以调整默认词库；新增物体要同步更新 `OBJECTS`，并在 `dist/room.js` 调用 `register()`。增加默认词时为词条设置新的 `introduced` 版本，同时递增 `CATALOG_VERSION`，即可补充到旧词库而不覆盖已有数据。

## 检查与部署

```bash
npm run check
npm test
```

GitHub Actions 在提交和 Pull Request 时自动检查 JavaScript 语法，并验证本地服务器能返回页面和全部关键静态资源；这些检查不代替浏览器中的 3D 画面验证。

这是无需构建的静态应用。部署时将 **`dist/` 设置为站点根目录**，即可放到静态托管服务上。直接双击 HTML 文件无法可靠加载 ES 模块，请使用 HTTP 服务。

现有在线体验使用 Sites 托管。`.openai/hosting.json` 是当前站点的本地绑定配置，不随公开版本维护；复用项目时使用自己的托管配置。GitHub 提交不会自动更新现有在线体验。

## 版本管理

`main` 为主分支，功能修改使用独立分支和 Pull Request；版本以 Git 标签记录。当前版本为 `v0.3.1`，变化记录在 [CHANGELOG.md](CHANGELOG.md)。具体操作见 [贡献说明](CONTRIBUTING.md)。

## 开源许可与第三方资源

项目代码以 [MIT License](LICENSE) 开源，可以复制、修改和再分发。Three.js 固定为 0.160.0，遵循其独立的 [MIT 许可证](dist/vendor/LICENSE.txt)。

DM Sans 和 Manrope 由 Google Fonts 在线提供，使用 SIL Open Font License；字体未打包在仓库中。离线时自动回退到系统字体，其余核心资源均随代码提供。

### 本地生词本

在「词库」选择「导入生词本」，支持带有“生词、中文释义、音标、例句、课程”列的 XLSX 文件，或 Lexiroom 导出的 JSON。XLSX 在浏览器中直接解压和读取，按词义分配到场景；词条仅写入当前浏览器的 localStorage，不通过网络上传，也不打包进网站或仓库。保留同词不同义与既有学习进度。换浏览器时可自行导出备份。

### 本机默认生词本

本地运行会自动读取项目上一级目录的 `句乐部生词本.xlsx`，每次打开都重新读取并合并，保留现有词条和掌握进度。可用 `LEXIROOM_WORDBOOK` 环境变量指定其他文件。双击「启动原型.cmd」会先启动服务再打开浏览器，无需手工导入。服务只监听本机，并拒绝外站读取。公开托管版不会尝试读取本机文件，也不包含该生词本。
