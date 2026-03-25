# 国科软件内部分享

一个简单的局域网软件分享平台，支持上传、下载和管理软件文件。

## 快速开始

```bash
# 1. 克隆仓库
git clone git@github.com:zz99zz9/soft_share.git
cd soft_share

# 2. 启动服务
node server.js

# 3. 浏览器访问
http://localhost:999
```

## 使用说明

- **未登录用户**：只能浏览和下载软件
- **登录用户**（用户名 `Gavin`，密码 `123456`）：可以上传和删除软件

## 技术栈

- Node.js 原生 HTTP 模块，无第三方依赖
- JSON 文件存储数据
- 纯前端 HTML/CSS/JS
