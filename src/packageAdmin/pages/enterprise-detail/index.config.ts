export default typeof definePageConfig === 'function'
  ? definePageConfig({
      navigationBarTitleText: '企业详情',
      navigationBarBackgroundColor: '#ffffff',
      navigationBarTextStyle: 'black'
    })
  : {
      navigationBarTitleText: '企业详情',
      navigationBarBackgroundColor: '#ffffff',
      navigationBarTextStyle: 'black'
    };
