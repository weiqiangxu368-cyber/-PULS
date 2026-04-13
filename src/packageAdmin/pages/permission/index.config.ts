export default typeof definePageConfig === 'function'
  ? definePageConfig({
      navigationBarTitleText: '权限管理',
      enableShareAppMessage: false,
      enableShareTimeline: false,
    })
  : {
      navigationBarTitleText: '权限管理',
      enableShareAppMessage: false,
      enableShareTimeline: false,
    }
