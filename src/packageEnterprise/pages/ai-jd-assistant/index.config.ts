export default typeof definePageConfig === 'function'
  ? definePageConfig({
      navigationBarTitleText: 'AI JD助手',
      navigationBarBackgroundColor: '#ffffff',
      navigationBarTextStyle: 'black'
    })
  : {
      navigationBarTitleText: 'AI JD助手',
      navigationBarBackgroundColor: '#ffffff',
      navigationBarTextStyle: 'black'
    };
