export default typeof definePageConfig === 'function'
  ? definePageConfig({ navigationBarTitleText: '数据备份' })
  : { navigationBarTitleText: '数据备份' }
