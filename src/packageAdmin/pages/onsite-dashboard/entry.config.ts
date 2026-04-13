export default typeof definePageConfig === 'function'
  ? definePageConfig({
      navigationBarTitleText: '现场管理',
      navigationBarBackgroundColor: '#3b82f6',
      navigationBarTextStyle: 'white',
      backgroundColor: '#3b82f6',
    })
  : {
      navigationBarTitleText: '现场管理',
      navigationBarBackgroundColor: '#3b82f6',
      navigationBarTextStyle: 'white',
      backgroundColor: '#3b82f6',
    };
