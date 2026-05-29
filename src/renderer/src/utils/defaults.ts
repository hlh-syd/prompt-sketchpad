import type { UserConfig, Draft } from '@renderer/types'

export const defaultUserConfig: UserConfig = {
  avatar: '',
  name: '用户',
  fontSize: 15,
  lineHeight: 1.6,
  selectionColor: '#F0A030',
  theme: 'light',
  aiProvider: 'default',
  aliyunConfig: {
    endpoint: '',
    appId: '',
    apiKey: '',
  },
  difyConfig: {
    endpoint: '',
    appId: '',
    apiKey: '',
  },
}

export const defaultDraft: Draft = {
  content: '',
  format: 'txt',
  updatedAt: Date.now(),
}
