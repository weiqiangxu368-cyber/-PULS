export default typeof definePageConfig === 'function'
  ? definePageConfig({
      navigationBarTitleText: 'MBTI测试',
    })
  : {
      navigationBarTitleText: 'MBTI测试',
    }
