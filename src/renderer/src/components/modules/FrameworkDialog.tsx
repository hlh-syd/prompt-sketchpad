import { useState, useCallback } from 'react'
import { CrayonButton } from '../crayon/CrayonButton'
import { CloseIcon, ChevronRightIcon } from '../icons'
import type { Framework } from '../../types'

const FRAMEWORKS: Framework[] = [
  {
    id: 'crisp',
    name: 'CRISP',
    abbreviation: 'CRISP',
    description: '一种结构化的提示词框架，通过明确的上下文、角色、意图、细节和参数来构建高质量的提示词，适用于需要精确控制的场景。',
    components: [
      { name: 'Context', nameCn: '上下文', description: '提供背景信息和环境描述' },
      { name: 'Role', nameCn: '角色', description: '定义AI应扮演的角色' },
      { name: 'Intent', nameCn: '意图', description: '明确表达核心目标和期望' },
      { name: 'Specifics', nameCn: '细节', description: '提供具体要求和约束条件' },
      { name: 'Parameters', nameCn: '参数', description: '设定输出格式、长度等参数' }
    ],
    scenarios: ['复杂任务指令', '需要精确输出的场景', '多约束条件的任务']
  },
  {
    id: 'race',
    name: 'RACE',
    abbreviation: 'RACE',
    description: '简洁高效的提示词框架，通过角色、行动、上下文和期望四个维度快速构建有效提示词，适合日常使用。',
    components: [
      { name: 'Role', nameCn: '角色', description: '定义AI的角色定位' },
      { name: 'Action', nameCn: '行动', description: '描述需要执行的具体操作' },
      { name: 'Context', nameCn: '上下文', description: '提供必要的背景信息' },
      { name: 'Expectation', nameCn: '期望', description: '说明期望的输出结果' }
    ],
    scenarios: ['日常对话', '快速任务', '简单指令']
  },
  {
    id: 'clear',
    name: 'CLEAR',
    abbreviation: 'CLEAR',
    description: '逻辑驱动的提示词框架，强调上下文、逻辑、示例、假设和结果的清晰表达，适合分析推理类任务。',
    components: [
      { name: 'Context', nameCn: '上下文', description: '描述问题背景和环境' },
      { name: 'Logic', nameCn: '逻辑', description: '说明推理过程和思路' },
      { name: 'Examples', nameCn: '示例', description: '提供参考案例和样例' },
      { name: 'Assumptions', nameCn: '假设', description: '列出前提条件和假设' },
      { name: 'Results', nameCn: '结果', description: '定义期望的输出格式' }
    ],
    scenarios: ['分析推理', '逻辑验证', '研究辅助']
  },
  {
    id: 'co-star',
    name: 'CO-STAR',
    abbreviation: 'CO-STAR',
    description: '全面的提示词框架，涵盖上下文、目标、风格、语气、受众和响应六个维度，适合创意写作和内容生成。',
    components: [
      { name: 'Context', nameCn: '上下文', description: '提供任务背景信息' },
      { name: 'Objective', nameCn: '目标', description: '明确任务的核心目标' },
      { name: 'Style', nameCn: '风格', description: '指定写作风格和参考' },
      { name: 'Tone', nameCn: '语气', description: '设定表达的情感基调' },
      { name: 'Audience', nameCn: '受众', description: '定义目标读者群体' },
      { name: 'Response', nameCn: '响应', description: '描述期望的响应格式' }
    ],
    scenarios: ['创意写作', '内容生成', '营销文案']
  },
  {
    id: 'brief',
    name: 'BRIEF',
    abbreviation: 'BRIEF',
    description: '精简的提示词框架，通过背景、请求、指令、结尾和格式五个要素快速组织提示词，适合简洁高效的需求。',
    components: [
      { name: 'Background', nameCn: '背景', description: '简要说明背景情况' },
      { name: 'Request', nameCn: '请求', description: '明确提出核心请求' },
      { name: 'Instructions', nameCn: '指令', description: '列出具体执行步骤' },
      { name: 'End', nameCn: '结尾', description: '说明结束条件或限制' },
      { name: 'Format', nameCn: '格式', description: '定义输出格式要求' }
    ],
    scenarios: ['快速请求', '简洁指令', '格式化输出']
  },
  {
    id: 'task',
    name: 'TASK',
    abbreviation: 'TASK',
    description: '任务导向的提示词框架，聚焦任务本身、目标受众、结构和关键要点，适合结构化输出场景。',
    components: [
      { name: 'Task', nameCn: '任务', description: '定义核心任务描述' },
      { name: 'Audience', nameCn: '受众', description: '明确目标受众群体' },
      { name: 'Structure', nameCn: '结构', description: '规划输出的组织结构' },
      { name: 'Key points', nameCn: '关键要点', description: '列出必须覆盖的要点' }
    ],
    scenarios: ['结构化输出', '报告生成', '教学材料']
  }
]

function generateTemplateText(fw: Framework): string {
  return fw.components
    .map((c) => `## ${c.name} (${c.nameCn})\n${c.description}\n`)
    .join('\n')
}

interface FrameworkDialogProps {
  onInsert: (text: string) => void
  onClose: () => void
}

export function FrameworkDialog({ onInsert, onClose }: FrameworkDialogProps) {
  const [selectedId, setSelectedId] = useState(FRAMEWORKS[0].id)
  const selected = FRAMEWORKS.find((f) => f.id === selectedId) ?? FRAMEWORKS[0]

  const handleInsert = useCallback(() => {
    const template = generateTemplateText(selected)
    onInsert(template)
    onClose()
  }, [selected, onInsert, onClose])

  return (
    <div className="framework-overlay" onClick={onClose}>
      <div className="framework-dialog" onClick={(e) => e.stopPropagation()}>
        <div className="framework-header">
          <h3 className="framework-title">框架导入</h3>
          <button className="framework-close-btn" onClick={onClose}>
            <CloseIcon size={16} />
          </button>
        </div>

        <div className="framework-body">
          <div className="framework-list">
            {FRAMEWORKS.map((fw) => (
              <button
                key={fw.id}
                className={`framework-list-item ${fw.id === selectedId ? 'framework-list-item-active' : ''}`}
                onClick={() => setSelectedId(fw.id)}
              >
                <span className="framework-list-item-name">{fw.name}</span>
                <ChevronRightIcon size={14} />
              </button>
            ))}
          </div>

          <div className="framework-detail">
            <div className="framework-detail-name">{selected.name}</div>
            <div className="framework-detail-desc">{selected.description}</div>

            <div className="framework-detail-section">
              <div className="framework-detail-section-title">组件构成</div>
              <div className="framework-components">
                {selected.components.map((c) => (
                  <div key={c.name} className="framework-component">
                    <div className="framework-component-name">
                      {c.name} <span className="framework-component-cn">{c.nameCn}</span>
                    </div>
                    <div className="framework-component-desc">{c.description}</div>
                  </div>
                ))}
              </div>
            </div>

            <div className="framework-detail-section">
              <div className="framework-detail-section-title">适用场景</div>
              <div className="framework-scenarios">
                {selected.scenarios.map((s) => (
                  <span key={s} className="framework-scenario-tag">{s}</span>
                ))}
              </div>
            </div>
          </div>
        </div>

        <div className="framework-actions">
          <CrayonButton variant="secondary" size="md" onClick={onClose}>
            取消
          </CrayonButton>
          <CrayonButton variant="primary" size="md" onClick={handleInsert}>
            插入模板
          </CrayonButton>
        </div>
      </div>
    </div>
  )
}
