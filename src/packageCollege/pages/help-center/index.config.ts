export default typeof definePageConfig === 'function'
  ? definePageConfig({
      navigationBarTitleText: '帮助中心',
      navigationBarBackgroundColor: '#ffffff',
      navigationBarTextStyle: 'black'
    })
  : {
      navigationBarTitleText: '帮助中心',
      navigationBarBackgroundColor: '#ffffff',
      navigationBarTextStyle: 'black'
    };
