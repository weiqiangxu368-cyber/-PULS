export default typeof definePageConfig === 'function'
  ? definePageConfig({ 
      navigationBarTitleText: '双选会',
      navigationBarBackgroundColor: '#BFDBFE',
      navigationBarTextStyle: 'black'
    })
  : { 
      navigationBarTitleText: '双选会',
      navigationBarBackgroundColor: '#BFDBFE',
      navigationBarTextStyle: 'black'
    }
