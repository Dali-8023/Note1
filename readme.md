# 个人知识库

一个简单易用的个人知识管理网站，支持浏览器本地存储，可直接部署在GitHub Pages。

## 功能特性

- 📝 创建、编辑、删除笔记
- 🔍 实时搜索笔记内容
- 🏷️ 标签分类管理
- 👁️ Markdown实时预览
- 💾 浏览器本地存储
- 📱 响应式设计，支持移动设备

## 部署到GitHub Pages

### 方法一：直接上传（推荐给初学者）

1. **创建GitHub仓库**
   - 访问 https://github.com/new
   - 输入仓库名称（如：my-knowledge-base）
   - 选择"Public"（公开）
   - 点击"Create repository"

2. **上传文件**
   - 下载本项目的4个文件：
     - `index.html`
     - `style.css`
     - `script.js`
     - `README.md`（本文件）
   - 在GitHub仓库页面，点击"Add file" → "Upload files"
   - 将4个文件拖入上传区域
   - 点击"Commit changes"

3. **启用GitHub Pages**
   - 进入仓库的"Settings"（设置）
   - 左侧菜单点击"Pages"
   - 在"Source"下选择"Deploy from a branch"
   - 选择分支为"main"，文件夹为"/ (root)"
   - 点击"Save"
   - 等待几分钟，然后访问显示的链接（如：https://你的用户名.github.io/my-knowledge-base/）

### 方法二：使用Git命令行

```bash
# 克隆仓库（如果你使用git）
git clone https://github.com/你的用户名/my-knowledge-base.git
cd my-knowledge-base

# 将本项目的4个文件复制到文件夹中
# 然后提交并推送

git add .
git commit -m "Initial commit"
git push