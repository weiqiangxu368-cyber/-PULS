export default typeof definePageConfig === 'function'
  ? definePageConfig({ navigationBarTitleText: '批量下载' })
  : { navigationBarTitleText: '批量下载' }
