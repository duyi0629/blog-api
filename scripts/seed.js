require('dotenv').config();
const mongoose = require('mongoose');
const User = require('../src/models/User');
const Post = require('../src/models/Post');

const SEED_POSTS = [
  {
    title: 'React 19 新特性全面解析',
    summary: 'React 19 带来了许多令人兴奋的新特性，包括 Actions、use() hook、Server Components 等。本文将带你全面了解这些新功能。',
    content: `
## React 19 概述

React 19 是一次重大更新，引入了多项改进来提升开发体验和应用性能。

### Actions

Actions 是 React 19 中最重要的新特性之一。它们简化了表单处理和数据变更的流程：

\`\`\`jsx
function UpdateName() {
  const [name, setName] = useState("");
  const [error, setError] = useState(null);
  const [isPending, startTransition] = useTransition();

  const handleSubmit = () => {
    startTransition(async () => {
      const error = await updateName(name);
      if (error) {
        setError(error);
        return;
      }
      redirect("/profile");
    });
  };

  return (
    <div>
      <input value={name} onChange={(e) => setName(e.target.value)} />
      <button onClick={handleSubmit} disabled={isPending}>
        更新
      </button>
      {error && <p>{error}</p>}
    </div>
  );
}
\`\`\`

### use() Hook

新的 \`use()\` hook 允许你在渲染时读取资源（如 Promise 或 Context），并且可以在条件语句中调用。

### Server Components

服务端组件现在已经稳定，可以在生产环境中使用。它们允许组件在构建时或服务端渲染，减少客户端 JavaScript 体积。

## 总结

React 19 的这些新特性将显著改善我们的开发体验。建议大家在项目中逐步采用这些新功能。
    `,
    date: '2025-03-01',
    tags: ['React', '前端', 'JavaScript'],
    coverImage: 'https://images.unsplash.com/photo-1633356122544-f134324a6cee?w=800&h=400&fit=crop',
    viewCount: 128,
  },
  {
    title: 'Tailwind CSS 最佳实践指南',
    summary: 'Tailwind CSS 已经成为前端开发中最流行的 CSS 框架之一。本文总结了使用 Tailwind CSS 的最佳实践和常见技巧。',
    content: `
## 为什么选择 Tailwind CSS

Tailwind CSS 是一个功能优先（Utility-First）的 CSS 框架，提供了大量原子化的 CSS 类名。

### 组件抽象

当你发现重复的类名组合时，应该将它们抽象为组件：

\`\`\`jsx
// 不推荐：重复的类名
<button className="px-4 py-2 bg-blue-500 text-white rounded hover:bg-blue-600">
  按钮1
</button>
<button className="px-4 py-2 bg-blue-500 text-white rounded hover:bg-blue-600">
  按钮2
</button>

// 推荐：抽象为组件
function Button({ children }) {
  return (
    <button className="px-4 py-2 bg-blue-500 text-white rounded hover:bg-blue-600">
      {children}
    </button>
  );
}
\`\`\`

### 响应式设计

Tailwind 的响应式设计非常直观：

- \`sm:\` - 640px 以上
- \`md:\` - 768px 以上
- \`lg:\` - 1024px 以上
- \`xl:\` - 1280px 以上

### 暗色模式

使用 \`dark:\` 前缀轻松实现暗色模式支持。

## 性能优化

Tailwind v4 默认内置了 tree-shaking，只会打包你实际使用的样式类。

## 总结

掌握这些最佳实践可以帮助你更高效地使用 Tailwind CSS 构建美观的界面。
    `,
    date: '2025-02-20',
    tags: ['CSS', 'Tailwind', '前端'],
    coverImage: 'https://images.unsplash.com/photo-1507721999472-8ed4421c4af2?w=800&h=400&fit=crop',
    viewCount: 95,
  },
  {
    title: 'TypeScript 高级类型技巧',
    summary: '深入探索 TypeScript 的高级类型系统，包括条件类型、映射类型、模板字面量类型等，帮助你编写更安全的代码。',
    content: `
## TypeScript 类型系统的力量

TypeScript 的类型系统是图灵完备的，这意味着你可以用类型来进行复杂的计算。

### 条件类型

条件类型允许你根据类型关系创建新类型：

\`\`\`typescript
type IsString<T> = T extends string ? true : false;

type A = IsString<"hello">; // true
type B = IsString<42>;      // false
\`\`\`

### 映射类型

映射类型可以基于已有类型创建新类型：

\`\`\`typescript
type Readonly<T> = {
  readonly [P in keyof T]: T[P];
};

type Partial<T> = {
  [P in keyof T]?: T[P];
};
\`\`\`

### 模板字面量类型

TypeScript 4.1 引入的模板字面量类型非常强大：

\`\`\`typescript
type EventName<T extends string> = \\\`on\\\${Capitalize<T>}\\\`;
type ClickEvent = EventName<"click">; // "onClick"
\`\`\`

### infer 关键字

\`infer\` 用于在条件类型中推断类型变量：

\`\`\`typescript
type ReturnType<T> = T extends (...args: any[]) => infer R ? R : never;
\`\`\`

## 实战建议

在日常开发中，合理使用这些高级类型可以大幅提升代码的类型安全性。
    `,
    date: '2025-02-10',
    tags: ['TypeScript', '前端', '编程'],
    coverImage: 'https://images.unsplash.com/photo-1516116216624-53e697fedbea?w=800&h=400&fit=crop',
    viewCount: 76,
  },
  {
    title: '深入理解 Vite 构建原理',
    summary: 'Vite 如何利用原生 ES 模块实现极速开发体验？本文从底层原理出发，带你深入理解 Vite 的工作机制。',
    content: `
## Vite 为什么这么快

Vite 的核心理念是利用浏览器原生的 ES 模块支持，避免在开发时进行全量打包。

### 开发模式

在开发模式下，Vite 做了两件关键的事：

1. **依赖预构建**：使用 esbuild 将 node_modules 中的依赖预构建为 ESM 格式
2. **按需编译**：源码文件只在被请求时才会编译

### 模块热替换 (HMR)

Vite 的 HMR 基于 ESM，只需精确更新修改的模块，而不需要重新加载整个页面。

### 生产构建

生产环境使用 Rollup 进行打包，因为：

- Rollup 的 tree-shaking 更加成熟
- 可以生成更优化的 chunk
- 支持多种输出格式

## 插件系统

Vite 的插件系统兼容 Rollup 插件，同时提供了 Vite 特有的钩子函数。

## 总结

理解 Vite 的工作原理可以帮助我们更好地优化项目配置和排查问题。
    `,
    date: '2025-01-28',
    tags: ['Vite', '工程化', '前端'],
    coverImage: 'https://images.unsplash.com/photo-1461749280684-dccba630e2f6?w=800&h=400&fit=crop',
    viewCount: 54,
  },
  {
    title: 'Web 性能优化完全指南',
    summary: '从加载性能到运行时性能，全方位介绍 Web 性能优化策略，让你的网站飞起来。',
    content: `
## 性能指标

现代 Web 性能主要关注以下核心指标 (Core Web Vitals)：

- **LCP** (Largest Contentful Paint)：最大内容绘制时间
- **INP** (Interaction to Next Paint)：交互到下一帧绘制
- **CLS** (Cumulative Layout Shift)：累积布局偏移

### 加载性能优化

#### 代码分割

\`\`\`javascript
// 路由级别的代码分割
const Home = React.lazy(() => import('./pages/Home'));
const About = React.lazy(() => import('./pages/About'));
\`\`\`

#### 图片优化

- 使用 WebP/AVIF 等现代格式
- 实现懒加载
- 使用合适的尺寸

#### 缓存策略

合理设置 HTTP 缓存头，利用 Service Worker 实现离线缓存。

### 运行时性能优化

- 避免不必要的重渲染
- 使用虚拟滚动处理长列表
- Web Worker 处理计算密集任务

## 性能监控

使用 Lighthouse、Web Vitals 库等工具进行持续监控。

## 总结

性能优化是一个持续的过程，需要在开发、测试和生产环境中不断关注和改进。
    `,
    date: '2025-01-15',
    tags: ['性能优化', '前端', 'Web'],
    coverImage: 'https://images.unsplash.com/photo-1460925895917-afdab827c52f?w=800&h=400&fit=crop',
    viewCount: 42,
  },
  {
    title: 'Git 工作流最佳实践',
    summary: '介绍几种常见的 Git 工作流模式，帮助团队更高效地协作开发。',
    content: `
## Git 工作流概述

选择合适的 Git 工作流对于团队协作至关重要。

### Git Flow

Git Flow 是最经典的分支管理策略：

- \`main\` - 生产分支
- \`develop\` - 开发分支
- \`feature/*\` - 功能分支
- \`release/*\` - 发布分支
- \`hotfix/*\` - 热修复分支

### GitHub Flow

GitHub Flow 更加简洁：

1. 从 main 创建分支
2. 在分支上开发
3. 提交 Pull Request
4. 代码审查
5. 合并到 main
6. 部署

### Trunk Based Development

主干开发模式适合持续部署的团队：

- 所有开发者直接向主干提交
- 使用特性开关控制功能发布
- 短期分支（不超过一天）

## Commit 规范

推荐使用 Conventional Commits：

\`\`\`
feat: 新功能
fix: 修复 bug
docs: 文档更新
style: 代码格式
refactor: 重构
test: 测试
chore: 构建/工具
\`\`\`

## 总结

选择适合团队规模和发布节奏的工作流，并保持一致性。
    `,
    date: '2025-01-05',
    tags: ['Git', '工程化', '团队协作'],
    coverImage: 'https://images.unsplash.com/photo-1556075798-4825dfaaf498?w=800&h=400&fit=crop',
    viewCount: 31,
  },
];

async function seed() {
  try {
    await mongoose.connect(process.env.MONGODB_URI);
    console.log('Connected to MongoDB');

    // Create or recreate admin user
    const adminPassword = process.env.SEED_ADMIN_PASSWORD || 'Admin123456!';
    const adminData = {
      username: process.env.SEED_ADMIN_USERNAME || 'admin',
      email: process.env.SEED_ADMIN_EMAIL || 'admin@example.com',
      password: adminPassword,
      role: 'admin',
    };

    await User.deleteOne({ email: adminData.email });
    const admin = await User.create(adminData);
    console.log(`Admin user created: ${admin.username}`);

    // Clear existing posts
    await Post.deleteMany({});
    console.log('Cleared existing posts');

    // Insert seed posts
    const postsWithAuthor = SEED_POSTS.map(post => ({
      ...post,
      author: admin._id,
    }));

    const inserted = await Post.insertMany(postsWithAuthor);
    console.log(`Inserted ${inserted.length} posts`);

    console.log('\nSeed completed successfully!');
    console.log(`  Admin: ${adminData.email} / ${adminPassword}`);
  } catch (err) {
    console.error('Seed failed:', err.message);
    process.exit(1);
  } finally {
    await mongoose.disconnect();
  }
}

seed();
