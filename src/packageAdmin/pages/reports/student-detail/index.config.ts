export default typeof definePageConfig === 'function'
  ? definePageConfig({
      navigationBarTitleText: '学生就业明细报表',
      navigationBarBackgroundColor: '#DBEAFE',
      navigationBarTextStyle: 'black',
      enablePullDownRefresh: true
    })
  : {
      navigationBarTitleText: '学生就业明细报表',
      navigationBarBackgroundColor: '#DBEAFE',
      navigationBarTextStyle: 'black',
      enablePullDownRefresh: true
    }
