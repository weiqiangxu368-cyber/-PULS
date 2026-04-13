export default typeof definePageConfig === 'function'
  ? definePageConfig({
      navigationBarTitleText: '我的预约',
      navigationBarBackgroundColor: '#DBEAFE',
      navigationBarTextStyle: 'black'
    })
  : {
      navigationBarTitleText: '我的预约',
      navigationBarBackgroundColor: '#DBEAFE',
      navigationBarTextStyle: 'black'
    }
