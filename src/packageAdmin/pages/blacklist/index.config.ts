export default typeof definePageConfig === 'function'
  ? definePageConfig({
      navigationBarTitleText: '企业黑名单',
    })
  : {
      navigationBarTitleText: '企业黑名单',
    };
