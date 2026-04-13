export default typeof definePageConfig === 'function'
  ? definePageConfig({
      navigationBarTitleText: '企业认证',
      navigationBarBackgroundColor: '#ffffff',
      navigationBarTextStyle: 'black'
    })
  : {
      navigationBarTitleText: '企业认证',
      navigationBarBackgroundColor: '#ffffff',
      navigationBarTextStyle: 'black'
    };
