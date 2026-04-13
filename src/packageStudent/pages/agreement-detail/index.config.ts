export default typeof definePageConfig === 'function'
  ? definePageConfig({
      navigationBarTitleText: '协议详情',
      navigationBarBackgroundColor: '#DBEAFE',
      navigationBarTextStyle: 'black',
      navigationStyle: 'custom'
    })
  : {
      navigationBarTitleText: '协议详情',
      navigationBarBackgroundColor: '#DBEAFE',
      navigationBarTextStyle: 'black',
      navigationStyle: 'custom'
    }
