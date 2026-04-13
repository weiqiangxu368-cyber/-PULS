export default typeof definePageConfig === 'function'
  ? definePageConfig({
      navigationBarTitleText: '校园招聘',
    })
  : {
      navigationBarTitleText: '校园招聘',
    }
