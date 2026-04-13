export default typeof definePageConfig === 'function'
  ? definePageConfig({
      navigationBarTitleText: '人岗匹配',
      navigationBarBackgroundColor: '#ffffff',
      navigationBarTextStyle: 'black'
    })
  : {
      navigationBarTitleText: '人岗匹配',
      navigationBarBackgroundColor: '#ffffff',
      navigationBarTextStyle: 'black'
    };
