export default typeof definePageConfig === 'function'
  ? definePageConfig({
      navigationBarTitleText: '材料详情',
      navigationBarBackgroundColor: '#ffffff',
      navigationBarTextStyle: 'black'
    })
  : {
      navigationBarTitleText: '材料详情',
      navigationBarBackgroundColor: '#ffffff',
      navigationBarTextStyle: 'black'
    };
