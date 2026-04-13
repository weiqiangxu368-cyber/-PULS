export default typeof definePageConfig === 'function'
  ? definePageConfig({
      navigationBarTitleText: '消息中心',
      navigationBarBackgroundColor: '#ffffff',
      navigationBarTextStyle: 'black'
    })
  : {
      navigationBarTitleText: '消息中心',
      navigationBarBackgroundColor: '#ffffff',
      navigationBarTextStyle: 'black'
    };
