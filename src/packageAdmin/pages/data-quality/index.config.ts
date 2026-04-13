export default typeof definePageConfig === 'function'
  ? definePageConfig({
      navigationBarTitleText: '数据质量监控',
      enableShareAppMessage: false,
      enableShareTimeline: false,
    })
  : {
      navigationBarTitleText: '数据质量监控',
      enableShareAppMessage: false,
      enableShareTimeline: false,
    }
