/**
 * 认证状态管理
 */
import { defineStore } from 'pinia'
import { ref, computed } from 'vue'
import { storage } from '@/utils/storage'
import { STORAGE_KEYS } from '@/utils/config'
import { logout as apiLogout, getUserInfo } from '@/api/auth'
import { usePageStore } from '@/stores/page'

export const useAuthStore = defineStore('auth', () => {
    // 状态
    const user = ref(null)
    const token = ref(null)

    // 计算属性
    const isLoggedIn = computed(() => !!token.value && !!user.value)

    // 初始化：从localStorage恢复状态，并从后端刷新用户信息
    const init = () => {
        const savedToken = storage.get(STORAGE_KEYS.TOKEN)
        const savedUser = storage.get(STORAGE_KEYS.USER_INFO)

        if (savedToken && savedUser) {
            token.value = savedToken
            user.value = savedUser
            refreshUser().catch(() => {})
        }
    }

    // 登录
    const login = (userInfo, userToken) => {
        if (user.value?.uid !== userInfo.uid) usePageStore().clear()
        user.value = userInfo
        token.value = userToken

        // 保存到localStorage
        storage.set(STORAGE_KEYS.TOKEN, userToken)
        storage.set(STORAGE_KEYS.USER_INFO, userInfo)
    }

    const clearSession = () => {
        usePageStore().clear()
        user.value = null
        token.value = null
        storage.remove(STORAGE_KEYS.TOKEN)
        storage.remove(STORAGE_KEYS.USER_INFO)
    }

    // A private read can report a missing session inside an HTTP 200 response.
    // Never invalidate a newer sign-in or call the logout API on a rejected token.
    const expireSession = (error, requestToken) => {
        if (Number(error?.code) !== 40001 && error?.response?.status !== 401) return false
        const current = storage.get(STORAGE_KEYS.TOKEN)
        if (token.value !== requestToken || (current && current !== requestToken)) return false
        clearSession()
        return true
    }

    // 登出
    const logout = async () => {
        try {
            await apiLogout()
        } catch (error) {
            console.error('Logout API error:', error)
        } finally {
            clearSession()
        }
    }

    // 更新用户信息
    const updateUser = (userInfo) => {
        user.value = { ...user.value, ...userInfo }
        storage.set(STORAGE_KEYS.USER_INFO, user.value)
    }

    // 通过后端 /space/getUserInfo 刷新用户信息
    const refreshUser = async () => {
        if (!user.value?.uid) return
        const requestToken = token.value

        try {
            const data = await getUserInfo(user.value.uid)
            // getUserInfo also returns public profiles after expiry.
            if (!requestToken || token.value !== requestToken || storage.get(STORAGE_KEYS.TOKEN) !== requestToken) return
            const userInfo = {
                uid: data.uid,
                username: data.username,
                displayName: data.display_name,
                avatar: data.avatar,
                email: data.email,
            }
            updateUser(userInfo)
            return userInfo
        } catch (error) {
            console.error('Refresh user info error:', error)
            throw error
        }
    }

    // 检查认证状态
    const checkAuth = () => {
        return isLoggedIn.value
    }

    return {
        // 状态
        user,
        token,
        isLoggedIn,

        // 方法
        init,
        login,
        logout,
        expireSession,
        updateUser,
        refreshUser,
        checkAuth
    }
})

