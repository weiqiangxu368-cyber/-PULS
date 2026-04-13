export default typeof definePageConfig === 'function'
  ? definePageConfig({
      navigationBarTitleText: '数据导入',
    })
  : {
      navigationBarTitleText: '数据导入',
    }
