export default typeof definePageConfig === 'function'
  ? definePageConfig({ navigationBarTitleText: '招聘会详情' })
  : { navigationBarTitleText: '招聘会详情' }
