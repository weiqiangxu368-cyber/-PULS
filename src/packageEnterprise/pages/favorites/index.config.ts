export default typeof definePageConfig === 'function'
  ? definePageConfig({
      navigationBarTitleText: '简历收藏',
      navigationBarBackgroundColor: '#ffffff',
      navigationBarTextStyle: 'black'
    })
  : {
      navigationBarTitleText: '简历收藏',
      navigationBarBackgroundColor: '#ffffff',
      navigationBarTextStyle: 'black'
    };
