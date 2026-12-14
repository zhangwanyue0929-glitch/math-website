# 算经千年

中国古代数学文化数字博物馆。题目是「基于 HTML5 + Node.js 的中国古代数学文化数字博物馆设计与实现」。

仓库里同时有两套跑法：

- 只有网页文件时，用浏览器或 GitHub Pages 打开，展陈、算盘和益智体验仍能使用。
- 本机有 Node.js 和 MySQL 8 之后，注册登录、留言、调查、收藏和后台修改才可用。平时不必按下面的分步命令来，双击「启动.bat」即可。

## 六馆预览

解压后用浏览器打开 `tools/preview.html`，可切换电脑与手机宽度。每一栏均引用实际展馆页面，点击“单独打开”可查看原尺寸并操作。首页仍为 `index.html`。预览是独立的设计对照工具，不进入网站导航。

## 一键运行

给 Windows 10 或 11 用。数据库仍然是 MySQL 8，没有改成别的库。

1. 把整个压缩包**解压到一个文件夹**。文件夹名字里可以有中文或空格，例如 `math-website-main`。不要在压缩包窗口里直接双击 `index.html`，那样图片和短片经常打不开。
2. 安装 [Node.js 18](https://nodejs.org/zh-cn) 或更高版本，安装时勾选 **Add to PATH**。装好后重新打开一次资源管理器。
3. 双击解压目录里的 **`启动.bat`**。

脚本会检查 Node，准备 MySQL 8，没有 `server/.env` 就按样本生成，然后执行 `npm install`、用 `prisma db push` 按 `schema.prisma` 建表（不建影子库）、写入展项和调查题，启动网站并打开 <http://localhost:3000>。黑色窗口要留着，关掉它网站就停了。下次再双击即可，不必重新下载。

管理员用户名是 `admin`。密码不写在仓库里：第一次启动时生成，显示在黑色窗口里一次，并保存在 `server/.admin-password`。这个文件已经在 `.gitignore` 里，不要提交。邮箱是 `admin@suanjing.local`，密保问题是「本馆的馆名是什么」，答案是「算经千年」。只给本机答辩用。

MySQL 怎么准备，脚本按这个顺序处理：

- 电脑里已经有 MySQL 8，并且 `server/.env` 能连上：直接用。
- 服务已安装但 root 有密码：窗口会用中文问一次。也可以事先设置环境变量 `MYSQL_ROOT_PASSWORD`。密码记在 `server/.mysql-root`，这个文件不要提交。
- 完全没有 MySQL：从 MySQL 官网下载 8.0 免安装包到 `runtime/`（大约两百多兆，只在第一次、并且需要网络时下载），初始化一个只监听本机的数据目录。`runtime/` 不放进仓库。
- Windows 上如果免安装版提示缺少 `VCRUNTIME140.dll`，先安装 Microsoft Visual C++ 2015–2022 运行库，再双击一次。

没有把 MySQL 安装包放进仓库。MySQL 8 已经没有可以嵌进程序里的嵌入式库，官方 Windows 压缩包又太大，放进 git 以后无论克隆还是解压都会很慢。所以一键脚本优先用本机已有的 MySQL 8，没有时再下载免安装版。

常见的中文报错：

- 「没有找到 Node.js」：先安装 Node，勾选 Add to PATH，关掉窗口再双击。
- 「npm install 没有成功」：检查网络后再双击，已经下过的包会接着用。
- 「3000 端口已被别的程序占用」：关掉占用的程序，或改 `server/.env` 里的 `PORT`。

只想看静态页面、不启动数据库时，解压后用浏览器打开 `index.html`。登录、留言、调查、收藏和后台会提示需要服务器；首页、发展史、人物、典籍、算盘、益智体验和各条短片仍可使用。

macOS 或 Linux 在解压目录执行 `sh 启动.sh`，步骤和 Windows 相同。Linux 上如果还没有 MySQL，脚本会尝试用系统包安装 `mysql-server`（需要管理员权限）。

## 页面一览

一级页面 6 个，沿用原来的效果图：首页、发展史、数学家、数学经典、算盘、益智体验。

二级和业务页面继续增加，合计超过 15 个：

| 文件 | 作用 |
| --- | --- |
| `person-*.html` | 祖冲之、刘徽、杨辉、秦九韶、朱世杰、李冶 |
| `era-*.html` | 夏商周、汉代、魏晋、南北朝、宋元 |
| `classic-*.html` | 周髀算经、九章算术、海岛算经、数书九章、四元玉鉴 |
| `catalog.html` | 馆藏目录，每页 6 条 |
| `entry.html` | 后台新建、还没有静态页的展项 |
| `login.html` `register.html` `forgot.html` | 登录、注册、密保找回 |
| `profile.html` | 收藏、我的留言、浏览记录 |
| `board.html` | 留言板 |
| `survey.html` | 参观调查 |
| `admin.html` | 改展项文字和图片 |
| `admin-messages.html` | 审核留言 |
| `admin-users.html` | 用户和角色 |
| `admin-survey.html` | 调查汇总，也可改题目 |

每条展项都分成三块，不要混写：

- **史料原文**：传世文献里的句子，并写出处。书已失传、原文不宜编造时，直接说明边界。
- **现代释义**：用今天的话解释，并标明这不是古人的表述。
- **辅助演示**：算盘、益智体验、SVG 图和滑块。这些是本馆做的，不是古籍插图。

李冶没有可靠写真，专题页用印章，不放一张想象出来的画像。益智体验写明民间或称华容道，它是滑块游戏，不是算经题目。

## 目录

```text
启动.bat  启动.sh           一键检查环境、准备 MySQL 8 并打开网站
index.html 等页面          浏览器直接打开的页面
css/  js/  assets/        样式、脚本、图片和演示短片
assets/video              馆制短片的 mp4 与海报，来源见 SOURCES.md
js/content-data.js        静态底稿，GitHub Pages 用它保底
js/api.js                 探测服务器；连不上就走静态内容
tools/                    一键启动、生成页面和演示短片的脚本
server/src                Express 路由和会话
server/prisma             表结构、迁移和种子
server/uploads            后台上传的图片，数据库只存 media/文件名
server/.env.example       环境变量样本，真正的 .env 不要提交
runtime/                  一键脚本下载的 MySQL，不提交
```

前端不用 Vue、React 或其他打包框架。数学图形用 SVG，杨辉三角用页面上的数表，算盘和益智体验用页面元素。后端是 Node.js 和 Express。数据在 MySQL 8，访问用 Prisma 5.22.0。登录状态放在 MySQL 的 `sessions` 表里，不放在浏览器的 localStorage。

## 演示短片

数学家页、发展史、数学经典、典籍分册、算盘和益智体验各有一条短片。

十部馆制数学短片为无声演示，每部 24 秒，内含中文说明。视频和封面随网页发布，详见 `assets/video/SOURCES.md`。旧版工具 `tools/render-demos.js` 输出的演示与现版不同，不能用于覆盖当前影片。现有数据库请先备份再更新展项，启动脚本会按编号刷新展签内容。

## 手动分步运行

平时双击「启动.bat」即可。下面留给需要自己看每一步的时候。命令在「命令提示符」或 PowerShell 里执行。

### 1. 安装 Node.js

安装 Node.js 18 或更高版本。安装后新开一个终端，确认：

```bat
node -v
npm -v
```

### 2. 安装 MySQL 8

安装 MySQL Community Server 8.0，安装时记住 root 密码。服务要处于正在运行。用 MySQL 自带的命令行客户端，或 MySQL Workbench，执行：

```sql
CREATE DATABASE suanjing CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
CREATE USER 'suanjing'@'localhost' IDENTIFIED BY 'suanjing_local';
GRANT ALL PRIVILEGES ON suanjing.* TO 'suanjing'@'localhost';
FLUSH PRIVILEGES;
```

如果自己改了数据库密码，后面 `.env` 里的 `DATABASE_URL` 要一起改。密码中若有 `@`、`#` 等符号，放进地址前要做 URL 编码。

### 3. 配置环境变量

在项目的 `server` 目录：

```bat
cd server
copy .env.example .env
```

`.env.example` 里的口令只给本机演示。公开部署前要改 `SESSION_SECRET`、数据库密码和 `SEED_ADMIN_PASSWORD`。`.env` 已在 `.gitignore` 里，不要提交。

### 4. 安装依赖、建表、写入初始数据

仍在 `server` 目录：

```bat
npm install
npx prisma db push
npm run seed
npm start
```

`npm install` 会生成 Prisma Client。`db push` 按 `schema.prisma` 改表，不需要影子库，所以演示账号也能用。`seed` 写入展项、五道调查题，以及管理员（仅当该用户名还不存在）。管理员密码要先写在 `server/.env` 的 `SEED_ADMIN_PASSWORD`，或先双击过一次「启动.bat」。

看到「算经千年已启动： http://localhost:3000」后，用浏览器打开这个地址。

再次执行 `npm run seed` 不会盖掉已经改过的展项，也不会重置管理员密码。想恢复初始文字时，不要靠反复 seed；可以在后台改回去，或清空 `content_items` 后再 seed。

### 5. 本机管理员

用户名是 `admin`。密码在第一次启动时生成，写在 `server/.admin-password`，也会在启动窗口里出现一次。不要把密码写进仓库或论文的公开附件。

普通用户从「注册」自己建账号。注册时要留密保。忘记密码时打开「找回密码」，回答密保后设置新密码。本系统不发邮件，因为实验室不一定有邮箱服务器。没登录的人在页面上称为游客。

### 6. 可选自测

服务已经启动时，另开一个终端：

```bat
cd server
node scripts/smoke.js
```

脚本会注册临时用户，并走一遍找回密码、留言审核、调查、收藏、分页和展项修改。

改完 `js/content-data.js` 后，如果还想重做静态二级页面：

```bat
node tools/render-pages.js
```

演示短片的生成脚本是 `node tools/render-demos.js`。一键启动脚本是 `tools/bootstrap.js`。

已经写进数据库的文字不会因为这一步改变。

## 没有服务器时

GitHub Pages 地址是 `https://zhangwanyue0929-glitch.github.io/math-website/`。那里没有 Node，也没有 MySQL。

- 首页、发展史、人物、典籍、算盘、益智体验和各二级页面仍可阅读。文字来自页面本身和 `js/content-data.js`。
- 登录、留言、调查、收藏、个人中心和后台会提示需要服务器，按钮不会把页面弄乱。
- 接口地址写成相对路径 `api/...`。不要改成以 `/` 开头的地址，否则项目站点的子路径会对错地方。
- 仓库里的 `api/health` 内容是 `{"ok":false}`。没有 Node 时，页面读到它就继续用静态文字，控制台也不会因为找不到接口而报错。Node 启动后，真正的健康检查优先返回 `ok: true`。GitHub Pages 的域名还会直接跳过探测。

本地想模拟这种状态，可以用任意静态文件服务器打开仓库根目录，不要启动 `npm start`。

## 安全上做了什么

答辩时可以按这几条讲，不必背框架名词：

- 密码和密保答案只存 bcrypt 摘要，数据库里看不到原文。
- 登录成功后更换会话编号。Cookie 是 HttpOnly，脚本读不到。
- 修改数据的请求要带会话里的 CSRF 令牌，放在请求头里。
- 查询通过 Prisma 传参数，不把用户输入拼进 SQL。用户名还有格式限制，`' OR 1=1` 这种字符串过不了检查。
- 留言和展项说明去掉标签，页面用 `textContent` 显示，不把用户的字当成 HTML。
- 互动演示的 SVG 结构写在前端文件里。后台只能改说明和图片地址，不能把一段 HTML 存进数据库再执行。
- 上传图片会看文件头，只收 jpg、png、gif、webp，最大 2MB，文件放在 `server/uploads`，页面通过 `/media/文件名` 访问。
- 管理接口先检查角色。不能停用最后一名管理员。
- 登录和注册有次数限制。密保答错多次会暂时拒绝。

## 浏览器

页面使用 HTML5、CSS Flexbox、Grid、媒体查询、SVG 和 `fetch`。这些是当前 Chrome、Firefox、Edge、Safari 都支持的写法，没有使用某一家浏览器的私有接口，也没有使用需要编译的前端框架。窄屏下导航收进菜单，算盘可以横向滑动。移动端至少看过首页、发展史、数学家、经典馆、算盘、留言和登录。

## 数据表

| 表 | 内容 |
| --- | --- |
| `users` | 账号、角色、密码摘要、密保摘要 |
| `sessions` | 服务端会话 |
| `content_items` | 展项文字、图片地址、是否公开 |
| `messages` | 留言和审核状态 |
| `survey_questions` `survey_answers` | 调查题目和每人一次的选择 |
| `favourites` | 收藏 |
| `visit_records` | 登录用户打开专题页的记录 |

图片文件不进这些表，表里只留相对路径。
