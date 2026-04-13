export default typeof definePageConfig === 'function'
  ? definePageConfig({
      navigationBarTitleText: '现场管理',
      enablePullDownRefresh: true,
    })
  : {
      navigationBarTitleText: '现场管理',
      enablePullDownRefresh: true,
    }
