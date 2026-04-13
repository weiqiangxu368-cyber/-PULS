export default typeof definePageConfig === 'function'
  ? definePageConfig({ navigationBarTitleText: '图片懒加载示例' })
  : { navigationBarTitleText: '图片懒加载示例' }
