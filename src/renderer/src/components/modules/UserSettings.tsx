import { useState, useCallback } from 'react'
import { useApp } from '../../contexts/AppContext'
import { useTheme } from '../../contexts/ThemeContext'
import { CrayonInput } from '../crayon/CrayonInput'
import { CrayonSlider } from '../crayon/CrayonSlider'
import { CrayonColorPicker } from '../crayon/CrayonColorPicker'
import { CrayonButton } from '../crayon/CrayonButton'
import { EditIcon, ViewIcon, UserIcon } from '../icons'
import type { AIProvider, AIProviderConfig, ThemeMode } from '../../types'
import './UserSettings.css'

const themeOptions: { value: ThemeMode; label: string }[] = [
  { value: 'light', label: '纸感浅色' },
  { value: 'dark', label: '胡桃木夜色' }
]

const aiProviderOptions: { value: AIProvider; label: string }[] = [
  { value: 'aliyun', label: '阿里云' },
  { value: 'dify', label: 'Dify' },
  { value: 'default', label: '默认' }
]

export function UserSettings() {
  const { userConfig, setUserConfig } = useApp()
  const { setMode } = useTheme()

  const [nameInput, setNameInput] = useState(userConfig.name)
  const [nameError, setNameError] = useState(false)
  const [showApiKey, setShowApiKey] = useState(false)
  const [tempConfig, setTempConfig] = useState<AIProviderConfig>(() => {
    if (userConfig.aiProvider === 'aliyun') return { ...userConfig.aliyunConfig }
    if (userConfig.aiProvider === 'dify') return { ...userConfig.difyConfig }
    return { endpoint: '', appId: '', apiKey: '' }
  })

  const handleAvatarClick = useCallback(async () => {
    const result = await window.api.openImageDialog()
    if (result) {
      setUserConfig((prev) => ({ ...prev, avatar: result }))
    }
  }, [setUserConfig])

  const handleNameBlur = useCallback(() => {
    if (nameInput.length > 8) {
      setNameError(true)
      return
    }
    setNameError(false)
    setUserConfig((prev) => ({ ...prev, name: nameInput }))
  }, [nameInput, setUserConfig])

  const handleNameKeyDown = useCallback(
    (e: React.KeyboardEvent<HTMLInputElement>) => {
      if (e.key === 'Enter') {
        ;(e.target as HTMLInputElement).blur()
      }
    },
    []
  )

  const handleNameChange = useCallback((e: React.ChangeEvent<HTMLInputElement>) => {
    const val = e.target.value
    setNameInput(val)
    if (val.length <= 8) setNameError(false)
  }, [])

  const handleFontSizeChange = useCallback(
    (value: number) => {
      setUserConfig((prev) => ({ ...prev, fontSize: value }))
    },
    [setUserConfig]
  )

  const handleLineHeightChange = useCallback(
    (value: number) => {
      setUserConfig((prev) => ({ ...prev, lineHeight: value }))
    },
    [setUserConfig]
  )

  const handleSelectionColorChange = useCallback(
    (color: string) => {
      setUserConfig((prev) => ({ ...prev, selectionColor: color }))
    },
    [setUserConfig]
  )

  const handleThemeChange = useCallback(
    (mode: ThemeMode) => {
      setMode(mode)
      setUserConfig((prev) => ({ ...prev, theme: mode }))
    },
    [setMode, setUserConfig]
  )

  const handleAiProviderChange = useCallback(
    (provider: AIProvider) => {
      setUserConfig((prev) => ({ ...prev, aiProvider: provider }))
      if (provider === 'aliyun') {
        setTempConfig({ ...userConfig.aliyunConfig })
      } else if (provider === 'dify') {
        setTempConfig({ ...userConfig.difyConfig })
      } else {
        setTempConfig({ endpoint: '', appId: '', apiKey: '' })
      }
      setShowApiKey(false)
    },
    [userConfig.aliyunConfig, userConfig.difyConfig, setUserConfig]
  )

  const handleTempConfigChange = useCallback(
    (field: keyof AIProviderConfig, value: string) => {
      setTempConfig((prev) => ({ ...prev, [field]: value }))
    },
    []
  )

  const handleAiSave = useCallback(() => {
    setUserConfig((prev) => {
      if (prev.aiProvider === 'aliyun') {
        return { ...prev, aliyunConfig: { ...tempConfig } }
      }
      if (prev.aiProvider === 'dify') {
        return { ...prev, difyConfig: { ...tempConfig } }
      }
      return prev
    })
    setShowApiKey(false)
  }, [tempConfig, setUserConfig])

  const currentProvider = userConfig.aiProvider
  const showAiFields = currentProvider === 'aliyun' || currentProvider === 'dify'

  return (
    <div className="user-settings">
      <div className="user-settings-section">
        <h3 className="user-settings-section-title">头像</h3>
        <div className="user-settings-avatar-row">
          <div className="user-settings-avatar" onClick={handleAvatarClick}>
            {userConfig.avatar ? (
              <img className="user-settings-avatar-img" src={userConfig.avatar} alt="avatar" />
            ) : (
              <div className="user-settings-avatar-placeholder">
                <UserIcon size={36} />
              </div>
            )}
            <div className="user-settings-avatar-edit" onClick={handleAvatarClick}>
              <EditIcon size={12} />
            </div>
          </div>
        </div>
      </div>

      <div className="user-settings-section">
        <h3 className="user-settings-section-title">名称</h3>
        <div className="user-settings-field">
          <CrayonInput
            value={nameInput}
            onChange={handleNameChange}
            onBlur={handleNameBlur}
            onKeyDown={handleNameKeyDown}
            maxLength={8}
            placeholder="输入名称（最多8个字符）"
          />
          {nameError && <div className="user-settings-name-error">名称不能超过8个字符</div>}
        </div>
      </div>

      <div className="user-settings-section">
        <h3 className="user-settings-section-title">字体大小</h3>
        <div className="user-settings-field">
          <div className="user-settings-slider-row">
            <CrayonSlider
              min={10}
              max={32}
              step={1}
              value={userConfig.fontSize}
              onChange={handleFontSizeChange}
            />
            <span className="user-settings-slider-value">{userConfig.fontSize}</span>
          </div>
        </div>
      </div>

      <div className="user-settings-section">
        <h3 className="user-settings-section-title">行距</h3>
        <div className="user-settings-field">
          <div className="user-settings-slider-row">
            <CrayonSlider
              min={1.0}
              max={3.0}
              step={0.1}
              value={userConfig.lineHeight}
              onChange={handleLineHeightChange}
            />
            <span className="user-settings-slider-value">{userConfig.lineHeight.toFixed(1)}</span>
          </div>
        </div>
      </div>

      <div className="user-settings-section">
        <h3 className="user-settings-section-title">选中颜色</h3>
        <div className="user-settings-field">
          <div className="user-settings-color-row">
            <CrayonColorPicker
              color={userConfig.selectionColor}
              onChange={handleSelectionColorChange}
            />
            <span className="user-settings-color-value">{userConfig.selectionColor}</span>
          </div>
        </div>
      </div>

      <div className="user-settings-section">
        <h3 className="user-settings-section-title">主题切换</h3>
        <div className="user-settings-field">
          <div className="user-settings-radio-group">
            {themeOptions.map((opt) => (
              <button
                key={opt.value}
                className={`user-settings-radio-btn ${userConfig.theme === opt.value ? 'active' : ''}`}
                onClick={() => handleThemeChange(opt.value)}
              >
                {opt.label}
              </button>
            ))}
          </div>
        </div>
      </div>

      <div className="user-settings-section">
        <h3 className="user-settings-section-title">AI优化配置</h3>
        <div className="user-settings-field">
          <div className="user-settings-radio-group">
            {aiProviderOptions.map((opt) => (
              <button
                key={opt.value}
                className={`user-settings-radio-btn ${currentProvider === opt.value ? 'active' : ''}`}
                onClick={() => handleAiProviderChange(opt.value)}
              >
                {opt.label}
              </button>
            ))}
          </div>
        </div>

        {showAiFields && (
          <div className="user-settings-ai-fields">
            <div className="user-settings-ai-field">
              <div className="user-settings-ai-field-label">地址</div>
              <CrayonInput
                value={tempConfig.endpoint}
                onChange={(e) => handleTempConfigChange('endpoint', e.target.value)}
                placeholder="输入 Endpoint 地址"
              />
            </div>
            <div className="user-settings-ai-field">
              <div className="user-settings-ai-field-label">appID</div>
              <CrayonInput
                value={tempConfig.appId}
                onChange={(e) => handleTempConfigChange('appId', e.target.value)}
                placeholder="输入 App ID"
              />
            </div>
            <div className="user-settings-ai-field">
              <div className="user-settings-ai-field-label">APIKey</div>
              <div className="user-settings-password-wrapper">
                <CrayonInput
                  type={showApiKey ? 'text' : 'password'}
                  value={tempConfig.apiKey}
                  onChange={(e) => handleTempConfigChange('apiKey', e.target.value)}
                  placeholder="输入 API Key"
                  style={{ paddingRight: 36 }}
                />
                <button
                  className="user-settings-eye-toggle"
                  onClick={() => setShowApiKey((prev) => !prev)}
                  type="button"
                >
                  <ViewIcon size={16} />
                </button>
              </div>
            </div>
            <div className="user-settings-save-row">
              <CrayonButton variant="primary" size="sm" onClick={handleAiSave}>
                保存
              </CrayonButton>
            </div>
          </div>
        )}
      </div>
    </div>
  )
}
