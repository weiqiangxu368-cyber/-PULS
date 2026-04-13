export default typeof definePageConfig === 'function'
  ? definePageConfig({
      navigationBarTitleText: '岗位列表',
      enablePullDownRefresh: true,
      backgroundTextStyle: 'dark'
    })
  : { 
      navigationBarTitleText: '岗位列表',
      enablePullDownRefresh: true,
      backgroundTextStyle: 'dark'
    }
