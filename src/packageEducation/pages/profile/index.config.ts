export default typeof definePageConfig === 'function'
  ? definePageConfig({
      navigationBarTitleText: '个人中心',
      navigationBarBackgroundColor: '#DBEAFE',
      navigationBarTextStyle: 'black'
    })
  : {
      navigationBarTitleText: '个人中心',
      navigationBarBackgroundColor: '#DBEAFE',
      navigationBarTextStyle: 'black'
    }
