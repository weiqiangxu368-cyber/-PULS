export default typeof definePageConfig === 'function'
  ? definePageConfig({
      navigationBarTitleText: '数据看板',
      navigationBarBackgroundColor: '#DBEAFE',
      navigationBarTextStyle: 'black'
    })
  : {
      navigationBarTitleText: '数据看板',
      navigationBarBackgroundColor: '#DBEAFE',
      navigationBarTextStyle: 'black'
    }
