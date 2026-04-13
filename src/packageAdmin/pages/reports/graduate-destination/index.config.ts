export default typeof definePageConfig === 'function'
  ? definePageConfig({
      navigationBarTitleText: '毕业生去向统计',
      navigationBarBackgroundColor: '#DBEAFE',
      navigationBarTextStyle: 'black',
      enablePullDownRefresh: true
    })
  : {
      navigationBarTitleText: '毕业生去向统计',
      navigationBarBackgroundColor: '#DBEAFE',
      navigationBarTextStyle: 'black',
      enablePullDownRefresh: true
    }
