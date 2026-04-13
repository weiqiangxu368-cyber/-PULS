# 现场管理大屏页面使用指南

## 🎯 快速访问

### 开发环境

1. **确保静态文件服务器已启动**：
   ```bash
   node scripts/serve-static.js
   ```
   服务会在 http://localhost:8080 启动

2. **访问大屏页面**：
   - 直接访问：http://localhost:8080/onsite-screen.html
   - 或从招就处首页点击"现场管理" → 选择"大屏模式"

3. **全屏展示**：
   - 浏览器打开后按 **F11** 全屏
   - 或使用浏览器的全屏模式

### 生产环境

1. **构建项目**：
   ```bash
   pnpm build:web
   ```

2. **部署HTML文件**：
   - 确保 `public/onsite-screen.html` 文件被部署到Web服务器根目录
   - 访问地址：`https://your-domain.com/onsite-screen.html`

## 📺 大屏页面特性

### 视觉设计
- ✅ 1920×1080 横向布局
- ✅ 渐变背景（紫色到蓝色）
- ✅ 玻璃态卡片效果
- ✅ 现代化数据可视化

### 数据展示
- 📊 签到统计（学生/企业）
- 🗺️ 展位热力图
- 📈 签到趋势图
- ⚠️ 现场问题列表

### 实时功能
- 🕐 实时时钟（每秒更新）
- 🔄 数据自动刷新（每30秒）
- 📢 公告轮播（每10秒）

## 🔧 故障排除

### 问题1：页面无法访问（404错误）

**解决方案**：
```bash
# 启动静态文件服务器
node scripts/serve-static.js

# 访问 http://localhost:8080/onsite-screen.html
```

### 问题2：数据不更新

**当前使用模拟数据**。要接入真实API：
1. 编辑 `public/onsite-screen.html`
2. 找到 `loadData()` 函数
3. 修改API调用：
   ```javascript
   async function loadData() {
       const response = await fetch('/api/admin/jobfairs/1/onsite');
       const data = await response.json();
       // 更新页面数据
   }
   ```

### 问题3：无法全屏显示

**解决方案**：
- 浏览器按 **F11** 切换全屏
- 或使用浏览器的开发者工具 → 切换设备工具栏 → 设置分辨率1920×1080

## 🚀 部署到生产环境

### 方式1：静态文件部署

```bash
# 1. 构建项目
pnpm build:web

# 2. 复制HTML文件到Web服务器
cp public/onsite-screen.html /var/www/html/

# 3. 配置Nginx
server {
    listen 80;
    server_name jobfair.your-university.edu.cn;
    
    location / {
        root /var/www/html;
        index index.html;
    }
    
    location /onsite-screen.html {
        root /var/www/html;
    }
}
```

### 方式2：集成到Taro项目

```bash
# 已配置vite-plugin-static-copy
# 构建时自动复制到dist-web目录
pnpm build:web
```

## 📝 自定义配置

### 修改颜色主题

编辑 `public/onsite-screen.html`：
```css
body {
    background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
    /* 修改渐变颜色 */
}

/* 修改主色调 */
.text-blue { color: #3b82f6; }
.bg-blue { background: #dbeafe; }
```

### 修改刷新频率

```javascript
// 数据刷新频率（毫秒）
setInterval(updateStats, 30000); // 30秒

// 公告轮播频率（毫秒）
setInterval(() => {
    // 轮播逻辑
}, 10000); // 10秒
```

### 添加WebSocket实时推送

```javascript
const ws = new WebSocket('wss://your-domain/api/onsite/realtime');
ws.onmessage = (event) => {
    const message = JSON.parse(event.data);
    if (message.type === 'stats_update') {
        // 实时更新统计数据
    }
};
```

## 💡 使用建议

1. **大屏展示**：推荐使用Chrome浏览器，按F11全屏
2. **多屏联动**：可创建多个HTML页面，分别展示不同内容
3. **数据安全**：生产环境建议添加访问权限控制
4. **性能优化**：大量数据时考虑使用Canvas绘制图表

## 📞 技术支持

如有问题，请检查：
1. 静态文件服务器是否启动（开发环境）
2. HTML文件是否正确部署（生产环境）
3. 浏览器控制台是否有错误信息
4. 网络请求是否正常（API调用）
