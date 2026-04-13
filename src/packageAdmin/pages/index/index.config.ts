export default typeof definePageConfig === 'function'
  ? definePageConfig({
      navigationBarTitleText: '招就处',
      navigationBarBackgroundColor: '#DBEAFE',
      navigationBarTextStyle: 'black'
    })
  : {
      navigationBarTitleText: '招就处',
      navigationBarBackgroundColor: '#DBEAFE',
      navigationBarTextStyle: 'black'
    }
