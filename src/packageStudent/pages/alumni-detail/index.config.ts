export default typeof definePageConfig === 'function'
  ? definePageConfig({ navigationBarTitleText: '校友详情' })
  : { navigationBarTitleText: '校友详情' }
