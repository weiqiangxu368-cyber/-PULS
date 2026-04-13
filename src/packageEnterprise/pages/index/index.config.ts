export default typeof definePageConfig === 'function'
  ? definePageConfig({
      navigationBarTitleText: '企业招聘',
      navigationBarBackgroundColor: '#DBEAFE',
      navigationBarTextStyle: 'black'
    })
  : {
      navigationBarTitleText: '企业招聘',
      navigationBarBackgroundColor: '#DBEAFE',
      navigationBarTextStyle: 'black'
    }
