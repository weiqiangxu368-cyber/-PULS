export default typeof definePageConfig === 'function'
  ? definePageConfig({ navigationBarTitleText: '审核中心' })
  : { navigationBarTitleText: '审核中心' }
