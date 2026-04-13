export default typeof definePageConfig === 'function'
  ? definePageConfig({ navigationBarTitleText: '筛选历史' })
  : { navigationBarTitleText: '筛选历史' }
