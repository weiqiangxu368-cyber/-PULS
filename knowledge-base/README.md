# 项目知识库

本目录用于记录开发过程中遇到的复杂问题及其解决方案，供后续开发参考。

## 目录结构

```
knowledge-base/
├── README.md                    # 知识库索引
├── react-hooks-error.md         # React hooks 调用错误解决方案 ⭐
└── ...                          # 其他问题记录
```

## 快速索引

| 问题 | 关键词 | 文档 |
|------|--------|------|
| React hooks 调用错误 | Invalid hook call, zustand, 多实例 | [react-hooks-error.md](./react-hooks-error.md) |

## 常见问题速查

### 1. React hooks 错误 "Cannot read properties of null (reading 'useCallback')"
- **原因**：Vite 预构建 + zustand 导致 React 多实例
- **解决**：使用 React Context 替代 zustand
- **详见**：[react-hooks-error.md](./react-hooks-error.md)

---

## 使用方法

1. 遇到复杂问题时，先在此目录下搜索相关文档
2. 如果是新问题，解决后创建新的文档记录
3. 文档命名格式：`<问题关键词>.md`

## 文档模板

```markdown
# 问题标题

## 问题现象
描述遇到的具体错误信息、表现

## 问题根因
分析问题的根本原因

## 解决方案
详细的解决步骤

## 关键代码
核心代码变更

## 验证方法
如何验证问题已解决

## 相关文件
涉及的文件列表

## 参考资料
相关的官方文档或社区讨论
```
