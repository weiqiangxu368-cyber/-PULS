export default typeof definePageConfig === 'function'
  ? definePageConfig({
      navigationBarTitleText: '岗位审核',
      enablePullDownRefresh: true,
    })
  : {
      navigationBarTitleText: '岗位审核',
      enablePullDownRefresh: true,
    }
