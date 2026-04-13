export default typeof definePageConfig === 'function'
  ? definePageConfig({
      navigationBarTitleText: '安排面试',
      navigationBarBackgroundColor: '#ffffff',
      navigationBarTextStyle: 'black'
    })
  : {
      navigationBarTitleText: '安排面试',
      navigationBarBackgroundColor: '#ffffff',
      navigationBarTextStyle: 'black'
    };
