import type { UserConfigExport } from "@tarojs/cli"

export default {
  mini: {
    debugReact: true,
  },
  h5: {
    // 开发模式性能优化 - 禁用热更新避免编译卡住
    devServer: {
      open: false,
      compress: true,
      hot: false,
      websocket: false
    } as any,
    // 禁用 source map 加速编译
    sourceMapType: '' as any,
    // 优化 CSS 提取
    miniCssExtractPluginOption: {
      ignoreOrder: true
    }
  }
} satisfies UserConfigExport<'vite'>
