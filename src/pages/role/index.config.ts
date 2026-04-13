export default typeof definePageConfig === 'function'
  ? definePageConfig({
      navigationBarTitleText: '就业平台',
      navigationBarBackgroundColor: '#DBEAFE',
      navigationBarTextStyle: 'black'
    })
  : {
      navigationBarTitleText: '就业平台',
      navigationBarBackgroundColor: '#DBEAFE',
      navigationBarTextStyle: 'black'
    }
