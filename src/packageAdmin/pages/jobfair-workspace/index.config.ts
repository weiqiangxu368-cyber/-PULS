export default typeof definePageConfig === 'function'
  ? definePageConfig({
      navigationBarTitleText: '招聘会工作台',
      enablePullDownRefresh: true,
    })
  : {
      navigationBarTitleText: '招聘会工作台',
      enablePullDownRefresh: true,
    }
