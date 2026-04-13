/**
 * 通用组件统一导出
 * 提供页面级别的通用能力封装
 */

// 空状态组件
export { EmptyState } from './empty-state';
export type { EmptyStateType } from './empty-state';

// 页面头部组件
export { PageHeader } from './page-header';

// 确认弹窗组件
export { ConfirmDialog } from './confirm-dialog';
export type { ConfirmType } from './confirm-dialog';

// 页面容器组件
export { PageContainer, getPageConfig } from './page-container';

// 图片懒加载组件
export { LazyImage } from './lazy-image';

// 虚拟滚动列表组件
export { VirtualList, SimpleVirtualList } from './virtual-list';

// 页面骨架屏组件
export { PageSkeleton } from './page-skeleton';
export type { PageSkeletonType } from './page-skeleton';
