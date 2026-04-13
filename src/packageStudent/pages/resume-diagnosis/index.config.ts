export default typeof definePageConfig === 'function'
  ? definePageConfig({
      navigationBarTitleText: 'AI简历诊断',
      navigationBarBackgroundColor: '#DBEAFE',
      navigationBarTextStyle: 'black'
    })
  : {
      navigationBarTitleText: 'AI简历诊断',
      navigationBarBackgroundColor: '#DBEAFE',
      navigationBarTextStyle: 'black'
    };
