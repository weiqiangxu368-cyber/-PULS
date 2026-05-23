## 1. Architecture Design

```mermaid
graph TB
    subgraph Frontend["前端层 (React + Tailwind)"]
        Pages[页面组件]
        Components[通用组件]
        Store[状态管理 Zustand]
        Router[路由 React Router]
    end
    
    subgraph Backend["后端服务 (Supabase)"]
        Auth[身份认证]
        DB[(PostgreSQL 数据库)]
        Storage[对象存储]
    end
    
    Pages --> Router
    Pages --> Components
    Pages --> Store
    Store --> Backend
    Components --> Backend
```

## 2. Technology Description
- **前端**: React@18 + TypeScript + Tailwind CSS@3 + Vite
- **状态管理**: Zustand
- **路由**: React Router DOM
- **图标**: Lucide React
- **后端**: Supabase (Auth + Database + Storage)
- **初始化工具**: vite-init
- **图表**: Recharts

## 3. Route Definitions
| Route | Purpose |
|-------|---------|
| / | 首页，语言选择、课程推荐、进度概览 |
| /courses | 课程列表页，分级课程展示 |
| /courses/:id | 课程详情页，课程内容学习 |
| /practice | 练习中心，各类互动练习 |
| /practice/vocabulary | 单词记忆练习 |
| /practice/grammar | 语法练习 |
| /practice/speaking | 口语跟读练习 |
| /practice/listening | 听力训练 |
| /progress | 学习进度页，数据统计与追踪 |
| /community | 社区交流页 |
| /profile | 个人中心页 |
| /login | 登录页 |
| /register | 注册页 |

## 4. Data Model

### 4.1 Data Model Definition

```mermaid
erDiagram
    users ||--o{ user_progress : has
    users ||--o{ user_achievements : earns
    users ||--o{ community_posts : creates
    courses ||--o{ lessons : contains
    lessons ||--o{ exercises : has
    courses ||--o{ user_progress : tracks
    achievements ||--o{ user_achievements : awarded_to
    
    users {
        uuid id PK
        string email
        string username
        string avatar_url
        string current_language
        json preferences
        timestamp created_at
    }
    
    courses {
        uuid id PK
        string title
        string description
        string language
        string level
        int duration
        int lesson_count
        string thumbnail_url
        timestamp created_at
    }
    
    lessons {
        uuid id PK
        uuid course_id FK
        string title
        string content
        int order
        string type
    }
    
    exercises {
        uuid id PK
        uuid lesson_id FK
        string type
        json data
        int difficulty
    }
    
    user_progress {
        uuid id PK
        uuid user_id FK
        uuid course_id FK
        int completed_lessons
        float total_time
        int correct_answers
        int total_answers
        timestamp last_studied
    }
    
    achievements {
        uuid id PK
        string name
        string description
        string icon
        string condition
    }
    
    user_achievements {
        uuid id PK
        uuid user_id FK
        uuid achievement_id FK
        timestamp earned_at
    }
    
    community_posts {
        uuid id PK
        uuid user_id FK
        string title
        string content
        string language
        int likes
        int comments
        timestamp created_at
    }
```

### 4.2 Data Definition Language

```sql
-- 创建用户表
CREATE TABLE users (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    email TEXT UNIQUE NOT NULL,
    username TEXT,
    avatar_url TEXT,
    current_language TEXT DEFAULT 'english',
    preferences JSONB DEFAULT '{}'::jsonb,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- 创建课程表
CREATE TABLE courses (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    title TEXT NOT NULL,
    description TEXT,
    language TEXT NOT NULL,
    level TEXT NOT NULL,
    duration INTEGER DEFAULT 0,
    lesson_count INTEGER DEFAULT 0,
    thumbnail_url TEXT,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- 创建课程内容表
CREATE TABLE lessons (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    course_id UUID REFERENCES courses(id),
    title TEXT NOT NULL,
    content TEXT,
    "order" INTEGER,
    type TEXT
);

-- 创建练习题表
CREATE TABLE exercises (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    lesson_id UUID REFERENCES lessons(id),
    type TEXT NOT NULL,
    data JSONB,
    difficulty INTEGER DEFAULT 1
);

-- 创建用户进度表
CREATE TABLE user_progress (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID REFERENCES users(id),
    course_id UUID REFERENCES courses(id),
    completed_lessons INTEGER DEFAULT 0,
    total_time FLOAT DEFAULT 0,
    correct_answers INTEGER DEFAULT 0,
    total_answers INTEGER DEFAULT 0,
    last_studied TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    UNIQUE(user_id, course_id)
);

-- 创建成就表
CREATE TABLE achievements (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    name TEXT NOT NULL,
    description TEXT,
    icon TEXT,
    condition TEXT
);

-- 创建用户成就表
CREATE TABLE user_achievements (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID REFERENCES users(id),
    achievement_id UUID REFERENCES achievements(id),
    earned_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    UNIQUE(user_id, achievement_id)
);

-- 创建社区帖子表
CREATE TABLE community_posts (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID REFERENCES users(id),
    title TEXT NOT NULL,
    content TEXT,
    language TEXT,
    likes INTEGER DEFAULT 0,
    comments INTEGER DEFAULT 0,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- 启用 RLS
ALTER TABLE users ENABLE ROW LEVEL SECURITY;
ALTER TABLE courses ENABLE ROW LEVEL SECURITY;
ALTER TABLE lessons ENABLE ROW LEVEL SECURITY;
ALTER TABLE exercises ENABLE ROW LEVEL SECURITY;
ALTER TABLE user_progress ENABLE ROW LEVEL SECURITY;
ALTER TABLE achievements ENABLE ROW LEVEL SECURITY;
ALTER TABLE user_achievements ENABLE ROW LEVEL SECURITY;
ALTER TABLE community_posts ENABLE ROW LEVEL SECURITY;

-- 设置权限
CREATE POLICY "Public courses are viewable by everyone" ON courses
    FOR SELECT USING (true);

CREATE POLICY "Users can view their own data" ON users
    FOR SELECT USING (auth.uid() = id);

CREATE POLICY "Users can update their own data" ON users
    FOR UPDATE USING (auth.uid() = id);

CREATE POLICY "Users can manage their progress" ON user_progress
    FOR ALL USING (auth.uid() = user_id);

CREATE POLICY "Users can view all achievements" ON achievements
    FOR SELECT USING (true);

CREATE POLICY "Users can view their achievements" ON user_achievements
    FOR SELECT USING (auth.uid() = user_id);

CREATE POLICY "Community posts are viewable by everyone" ON community_posts
    FOR SELECT USING (true);

CREATE POLICY "Users can create community posts" ON community_posts
    FOR INSERT WITH CHECK (auth.uid() = user_id);

-- 授予权限
GRANT SELECT ON courses TO anon;
GRANT SELECT ON achievements TO anon;
GRANT SELECT ON community_posts TO anon;
GRANT SELECT ON lessons TO anon;
GRANT SELECT ON exercises TO anon;

GRANT ALL PRIVILEGES ON users TO authenticated;
GRANT ALL PRIVILEGES ON user_progress TO authenticated;
GRANT ALL PRIVILEGES ON user_achievements TO authenticated;
GRANT ALL PRIVILEGES ON community_posts TO authenticated;
