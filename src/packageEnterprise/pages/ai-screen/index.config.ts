export default typeof definePageConfig === 'function'
  ? definePageConfig({
      navigationBarTitleText: 'AI简历筛选',
      navigationBarBackgroundColor: '#ffffff',
      navigationBarTextStyle: 'black'
    })
  : {
      navigationBarTitleText: 'AI简历筛选',
      navigationBarBackgroundColor: '#ffffff',
      navigationBarTextStyle: 'black'
    };
