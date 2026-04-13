export default typeof definePageConfig === 'function'
  ? definePageConfig({
      navigationBarTitleText: '招聘会详情',
      navigationBarBackgroundColor: '#ffffff',
      navigationBarTextStyle: 'black'
    })
  : {
      navigationBarTitleText: '招聘会详情',
      navigationBarBackgroundColor: '#ffffff',
      navigationBarTextStyle: 'black'
    };
