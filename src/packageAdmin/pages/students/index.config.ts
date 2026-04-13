export default typeof definePageConfig === 'function'
  ? definePageConfig({
      navigationBarTitleText: '学生数据',
      enablePullDownRefresh: true
    })
  : {
      navigationBarTitleText: '学生数据',
      enablePullDownRefresh: true
    }
