export default typeof definePageConfig === 'function'
  ? definePageConfig({
      navigationBarTitleText: '报表导出'
    })
  : {
      navigationBarTitleText: '报表导出'
    }
