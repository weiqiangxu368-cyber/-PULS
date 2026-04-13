export default typeof definePageConfig === 'function'
  ? definePageConfig({
      navigationBarTitleText: 'AI岗位匹配',
      navigationBarBackgroundColor: '#DBEAFE',
      navigationBarTextStyle: 'black'
    })
  : {
      navigationBarTitleText: 'AI岗位匹配',
      navigationBarBackgroundColor: '#DBEAFE',
      navigationBarTextStyle: 'black'
    };
