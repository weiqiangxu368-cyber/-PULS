export default typeof definePageConfig === 'function'
  ? definePageConfig({
      navigationBarTitleText: '就业协议',
      navigationBarBackgroundColor: '#ffffff',
      navigationBarTextStyle: 'black'
    })
  : {
      navigationBarTitleText: '就业协议',
      navigationBarBackgroundColor: '#ffffff',
      navigationBarTextStyle: 'black'
    }
