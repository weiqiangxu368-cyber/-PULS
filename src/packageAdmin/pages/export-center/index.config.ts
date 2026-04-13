export default typeof definePageConfig === 'function'
  ? definePageConfig({
      navigationBarTitleText: '数据导出',
      enablePullDownRefresh: true,
    })
  : {
      navigationBarTitleText: '数据导出',
      enablePullDownRefresh: true,
    }
