export default typeof definePageConfig === 'function'
  ? definePageConfig({
      navigationBarTitleText: '宣讲会',
      navigationBarBackgroundColor: '#BFDBFE',
      navigationBarTextStyle: 'black'
    })
  : {
      navigationBarTitleText: '宣讲会',
      navigationBarBackgroundColor: '#BFDBFE',
      navigationBarTextStyle: 'black'
    };
