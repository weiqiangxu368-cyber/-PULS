export default typeof definePageConfig === 'function'
  ? definePageConfig({
      navigationBarTitleText: '面试日程',
      navigationBarBackgroundColor: '#ffffff',
      navigationBarTextStyle: 'black'
    })
  : {
      navigationBarTitleText: '面试日程',
      navigationBarBackgroundColor: '#ffffff',
      navigationBarTextStyle: 'black'
    };
