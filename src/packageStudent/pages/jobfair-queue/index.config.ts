export default typeof definePageConfig === 'function'
  ? definePageConfig({
      navigationBarTitleText: '面试排队',
      navigationBarBackgroundColor: '#DBEAFE',
      navigationBarTextStyle: 'black'
    })
  : {
      navigationBarTitleText: '面试排队',
      navigationBarBackgroundColor: '#DBEAFE',
      navigationBarTextStyle: 'black'
    }
