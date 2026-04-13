export default typeof definePageConfig === 'function'
  ? definePageConfig({
      navigationBarTitleText: '数据看板',
      navigationBarBackgroundColor: '#ffffff',
      navigationBarTextStyle: 'black'
    })
  : {
      navigationBarTitleText: '数据看板',
      navigationBarBackgroundColor: '#ffffff',
      navigationBarTextStyle: 'black'
    };
