export default typeof definePageConfig === 'function'
  ? definePageConfig({
      navigationBarTitleText: '就业数据中心',
      navigationBarBackgroundColor: '#DBEAFE',
      navigationBarTextStyle: 'black',
      navigationStyle: 'custom'
    })
  : {
      navigationBarTitleText: '就业数据中心',
      navigationBarBackgroundColor: '#DBEAFE',
      navigationBarTextStyle: 'black',
      navigationStyle: 'custom'
    }
