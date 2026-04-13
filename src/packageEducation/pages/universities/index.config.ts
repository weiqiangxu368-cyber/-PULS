export default typeof definePageConfig === 'function'
  ? definePageConfig({
      navigationBarTitleText: '高校管理',
      navigationBarBackgroundColor: '#DBEAFE',
      navigationBarTextStyle: 'black'
    })
  : {
      navigationBarTitleText: '高校管理',
      navigationBarBackgroundColor: '#DBEAFE',
      navigationBarTextStyle: 'black'
    }
