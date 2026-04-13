export default typeof definePageConfig === 'function'
  ? definePageConfig({
      navigationBarTitleText: '招聘会列表',
      navigationBarBackgroundColor: '#ffffff',
      navigationBarTextStyle: 'black'
    })
  : {
      navigationBarTitleText: '招聘会列表',
      navigationBarBackgroundColor: '#ffffff',
      navigationBarTextStyle: 'black'
    };
