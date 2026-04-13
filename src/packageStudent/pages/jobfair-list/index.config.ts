export default typeof definePageConfig === 'function'
  ? definePageConfig({ navigationBarTitleText: '校园招聘会' })
  : { navigationBarTitleText: '校园招聘会' }
