export type ThemeMode = 'light' | 'dark' | 'system'
export type FileFormat = 'txt' | 'md'
export type AIProvider = 'aliyun' | 'dify' | 'default'
export type CalendarView = 'month' | 'week'

export interface UserConfig {
  avatar: string
  name: string
  fontSize: number
  lineHeight: number
  selectionColor: string
  theme: ThemeMode
  aiProvider: AIProvider
  aliyunConfig: AIProviderConfig
  difyConfig: AIProviderConfig
}

export interface AIProviderConfig {
  endpoint: string
  appId: string
  apiKey: string
}

export interface PromptGroup {
  id: string
  name: string
  files: PromptFile[]
  createdAt: number
}

export interface PromptFile {
  id: string
  name: string
  content: string
  format: FileFormat
  createdAt: number
  updatedAt: number
}

export interface CalendarEvent {
  id: string
  date: string
  items: CalendarItem[]
}

export interface CalendarItem {
  id: string
  text: string
  completed: boolean
}

export interface ClipboardItem {
  id: string
  content: string
  timestamp: number
  type: 'copy' | 'cut'
}

export interface Template {
  id: string
  name: string
  content: string
  createdAt: number
}

export interface Draft {
  content: string
  format: FileFormat
  updatedAt: number
}

export interface Framework {
  id: string
  name: string
  abbreviation: string
  description: string
  components: FrameworkComponent[]
  scenarios: string[]
}

export interface FrameworkComponent {
  name: string
  nameCn: string
  description: string
}
