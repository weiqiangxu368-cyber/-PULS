export default typeof definePageConfig === 'function'
  ? definePageConfig({
      navigationBarTitleText: '就业统计',
      navigationBarBackgroundColor: '#ffffff',
      navigationBarTextStyle: 'black'
    })
  : {
      navigationBarTitleText: '就业统计',
      navigationBarBackgroundColor: '#ffffff',
      navigationBarTextStyle: 'black'
    };
