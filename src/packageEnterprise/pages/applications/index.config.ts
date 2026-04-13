export default typeof definePageConfig === 'function'
  ? definePageConfig({
      navigationBarTitleText: '投递管理',
      navigationBarBackgroundColor: '#ffffff',
      navigationBarTextStyle: 'black'
    })
  : {
      navigationBarTitleText: '投递管理',
      navigationBarBackgroundColor: '#ffffff',
      navigationBarTextStyle: 'black'
    }
