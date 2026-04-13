export default typeof definePageConfig === 'function'
  ? definePageConfig({
      navigationBarTitleText: '岗位管理'
    })
  : { navigationBarTitleText: '岗位管理' };
