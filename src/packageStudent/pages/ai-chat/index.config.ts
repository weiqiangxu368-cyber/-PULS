export default typeof definePageConfig === 'function'
  ? definePageConfig({ navigationBarTitleText: 'AI问答' })
  : { navigationBarTitleText: 'AI问答' }
