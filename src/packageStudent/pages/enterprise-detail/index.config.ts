export default typeof definePageConfig === 'function'
  ? definePageConfig({
      navigationBarTitleText: '企业详情',
      navigationStyle: 'default',
    })
  : { navigationBarTitleText: '企业详情' }
