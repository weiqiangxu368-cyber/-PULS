export default typeof definePageConfig === 'function'
  ? definePageConfig({
      navigationBarTitleText: '通知详情',
      navigationBarBackgroundColor: '#FFFFFF',
      navigationBarTextStyle: 'black',
    })
  : {
      navigationBarTitleText: '通知详情',
      navigationBarBackgroundColor: '#FFFFFF',
      navigationBarTextStyle: 'black',
    }
