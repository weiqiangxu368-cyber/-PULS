export default typeof definePageConfig === 'function'
  ? definePageConfig({
      navigationBarTitleText: '消息详情'
    })
  : {
      navigationBarTitleText: '消息详情'
    }
