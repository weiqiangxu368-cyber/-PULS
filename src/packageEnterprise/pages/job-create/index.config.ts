export default typeof definePageConfig === 'function'
  ? definePageConfig({
      navigationBarTitleText: '发布岗位',
      navigationBarBackgroundColor: '#ffffff',
      navigationBarTextStyle: 'black'
    })
  : {
      navigationBarTitleText: '发布岗位',
      navigationBarBackgroundColor: '#ffffff',
      navigationBarTextStyle: 'black'
    };
