import Taro from '@tarojs/taro'
import { createContext, useContext, useState, useEffect, ReactNode } from 'react'

interface UserInfo {
  id: number
  openid?: string
  username?: string
  role: string
  adminRole?: string
  nickname: string
  avatar: string
  phone: string | null
  status: string
  createdAt?: string
}

interface UserState {
  userInfo: UserInfo | null
  token: string
  isLoggedIn: boolean
  setUserInfo: (info: UserInfo) => void
  setToken: (token: string) => void
  logout: () => void
}

const UserContext = createContext<UserState | undefined>(undefined)

export function UserProvider({ children }: { children: ReactNode }) {
  const [userInfo, setUserInfoState] = useState<UserInfo | null>(null)
  const [token, setTokenState] = useState<string>('')

  useEffect(() => {
    // 从本地存储恢复状态
    const savedToken = Taro.getStorageSync('token')
    const savedUserInfo = Taro.getStorageSync('userInfo')
    if (savedToken) {
      setTokenState(savedToken)
    }
    if (savedUserInfo) {
      setUserInfoState(savedUserInfo)
    }
  }, [])

  const setUserInfo = (info: UserInfo) => {
    Taro.setStorageSync('userInfo', info)
    setUserInfoState(info)
  }

  const setToken = (newToken: string) => {
    Taro.setStorageSync('token', newToken)
    setTokenState(newToken)
  }

  const logout = () => {
    Taro.removeStorageSync('token')
    Taro.removeStorageSync('userInfo')
    setUserInfoState(null)
    setTokenState('')
  }

  return (
    <UserContext.Provider
      value={{
        userInfo,
        token,
        isLoggedIn: !!token,
        setUserInfo,
        setToken,
        logout,
      }}
    >
      {children}
    </UserContext.Provider>
  )
}

export function useUserStore<T>(selector: (state: UserState) => T): T {
  const context = useContext(UserContext)
  if (!context) {
    throw new Error('useUserStore must be used within a UserProvider')
  }
  return selector(context)
}
