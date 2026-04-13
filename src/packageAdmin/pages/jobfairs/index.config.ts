export default typeof definePageConfig === 'function'
  ? definePageConfig({
      navigationBarTitleText: '招聘会管理',
      navigationBarBackgroundColor: '#ffffff',
      navigationBarTextStyle: 'black'
    })
  : {
      navigationBarTitleText: '招聘会管理',
      navigationBarBackgroundColor: '#ffffff',
      navigationBarTextStyle: 'black'
    };
