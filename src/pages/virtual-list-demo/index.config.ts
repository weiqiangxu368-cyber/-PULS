export default typeof definePageConfig === 'function'
  ? definePageConfig({ navigationBarTitleText: '虚拟列表示例' })
  : { navigationBarTitleText: '虚拟列表示例' }
