export default typeof definePageConfig === 'function'
  ? definePageConfig({
      navigationBarTitleText: 'AI面试出题',
      navigationBarBackgroundColor: '#ffffff',
      navigationBarTextStyle: 'black'
    })
  : {
      navigationBarTitleText: 'AI面试出题',
      navigationBarBackgroundColor: '#ffffff',
      navigationBarTextStyle: 'black'
    };
