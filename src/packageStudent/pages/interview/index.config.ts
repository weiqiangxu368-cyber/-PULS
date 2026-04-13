export default typeof definePageConfig === 'function'
  ? definePageConfig({
      navigationBarTitleText: 'AI模拟面试',
      navigationBarBackgroundColor: '#DBEAFE',
      navigationBarTextStyle: 'black'
    })
  : {
      navigationBarTitleText: 'AI模拟面试',
      navigationBarBackgroundColor: '#DBEAFE',
      navigationBarTextStyle: 'black'
    };
