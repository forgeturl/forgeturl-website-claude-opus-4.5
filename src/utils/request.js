/**
 * HTTP请求封装
 */
import axios from 'axios'
import { API_BASE_URL, STORAGE_KEYS } from './config'
import { storage, sessionStorage as sessionStore } from './storage'
import i18n from '@/i18n'

const isWorkspaceRead = url => url === '/space/getMySpace' || url === '/space/getPage' || url === '/space/profile'

// 创建axios实例
const request = axios.create({
    baseURL: API_BASE_URL,
    timeout: 30000,
    withCredentials: true, // 允许跨域请求携带凭证（cookies、自定义headers等）
    headers: {
        'Content-Type': 'application/json'
    }
})

// 请求拦截器
request.interceptors.request.use(
    (config) => {
        // 添加X-Token
        const token = storage.get(STORAGE_KEYS.TOKEN)
        if (token) {
            config.headers['X-Token'] = token
        }

        // 添加X-Forget-Cookie（用于登录流程）
        const forgetCookie = sessionStore.get(STORAGE_KEYS.FORGET_COOKIE)
        if (forgetCookie) {
            config.headers['X-Forget-Cookie'] = forgetCookie
        }

        return config
    },
    (error) => {
        console.error('Request error:', error)
        return Promise.reject(error)
    }
)

// 响应拦截器
request.interceptors.response.use(
    (response) => {
        // 保存响应头中的X-Token
        const token = response.headers['x-token']
        if (token) {
            storage.set(STORAGE_KEYS.TOKEN, token)
        }

        // 保存响应头中的X-Forget-Cookie
        const forgetCookie = response.headers['x-forget-cookie']
        if (forgetCookie) {
            sessionStore.set(STORAGE_KEYS.FORGET_COOKIE, forgetCookie)
        }

        // 处理响应数据
        const data = response.data

        // 如果是标准API响应格式 {code: 1, data: {...}}
        if (data && typeof data === 'object' && 'code' in data) {
            if (data.code === 1) {
                return data.data || data
            } else {
                // 业务错误
                const fallback = isWorkspaceRead(response.config.url) ? i18n.global.t('page.failedToLoadPage') : 'Request failed'
                const error = new Error(data.msg || data.message || fallback)
                error.code = data.code
                error.data = data
                return Promise.reject(error)
            }
        }

        return data
    },
    (error) => {
        // Let the workspace handle a 401 just like code 40001, keeping the return URL.
        if (error.response?.status === 401 && isWorkspaceRead(error.config?.url)
            && /^\/(?:my\/?$|profile\/?$|page\/)/.test(window.location.pathname)) {
            return Promise.reject(error)
        }
        console.error('Response error:', error)

        // 处理HTTP错误
        if (error.response) {
            const status = error.response.status
            const data = error.response.data

            switch (status) {
                case 401:
                    // 未授权，清除token并跳转到首页
                    storage.remove(STORAGE_KEYS.TOKEN)
                    storage.remove(STORAGE_KEYS.USER_INFO)
                    if (window.location.pathname !== '/' && !window.location.pathname.startsWith('/share/')) {
                        window.location.href = '/'
                    }
                    break
                case 403:
                    console.error('没有权限访问')
                    break
                case 404:
                    console.error('请求的资源不存在')
                    break
                case 500:
                    console.error('服务器错误')
                    break
                default:
                    console.error(`请求失败: ${status}`)
            }

            // 如果响应中有错误信息，使用它
            if (data && data.msg) {
                error.message = data.msg
            }
        } else if (error.request) {
            error.message = 'Network error. Please check your connection.'
        }

        return Promise.reject(error)
    }
)

export default request
