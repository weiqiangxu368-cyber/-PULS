export default typeof definePageConfig === 'function'
  ? definePageConfig({ navigationBarTitleText: '批量导入' })
  : { navigationBarTitleText: '批量导入' }
