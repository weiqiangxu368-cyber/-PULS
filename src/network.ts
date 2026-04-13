import Taro from '@tarojs/taro'

/**
 * 网络请求模块
 * 封装 Taro.request、Taro.uploadFile、Taro.downloadFile，自动添加项目域名前缀和认证token
 * 如果请求的 url 以 http:// 或 https:// 开头，则不会添加域名前缀
 *
 * IMPORTANT: 项目已经全局注入 PROJECT_DOMAIN
 * IMPORTANT: 除非你需要添加全局参数，如给所有请求加上 header，否则不能修改此文件
 */
export namespace Network {
    const createUrl = (url: string): string => {
        if (url.startsWith('http://') || url.startsWith('https://')) {
            return url
        }
        
        // H5 环境使用相对路径
        if (Taro.getEnv() === Taro.ENV_TYPE.WEB && url.startsWith('/api')) {
            return url
        }
        
        // 小程序环境需要完整 URL
        // 使用 PROJECT_DOMAIN 或回退到当前环境域名
        const baseUrl = PROJECT_DOMAIN || ''
        
        // 如果 PROJECT_DOMAIN 为空，尝试使用当前页面域名（仅在运行时可用）
        if (!baseUrl && typeof window !== 'undefined') {
            const origin = window.location.origin
            return `${origin}${url}`
        }
        
        return `${baseUrl}${url}`
    }

    /**
     * 获取请求头，包含认证token
     */
    const getHeaders = (existingHeaders?: Record<string, string>): Record<string, string> => {
        const headers: Record<string, string> = existingHeaders || {}
        
        // 从storage中获取token
        const token = Taro.getStorageSync('token')
        if (token) {
            headers['Authorization'] = `Bearer ${token}`
        }
        
        return headers
    }

    export const request: typeof Taro.request = option => {
        const finalUrl = createUrl(option.url)
        console.log('[Network] request url:', option.url, '-> finalUrl:', finalUrl)
        
        // 根据请求类型设置不同的超时时间
        // 面试报告生成等耗时操作需要更长的超时时间
        let timeout = option.timeout ?? 60000; // 默认 60 秒
        if (option.url.includes('/answer') || option.url.includes('/end')) {
            timeout = option.timeout ?? 120000; // 面试相关操作 120 秒
        }
        
        return Taro.request({
            ...option,
            url: finalUrl,
            header: getHeaders(option.header as Record<string, string>),
            timeout,
        })
    }

    export const uploadFile: typeof Taro.uploadFile = option => {
        return Taro.uploadFile({
            ...option,
            url: createUrl(option.url),
            header: getHeaders(option.header as Record<string, string>),
        })
    }

    export const downloadFile: typeof Taro.downloadFile = option => {
        return Taro.downloadFile({
            ...option,
            url: createUrl(option.url),
        })
    }
}
