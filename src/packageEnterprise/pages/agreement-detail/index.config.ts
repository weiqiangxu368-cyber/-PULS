export default typeof definePageConfig === 'function'
  ? definePageConfig({
      navigationBarTitleText: '协议详情',
      navigationBarBackgroundColor: '#DBEAFE',
      navigationBarTextStyle: 'black',
      backgroundColor: '#f5f5f5',
    })
  : {
      navigationBarTitleText: '协议详情',
      navigationBarBackgroundColor: '#DBEAFE',
      navigationBarTextStyle: 'black',
      backgroundColor: '#f5f5f5',
    }
