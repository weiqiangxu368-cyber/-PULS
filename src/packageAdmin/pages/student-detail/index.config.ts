export default typeof definePageConfig === 'function'
  ? definePageConfig({
      navigationBarTitleText: '学生详情'
    })
  : {
      navigationBarTitleText: '学生详情'
    }
