export default typeof definePageConfig === 'function'
  ? definePageConfig({
      navigationBarTitleText: '展位地图',
      navigationBarBackgroundColor: '#DBEAFE',
      navigationBarTextStyle: 'black'
    })
  : {
      navigationBarTitleText: '展位地图',
      navigationBarBackgroundColor: '#DBEAFE',
      navigationBarTextStyle: 'black'
    }
