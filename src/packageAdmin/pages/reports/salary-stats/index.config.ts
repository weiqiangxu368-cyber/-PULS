export default typeof definePageConfig === 'function'
  ? definePageConfig({
      navigationBarTitleText: '薪资统计报表',
      navigationBarBackgroundColor: '#DBEAFE',
      navigationBarTextStyle: 'black',
      enablePullDownRefresh: true
    })
  : {
      navigationBarTitleText: '薪资统计报表',
      navigationBarBackgroundColor: '#DBEAFE',
      navigationBarTextStyle: 'black',
      enablePullDownRefresh: true
    }
