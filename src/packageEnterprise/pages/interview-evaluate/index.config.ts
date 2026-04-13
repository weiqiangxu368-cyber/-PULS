export default typeof definePageConfig === 'function'
  ? definePageConfig({
      navigationBarTitleText: '面试评价',
      navigationBarBackgroundColor: '#ffffff',
      navigationBarTextStyle: 'black'
    })
  : {
      navigationBarTitleText: '面试评价',
      navigationBarBackgroundColor: '#ffffff',
      navigationBarTextStyle: 'black'
    };
