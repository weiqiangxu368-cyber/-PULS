export default typeof definePageConfig === 'function'
  ? definePageConfig({
      navigationBarTitleText: '账号设置',
      navigationBarBackgroundColor: '#ffffff',
      navigationBarTextStyle: 'black'
    })
  : {
      navigationBarTitleText: '账号设置',
      navigationBarBackgroundColor: '#ffffff',
      navigationBarTextStyle: 'black'
    };
