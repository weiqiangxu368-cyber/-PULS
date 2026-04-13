export default typeof definePageConfig === 'function'
  ? definePageConfig({
      navigationBarTitleText: '编辑角色',
      enableShareAppMessage: false,
      enableShareTimeline: false,
    })
  : {
      navigationBarTitleText: '编辑角色',
      enableShareAppMessage: false,
      enableShareTimeline: false,
    }
