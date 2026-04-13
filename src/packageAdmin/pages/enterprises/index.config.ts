export default typeof definePageConfig === 'function'
  ? definePageConfig({
      navigationBarTitleText: '企业管理',
      navigationBarBackgroundColor: '#ffffff',
      navigationBarTextStyle: 'black'
    })
  : {
      navigationBarTitleText: '企业管理',
      navigationBarBackgroundColor: '#ffffff',
      navigationBarTextStyle: 'black'
    };
