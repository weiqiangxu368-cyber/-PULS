export default typeof definePageConfig === 'function'
  ? definePageConfig({
      navigationBarTitleText: '我的投递',
      navigationBarBackgroundColor: '#ffffff',
      navigationBarTextStyle: 'black'
    })
  : {
      navigationBarTitleText: '我的投递',
      navigationBarBackgroundColor: '#ffffff',
      navigationBarTextStyle: 'black'
    }
