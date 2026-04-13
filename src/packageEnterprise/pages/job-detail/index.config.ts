export default typeof definePageConfig === 'function'
  ? definePageConfig({
      navigationBarTitleText: '岗位详情',
      navigationBarBackgroundColor: '#ffffff',
      navigationBarTextStyle: 'black'
    })
  : {
      navigationBarTitleText: '岗位详情',
      navigationBarBackgroundColor: '#ffffff',
      navigationBarTextStyle: 'black'
    };
