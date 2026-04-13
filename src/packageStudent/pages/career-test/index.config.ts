export default typeof definePageConfig === 'function'
  ? definePageConfig({
      navigationBarTitleText: '职业测评',
    })
  : {
      navigationBarTitleText: '职业测评',
    }
