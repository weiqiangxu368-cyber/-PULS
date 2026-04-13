export default typeof definePageConfig === 'function'
  ? definePageConfig({
      navigationBarTitleText: '通知公告',
      navigationBarBackgroundColor: '#DBEAFE',
      navigationBarTextStyle: 'black'
    })
  : {
      navigationBarTitleText: '通知公告',
      navigationBarBackgroundColor: '#DBEAFE',
      navigationBarTextStyle: 'black'
    }
