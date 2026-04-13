export default typeof definePageConfig === 'function'
  ? definePageConfig({
      navigationBarTitleText: '审批工作台',
      enableShareAppMessage: false,
      enableShareTimeline: false,
    })
  : {
      navigationBarTitleText: '审批工作台',
      enableShareAppMessage: false,
      enableShareTimeline: false,
    }
