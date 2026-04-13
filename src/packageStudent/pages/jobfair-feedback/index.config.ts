export default typeof definePageConfig === 'function'
  ? definePageConfig({
      navigationBarTitleText: '参会反馈',
      navigationBarBackgroundColor: '#DBEAFE',
      navigationBarTextStyle: 'black'
    })
  : {
      navigationBarTitleText: '参会反馈',
      navigationBarBackgroundColor: '#DBEAFE',
      navigationBarTextStyle: 'black'
    }
