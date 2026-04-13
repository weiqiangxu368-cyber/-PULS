export default typeof definePageConfig === 'function'
  ? definePageConfig({
      navigationBarTitleText: '教育厅工作台',
      navigationBarBackgroundColor: '#DBEAFE',
      navigationBarTextStyle: 'black'
    })
  : {
      navigationBarTitleText: '教育厅工作台',
      navigationBarBackgroundColor: '#DBEAFE',
      navigationBarTextStyle: 'black'
    }
