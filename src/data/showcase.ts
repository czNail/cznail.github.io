// Stable editorial choices. Repository availability still comes from the build snapshot.
export const featuredRepository = 'pg-playground';
export const showcase = {
  order: ['pg-playground', 'pg-internals-explorer', 'engineering-notes', 'stellane', 'my-blog', 'totp', 'code-mate', 'miuread-koreader', 'cznail.github.io'],
  details: {
    'miuread-koreader': {
      name: "觅阅 MiuRead", label: "阅读插件", icon: "book",
      description: "觅阅 MiuRead 是面向 KOReader 的非官方微信读书客户端，支持微信书架、书籍下载、阅读进度同步及批注等功能。这里展示个人参与的 Fork，具体贡献为微信读书翻译模式与内部链接修复；完整项目由上游及社区共同维护。",
      features: ["KOReader","微信读书","开源贡献"],
    },
    'stellane': {
      name: "Stellane", label: "AI 与数据库", icon: "network",
      description: "面向 DeepSeek Harness 的 PostgreSQL 数据探索插件。在普通对话中查找业务对象、验证表间关联并积累业务定义和查询证据；配合 Stello，可在隔离数据分支上试运行修复方案，比较结果后再决定是否采纳。",
      features: ["业务数据探索","关联与血缘","分支实验"],
    },
    'cznail.github.io': {
      name: "个人主页", label: "个人网站", icon: "grid",
      description: "个人开发者主页，汇集技术博客、公开项目、小工具和工程笔记。使用 Astro + TypeScript 静态构建，构建时同步 GitHub 项目、博客 RSS 和笔记内容，并通过共享 UI 维持各站点一致的配色与主题体验。",
      features: ["静态站点","项目目录","共享 UI"],
      siteUrl: "https://cznail.github.io/",
    },
    'my-blog': {
      name: "个人技术博客", label: "技术写作", icon: "book",
      description: "个人技术博客，记录 PostgreSQL 内核研究、数据库系统设计、源码分析和工程思考。网站基于 Astro 与 AstroPaper，按时间组织文章，提供全文搜索、标签、RSS 和深浅色主题。",
      features: ["技术文章","源码研究","RSS"],
      siteUrl: "https://cznail.github.io/my-blog/",
    },
    'pg-internals-explorer': {
      name: "PostgreSQL 内核演示", label: "数据库内核", icon: "layers",
      description: "通过交互式运行拓扑和单步动画，观察 PostgreSQL 进程、共享内存、文件存储和数据流。涵盖 Shared Buffers、WAL 与检查点、MVCC、Heap / HOT 以及 VACUUM，适合结合源码与文档研究内核行为。演示采用 PostgreSQL 18 的简化教学模型。",
      features: ["运行拓扑","内核机制","单步演示"],
    },
    'engineering-notes': {
      name: "工程笔记", label: "工程方法", icon: "network",
      description: "持续记录个人在技术学习、系统研究、独立设计与工程实践中的认识和方法，关注技术知识的有效期、约束与成本模型、模块边界、故障推理及认知修正。通过工程认知地图、观点卡片和完整笔记回顾这些认识，内容从同一份 Markdown 生成。",
      features: ["认知地图","技术方法论","持续演进"],
      preview: '/images/engineering-notes-preview.svg',
      previewAlt: '工程笔记的思维地图：问题与设计连接技术认知、学习与成长、工程与实现及验证与判断',
    },
    'ballance-web': {
      description: '控制小球穿过悬空木桥，在惯性、刹车和侧风之间找到平衡。',
      features: ['三段旅程', '三种材质', '键盘与触屏'],
      preview: '/images/ballance-preview.svg',
      previewAlt: '云端之间关卡示意：悬空木桥、木球、检查点与终点',
    },
    'pg-handbook': {
      description: '交付、调优、数据库设计、故障诊断与检索评测。导入证据，在本地完成分析并导出报告。',
      features: ['五类工作台', '本地分析', '报告导出'],
    },
    'pg-playground': {
      name: "PostgreSQL 实验台", label: "数据库工具", icon: "terminal",
      description: "在浏览器中运行真实的 PostgreSQL 实验环境，无需安装数据库服务器。支持 SQL 编辑、表与索引结构查看、执行计划树及 A/B 对比、常用扩展和引导实验；还可以导入 CSV、备份与恢复数据库。数据在本地处理，适合验证 SQL 行为、研究查询计划和开展小规模数据库实验。",
      features: ["SQL 编辑器","执行计划对比","本地数据库"],
      preview: '/images/pg-playground-preview.webp',
      previewAlt: 'PostgreSQL 实验台界面：SQL 编辑器与 orders 表的顺序扫描执行计划',
    },
    totp: {
      description: "轻量的浏览器本地动态验证码工具，支持多账号、二维码图片识别、PIN 或九宫格手势解锁、加密备份及离线使用。账号数据在本地加密保存，无需注册或后端服务，用于日常管理 TOTP 二次验证。",
      features: ["本地加密","多账号","离线与备份"],
      preview: '/images/totp-preview.webp',
      previewAlt: 'TOTP 验证器界面：两个示例账号的动态验证码和剩余时间',
    },
    'code-mate': {
      name: "Code Mate", label: "系统设计", icon: "code",
      description: "用于数据库类系统的交互式架构与设计评审 Skill。基于真实代码和文档逐步讨论语义、模块边界、状态所有权、数据流、资源成本及故障处理，帮助形成有证据支持的设计决策。",
      features: ["系统设计","架构评审","故障语义"],
      preview: '/images/code-mate-preview.svg',
      previewAlt: 'Code Mate 设计评审流程：阅读代码与文档、核对系统约束、明确设计决策',
    },
  },
};

