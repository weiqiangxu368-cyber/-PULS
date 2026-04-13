export default typeof definePageConfig === 'function'
  ? definePageConfig({
      navigationBarTitleText: '简历管理'
    })
  : { navigationBarTitleText: '简历管理' };
