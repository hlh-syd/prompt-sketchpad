/** 去掉模型偶发包裹的 markdown 代码围栏，便于直接写入编辑器 */
function stripOuterCodeFence(text: string): string {
  const trimmed = text.trim()
  const match = trimmed.match(/^```(?:markdown|md|text|prompt)?\s*\r?\n([\s\S]*?)\r?\n```\s*$/i)
  if (match) return match[1].trim()
  return trimmed
}

function tryParseJson(value: string): unknown | null {
  const trimmed = value.trim()
  if (!trimmed) return null
  if (
    !(trimmed.startsWith('{') && trimmed.endsWith('}')) &&
    !(trimmed.startsWith('[') && trimmed.endsWith(']'))
  ) {
    return null
  }
  try {
    return JSON.parse(trimmed)
  } catch {
    return null
  }
}

function toStringList(value: unknown): string[] {
  if (!Array.isArray(value)) return []
  return value.map((item) => String(item)).filter((item) => item.trim().length > 0)
}

function formatBranchPayload(branchPayload: Record<string, unknown>): string {
  const finalPrompt =
    typeof branchPayload.final_prompt === 'string' ? branchPayload.final_prompt.trim() : ''
  const optimizedMd =
    typeof branchPayload.optimized_md === 'string' ? branchPayload.optimized_md.trim() : ''

  if (optimizedMd) return optimizedMd
  if (finalPrompt) return finalPrompt

  return JSON.stringify(branchPayload, null, 2)
}

/** 将百炼/Dify 返回归一为 Markdown 正文（兼容旧版 JSON / branch 包装） */
export function normalizeAiOptimizeResult(raw: unknown): string {
  if (raw == null) return ''

  if (typeof raw === 'string') {
    const parsed = tryParseJson(raw)
    if (parsed !== null) return normalizeAiOptimizeResult(parsed)
    return stripOuterCodeFence(raw)
  }

  if (typeof raw !== 'object') return String(raw)

  const record = raw as Record<string, unknown>

  if (typeof record.optimized_md === 'string') return record.optimized_md.trim()
  if (typeof record.final_prompt === 'string') return record.final_prompt.trim()

  if (typeof record.branch === 'string') {
    const parsedBranch = tryParseJson(record.branch)
    if (parsedBranch && typeof parsedBranch === 'object' && !Array.isArray(parsedBranch)) {
      return formatBranchPayload(parsedBranch as Record<string, unknown>)
    }
    return record.branch.trim()
  }

  if (record.branch && typeof record.branch === 'object' && !Array.isArray(record.branch)) {
    return formatBranchPayload(record.branch as Record<string, unknown>)
  }

  if (typeof record.final_prompt === 'string' || Array.isArray(record.variable_placeholders)) {
    return formatBranchPayload(record)
  }

  return JSON.stringify(record, null, 2)
}

export interface AiProviderConfig {
  endpoint: string
  apiKey: string
  appId: string
}

const ALIYUN_API_PROMPT =
  '将 biz_params.content 扩写为成品提示词：从「你将扮演：」起输出完整骨架（目标/背景/输入/要求/输出格式）。禁止向用户索要任务描述、受众等信息。'

const ALIYUN_RETRY_PROMPT =
  '【强制】禁止追问。必须把草稿扩写为从「你将扮演：」开头的完整提示词，缺失处用【占位符】，不得索要信息。'

/** 检测旧版/跑偏回复：向用户索要表单字段而非输出成品 */
export function looksLikeClarificationRequest(text: string): boolean {
  const t = text.trim()
  if (!t) return false
  if (/你将扮演\s*[:：]/.test(t) && /目标\s*[:：]/.test(t)) return false
  const patterns = [
    /请提供.{0,48}(任务描述|受众|目标模型|输入数据|期望输出|约束与边界|偏好语言)/,
    /以便我为您/,
    /需要您告知/,
    /请补充.{0,24}信息/,
    /请告诉我.{0,24}(任务|受众|模型)/
  ]
  return patterns.some((p) => p.test(t))
}

async function callAliyunCompletion(
  config: AiProviderConfig,
  draftContent: string,
  apiPrompt: string
): Promise<string> {
  const resp = await fetch(config.endpoint, {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${config.apiKey}`,
      'Content-Type': 'application/json',
      'X-DashScope-SSE': 'disable'
    },
    body: JSON.stringify({
      input: {
        prompt: apiPrompt,
        biz_params: { content: draftContent }
      },
      parameters: {}
    })
  })
  if (!resp.ok) throw new Error(`请求失败: ${resp.status}`)
  const data = await resp.json()
  return normalizeAiOptimizeResult(
    data.output?.text ||
      data.output?.choices?.[0]?.message?.content?.[0]?.text ||
      data.content ||
      data.text ||
      data
  )
}

export async function fetchAiOptimize(
  provider: 'aliyun' | 'dify' | 'default',
  config: AiProviderConfig,
  draftContent: string
): Promise<string> {
  const effectiveProvider = provider === 'default' ? 'aliyun' : provider

  if (effectiveProvider === 'aliyun') {
    let result = await callAliyunCompletion(config, draftContent, ALIYUN_API_PROMPT)
    if (looksLikeClarificationRequest(result)) {
      result = await callAliyunCompletion(config, draftContent, ALIYUN_RETRY_PROMPT)
    }
    if (looksLikeClarificationRequest(result)) {
      throw new Error(
        '模型返回了追问式内容而非成品提示词。请在百炼控制台重新发布最新 template.yml 工作流后重试。'
      )
    }
    return result
  }

  const resp = await fetch(`${config.endpoint}/workflows/run`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${config.apiKey}`
    },
    body: JSON.stringify({
      inputs: { content: draftContent },
      user: config.appId
    })
  })
  if (!resp.ok) throw new Error(`请求失败: ${resp.status}`)
  const data = await resp.json()
  return normalizeAiOptimizeResult(
    data.data?.outputs?.text || data.data?.outputs?.content || data.answer || data
  )
}
