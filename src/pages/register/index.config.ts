export default typeof definePageConfig === 'function'
  ? definePageConfig({
    navigationBarTitleText: '注册',
    navigationStyle: 'custom',
  })
  : {
    navigationBarTitleText: '注册',
    navigationStyle: 'custom',
  };
