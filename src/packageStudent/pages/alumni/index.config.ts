export default typeof definePageConfig === 'function'
  ? definePageConfig({ navigationBarTitleText: '校友内推' })
  : { navigationBarTitleText: '校友内推' }
