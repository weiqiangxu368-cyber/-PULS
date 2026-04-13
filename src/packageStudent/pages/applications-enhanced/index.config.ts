export default typeof definePageConfig === 'function'
  ? definePageConfig({
      navigationBarTitleText: '投递记录',
      enablePullDownRefresh: true,
      backgroundTextStyle: 'dark'
    })
  : {
      navigationBarTitleText: '投递记录',
      enablePullDownRefresh: true,
      backgroundTextStyle: 'dark'
    }
