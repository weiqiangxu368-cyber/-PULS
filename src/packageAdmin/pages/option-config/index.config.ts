export default typeof definePageConfig === 'function'
  ? definePageConfig({
      navigationBarTitleText: '选项配置管理',
    })
  : {
      navigationBarTitleText: '选项配置管理',
    }
