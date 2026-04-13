export default typeof definePageConfig === 'function'
  ? definePageConfig({
      navigationBarTitleText: '招聘会汇总报表',
      navigationBarBackgroundColor: '#DBEAFE',
      navigationBarTextStyle: 'black',
      enablePullDownRefresh: true
    })
  : {
      navigationBarTitleText: '招聘会汇总报表',
      navigationBarBackgroundColor: '#DBEAFE',
      navigationBarTextStyle: 'black',
      enablePullDownRefresh: true
    }
