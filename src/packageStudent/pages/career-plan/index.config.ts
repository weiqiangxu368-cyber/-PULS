export default typeof definePageConfig === 'function'
  ? definePageConfig({
      navigationBarTitleText: '职业规划',
      navigationBarBackgroundColor: '#9333EA',
      navigationBarTextStyle: 'white',
      navigationStyle: 'custom'
    })
  : {
      navigationBarTitleText: '职业规划',
      navigationBarBackgroundColor: '#9333EA',
      navigationBarTextStyle: 'white',
      navigationStyle: 'custom'
    }
