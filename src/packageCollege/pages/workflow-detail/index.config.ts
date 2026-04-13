export default typeof definePageConfig === 'function'
  ? definePageConfig({
      navigationBarTitleText: '审批详情',
      enableShareAppMessage: false,
      enableShareTimeline: false,
    })
  : {
      navigationBarTitleText: '审批详情',
      enableShareAppMessage: false,
      enableShareTimeline: false,
    }
