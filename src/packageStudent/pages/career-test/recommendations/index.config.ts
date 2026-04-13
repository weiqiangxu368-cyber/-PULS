export default typeof definePageConfig === 'function'
  ? definePageConfig({
      navigationBarTitleText: '职业推荐',
    })
  : {
      navigationBarTitleText: '职业推荐',
    }
