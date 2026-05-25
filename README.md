# Daily Memo Studio

一个采访式 Blog 初稿生成工具。流程是：

1. 从欢迎页了解每日记录的价值、常见痛点和产品流程。
2. 回答“今天想表达点什么？”，再根据动态追问补充素材。
3. 采访环节支持文字输入，也支持浏览器语音输入。
4. 用户认为足够时结束采访，选择文章文风。
5. 生成可编辑的 Markdown 初稿，并支持复制或下载。

本项目是纯前端页面，不需要安装依赖。可以直接打开 `index.html`，也可以在本目录启动本地预览服务后访问页面。

## 发布成公开网页

这个项目可以直接部署到静态网站平台。推荐三种方式：

### GitHub Pages

1. 新建一个 GitHub 仓库。
2. 把本目录所有文件提交到仓库的 `main` 分支。
3. 在 GitHub 仓库里进入 `Settings` → `Pages`。
4. Source 选择 `Deploy from a branch`。
5. Branch 选择 `main`，文件夹选择 `/ (root)`。
6. 保存后 GitHub 会自动发布网站。

发布成功后，GitHub 会给你一个类似这样的公开地址：

```text
https://你的用户名.github.io/仓库名/
```

### Netlify

1. 登录 Netlify。
2. 选择 `Add new site`。
3. 可以连接 GitHub 仓库，也可以直接拖拽整个项目文件夹。
4. 发布目录保持为当前根目录即可。

项目里已经包含 `netlify.toml`，Netlify 会自动识别这是一个静态网站。

### Vercel

1. 登录 Vercel。
2. 选择 `Add New Project`。
3. 导入这个项目所在的 Git 仓库。
4. Framework Preset 选择 `Other`，Build Command 留空，Output Directory 留空或使用根目录。

项目里已经包含 `vercel.json`，可以直接作为静态网站发布。

注意：语音输入在公开网页上通常需要 HTTPS。以上平台发布出来的地址默认都是 HTTPS。

## 微信小程序版本

`wechat-miniprogram/` 目录是原生微信小程序版本，可以用微信开发者工具导入。

语音输入说明：

- 小程序已配置麦克风权限说明。
- 采访页会优先调用微信同声传译插件 `WechatSI` 做语音转文字。
- 如果插件未在小程序后台开通或开发者工具没有加载成功，会退回到录音提示状态，不会影响文字输入。
- 发布前需要把 `project.config.json` 里的 `appid` 替换成你自己的小程序 AppID，并在微信小程序后台添加同声传译插件。
