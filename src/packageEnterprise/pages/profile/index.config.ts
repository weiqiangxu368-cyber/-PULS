export default typeof definePageConfig === 'function'
  ? definePageConfig({
      navigationBarTitleText: '企业中心'
    })
  : { navigationBarTitleText: '企业中心' };
