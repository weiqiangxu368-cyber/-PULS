export default typeof definePageConfig === 'function'
  ? definePageConfig({
      navigationBarTitleText: '发布招聘会',
      navigationBarBackgroundColor: '#DBEAFE',
      navigationBarTextStyle: 'black'
    })
  : {
      navigationBarTitleText: '发布招聘会',
      navigationBarBackgroundColor: '#DBEAFE',
      navigationBarTextStyle: 'black'
    }
