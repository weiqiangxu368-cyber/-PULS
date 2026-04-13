export default typeof definePageConfig === 'function'
  ? definePageConfig({
      navigationBarTitleText: '高校详情',
      navigationBarBackgroundColor: '#DBEAFE',
      navigationBarTextStyle: 'black'
    })
  : {
      navigationBarTitleText: '高校详情',
      navigationBarBackgroundColor: '#DBEAFE',
      navigationBarTextStyle: 'black'
    }
