export default typeof definePageConfig === 'function'
  ? definePageConfig({
      navigationBarTitleText: '编辑岗位',
      navigationBarBackgroundColor: '#ffffff',
      navigationBarTextStyle: 'black'
    })
  : {
      navigationBarTitleText: '编辑岗位',
      navigationBarBackgroundColor: '#ffffff',
      navigationBarTextStyle: 'black'
    };
