export default typeof definePageConfig === 'function'
  ? definePageConfig({
      navigationBarTitleText: 'AI简历制作',
      navigationBarBackgroundColor: '#DBEAFE',
      navigationBarTextStyle: 'black'
    })
  : {
      navigationBarTitleText: 'AI简历制作',
      navigationBarBackgroundColor: '#DBEAFE',
      navigationBarTextStyle: 'black'
    };
