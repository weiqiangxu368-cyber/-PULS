export default typeof definePageConfig === 'function'
  ? definePageConfig({
      navigationBarTitleText: '简历预览'
    })
  : { navigationBarTitleText: '简历预览' }
