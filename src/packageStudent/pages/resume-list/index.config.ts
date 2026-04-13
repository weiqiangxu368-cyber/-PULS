export default typeof definePageConfig === 'function'
  ? definePageConfig({
      navigationBarTitleText: '我的简历',
      enablePullDownRefresh: true,
      backgroundTextStyle: 'dark'
    })
  : {
      navigationBarTitleText: '我的简历',
      enablePullDownRefresh: true,
      backgroundTextStyle: 'dark'
    }
