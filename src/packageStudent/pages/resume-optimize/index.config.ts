export default typeof definePageConfig === 'function'
  ? definePageConfig({
      navigationBarTitleText: 'AI简历优化',
      navigationBarBackgroundColor: '#DBEAFE',
      navigationBarTextStyle: 'black'
    })
  : {
      navigationBarTitleText: 'AI简历优化',
      navigationBarBackgroundColor: '#DBEAFE',
      navigationBarTextStyle: 'black'
    };
