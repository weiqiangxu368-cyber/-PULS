export default typeof definePageConfig === 'function'
  ? definePageConfig({
      navigationBarTitleText: '学院工作台',
      navigationBarBackgroundColor: '#DBEAFE',
      navigationBarTextStyle: 'black'
    })
  : {
      navigationBarTitleText: '学院工作台',
      navigationBarBackgroundColor: '#DBEAFE',
      navigationBarTextStyle: 'black'
    }
