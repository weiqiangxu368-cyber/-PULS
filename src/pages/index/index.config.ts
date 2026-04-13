export default typeof definePageConfig === 'function'
  ? definePageConfig({
      navigationBarTitleText: '就业服务',
      navigationBarBackgroundColor: '#DBEAFE',
      navigationBarTextStyle: 'black'
    })
  : {
      navigationBarTitleText: '就业服务',
      navigationBarBackgroundColor: '#DBEAFE',
      navigationBarTextStyle: 'black'
    }
