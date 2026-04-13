export default typeof definePageConfig === 'function'
  ? definePageConfig({
      navigationBarTitleText: '学生详情',
      navigationBarBackgroundColor: '#ffffff',
      navigationBarTextStyle: 'black'
    })
  : {
      navigationBarTitleText: '学生详情',
      navigationBarBackgroundColor: '#ffffff',
      navigationBarTextStyle: 'black'
    };
