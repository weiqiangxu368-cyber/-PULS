// 大屏模式配置 - 全屏展示，隐藏导航栏
export default typeof definePageConfig === 'function'
  ? definePageConfig({
      navigationBarTitleText: '现场管理大屏',
      navigationStyle: 'custom', // 自定义导航栏（全屏）
      navigationBarTextStyle: 'white',
      backgroundColor: '#f5f5f5',
      enablePullDownRefresh: false, // 禁用下拉刷新（大屏模式不需要）
    })
  : {
      navigationBarTitleText: '现场管理大屏',
      navigationStyle: 'custom',
      navigationBarTextStyle: 'white',
      backgroundColor: '#f5f5f5',
      enablePullDownRefresh: false,
    };
