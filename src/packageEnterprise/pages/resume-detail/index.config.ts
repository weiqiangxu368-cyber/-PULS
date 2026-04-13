export default typeof definePageConfig === 'function'
  ? definePageConfig({
      navigationBarTitleText: '简历详情',
      navigationBarBackgroundColor: '#ffffff',
      navigationBarTextStyle: 'black'
    })
  : {
      navigationBarTitleText: '简历详情',
      navigationBarBackgroundColor: '#ffffff',
      navigationBarTextStyle: 'black'
    }
