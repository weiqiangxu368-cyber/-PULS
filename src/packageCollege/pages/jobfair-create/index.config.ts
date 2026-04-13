export default typeof definePageConfig === 'function'
  ? definePageConfig({ navigationBarTitleText: '申请招聘会' })
  : { navigationBarTitleText: '申请招聘会' }
