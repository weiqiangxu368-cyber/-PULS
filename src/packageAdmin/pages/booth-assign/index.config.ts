export default typeof definePageConfig === 'function'
  ? definePageConfig({
      navigationBarTitleText: '展位分配',
      enablePullDownRefresh: true,
    })
  : {
      navigationBarTitleText: '展位分配',
      enablePullDownRefresh: true,
    }
