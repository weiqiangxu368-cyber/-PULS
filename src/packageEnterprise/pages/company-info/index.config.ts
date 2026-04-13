export default typeof definePageConfig === 'function'
  ? definePageConfig({
      navigationBarTitleText: '企业信息',
      navigationBarBackgroundColor: '#ffffff',
      navigationBarTextStyle: 'black'
    })
  : {
      navigationBarTitleText: '企业信息',
      navigationBarBackgroundColor: '#ffffff',
      navigationBarTextStyle: 'black'
    };
