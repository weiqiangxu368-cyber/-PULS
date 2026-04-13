export default typeof definePageConfig === 'function'
  ? definePageConfig({
      navigationBarTitleText: '通知发布',
      enablePullDownRefresh: true,
    })
  : {
      navigationBarTitleText: '通知发布',
      enablePullDownRefresh: true,
    }
