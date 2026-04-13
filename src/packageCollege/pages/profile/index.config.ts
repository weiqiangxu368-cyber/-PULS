export default typeof definePageConfig === 'function'
  ? definePageConfig({
      navigationBarTitleText: '个人中心',
      navigationBarBackgroundColor: '#ffffff',
      navigationBarTextStyle: 'black'
    })
  : {
      navigationBarTitleText: '个人中心',
      navigationBarBackgroundColor: '#ffffff',
      navigationBarTextStyle: 'black'
    };
