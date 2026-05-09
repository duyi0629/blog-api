# GitHub OAuth 配置指南

## 步骤 1: 创建 GitHub OAuth App

1. 访问 GitHub 开发者设置页面：
   - 登录你的 GitHub 账户
   - 访问：https://github.com/settings/developers

2. 创建新的 OAuth App：
   - 点击 "New OAuth App" 按钮
   - 或者点击 "Register a new application"

## 步骤 2: 填写应用信息

在注册页面填写以下信息：

| 字段 | 值 |
|------|-----|
| **Application name** | `MyBlog Comment System` (或你喜欢的名称) |
| **Homepage URL** | `http://localhost:5174` |
| **Application description** | `博客评论系统 - GitHub OAuth 登录` (可选) |
| **Authorization callback URL** | `http://localhost:3002/api/auth/github/callback` |

**重要**：Callback URL 必须完全匹配，包括协议和端口号！

## 步骤 3: 获取凭证

创建应用后，你会看到：
- **Client ID**: 一串字符（例如：`Ov23li...`）
- **Client secrets**: 需要点击 "Generate a new client secret" 生成

**复制这两个值**，它们将用于配置后端。

## 步骤 4: 配置后端环境变量

编辑 `blog-api/.env` 文件：

```env
# 替换为你自己的 GitHub OAuth 凭证
GITHUB_CLIENT_ID=你的Client_ID
GITHUB_CLIENT_SECRET=你的Client_Secret
GITHUB_CALLBACK_URL=http://localhost:3002/api/auth/github/callback
FRONTEND_URL=http://localhost:5174
```

## 步骤 5: 重启后端服务

配置完成后，重启后端服务器使配置生效：

```bash
cd blog-api
# 停止当前运行的服务 (Ctrl+C)
# 重新启动
npm run dev
```

## 步骤 6: 测试登录流程

1. 打开前端：http://localhost:5174
2. 访问任意文章详情页
3. 滚动到页面底部的评论区
4. 点击 "使用 GitHub 登录" 按钮
5. 会跳转到 GitHub 授权页面
6. 点击 "Authorize" 授权
7. 自动跳转回文章页面，登录成功

## 常见问题

### 问题 1: 登录后没有跳转回来
**原因**：Callback URL 配置错误
**解决**：确保 GitHub OAuth App 设置中的 Callback URL 是：
`http://localhost:3002/api/auth/github/callback`

### 问题 2: 提示 "Invalid state parameter"
**原因**：CSRF 验证失败，可能是浏览器 Cookie 问题
**解决**：清除浏览器 Cookie 后重试

### 问题 3: 提示 "Failed to get access token"
**原因**：Client ID 或 Client Secret 配置错误
**解决**：检查 `.env` 文件中的配置是否正确

### 问题 4: 登录后用户信息显示异常
**原因**：GitHub API 获取用户信息失败
**解决**：检查网络是否可以直接访问 `https://api.github.com/user`

## 生产环境配置

当你准备部署到生产环境时，需要：

1. **更新 OAuth App 设置**：
   - Homepage URL: 你的生产域名
   - Callback URL: `https://你的域名/api/auth/github/callback`

2. **更新环境变量**：
   ```env
   GITHUB_CALLBACK_URL=https://你的域名/api/auth/github/callback
   FRONTEND_URL=https://你的域名
   ```

3. **使用 HTTPS**：生产环境必须使用 HTTPS

4. **添加环境变量管理**：
   - 不要将 `.env` 文件提交到 Git
   - 使用 `.env.example` 作为模板
