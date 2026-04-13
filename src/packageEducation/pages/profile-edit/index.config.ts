export default typeof definePageConfig === 'function'
  ? definePageConfig({
      navigationBarTitleText: '编辑个人信息',
      navigationBarBackgroundColor: '#DBEAFE',
      navigationBarTextStyle: 'black',
    })
  : {
      navigationBarTitleText: '编辑个人信息',
      navigationBarBackgroundColor: '#DBEAFE',
      navigationBarTextStyle: 'black',
    }
