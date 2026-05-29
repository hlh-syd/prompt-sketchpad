import { type SVGAttributes } from 'react'

interface IconProps extends SVGAttributes<SVGElement> {
  size?: number
}

function strokeWidthForSize(size: number): number {
  if (size <= 14) return 1.5
  if (size >= 36) return 1.35
  return 1.55
}

const defaults: IconProps = {
  size: 20,
  viewBox: '0 0 20 20',
  fill: 'none',
  stroke: 'currentColor',
  strokeLinecap: 'round' as const,
  strokeLinejoin: 'round' as const
}

function icon(props: IconProps, path: JSX.Element) {
  const { size = defaults.size, strokeWidth, ...rest } = props
  const resolvedSize = size ?? defaults.size!
  const sw = strokeWidth ?? strokeWidthForSize(resolvedSize)
  return (
    <svg
      width={resolvedSize}
      height={resolvedSize}
      viewBox={defaults.viewBox}
      fill={defaults.fill}
      stroke={rest.stroke ?? defaults.stroke}
      strokeWidth={sw}
      strokeLinecap={defaults.strokeLinecap}
      strokeLinejoin={defaults.strokeLinejoin}
      vectorEffect="non-scaling-stroke"
      className={`crayon-icon wood-icon ${rest.className ?? ''}`}
      {...rest}
    >
      {path}
    </svg>
  )
}

export function CollapseIcon(props: IconProps) {
  return icon(props, <>
    <path d="M11 4L5 10L11 16" />
    <path d="M17 4L11 10L17 16" />
  </>)
}

export function UserIcon(props: IconProps) {
  return icon(props, <>
    <circle cx="10" cy="7" r="3.5" />
    <path className="icon-secondary" d="M3 18c0-3.3 3.1-6 7-6s7 2.7 7 6" />
  </>)
}

export function ImportIcon(props: IconProps) {
  return icon(props, <>
    <path d="M3 14v3a2 2 0 002 2h10a2 2 0 002-2v-3" />
    <polyline className="icon-secondary" points="7 10 10 13 13 10" />
    <line x1="10" y1="3" x2="10" y2="13" />
  </>)
}

export function WorkIcon(props: IconProps) {
  return icon(props, <>
    <rect x="3" y="7" width="14" height="10" rx="1.5" />
    <path className="icon-secondary" d="M7 7V5.5A1.5 1.5 0 018.5 4h3A1.5 1.5 0 0113 5.5V7" />
  </>)
}

export function ClipboardIcon(props: IconProps) {
  return icon(props, <>
    <rect x="4" y="3" width="12" height="15" rx="1.5" />
    <path className="icon-secondary-fill" d="M8 2h4v2H8z" stroke="none" />
    <line x1="7" y1="8" x2="13" y2="8" />
    <line x1="7" y1="11" x2="13" y2="11" />
    <line x1="7" y1="14" x2="10" y2="14" />
  </>)
}

export function PromptLibraryIcon(props: IconProps) {
  return icon(props, <>
    <path d="M4 4.5A1.5 1.5 0 015.5 3h5.672a1.5 1.5 0 011.06.44l3.329 3.328a1.5 1.5 0 01.439 1.06V15.5a1.5 1.5 0 01-1.5 1.5h-9A1.5 1.5 0 014 15.5v-11z" />
    <polyline className="icon-secondary" points="11 3 11 8 16 8" />
  </>)
}

export function TemplateIcon(props: IconProps) {
  return icon(props, <>
    <rect x="3" y="3" width="6" height="6" rx="1" />
    <rect x="11" y="3" width="6" height="6" rx="1" />
    <rect x="3" y="11" width="6" height="6" rx="1" />
    <rect x="11" y="11" width="6" height="6" rx="1" />
  </>)
}

export function PinIcon(props: IconProps & { filled?: boolean }) {
  const { filled, ...rest } = props
  return icon(
    rest,
    <>
      {filled && (
        <path
          d="M9.5 2.5l1.5 5.5L16 9.5 12 13.5l1 4.5-3-2-3 2 1-4.5L4 9.5l5-1.5z"
          fill="currentColor"
          fillOpacity="0.22"
          stroke="none"
        />
      )}
      <path d="M9.5 2.5l1.5 5.5L16 9.5 12 13.5l1 4.5-3-2-3 2 1-4.5L4 9.5l5-1.5z" />
    </>
  )
}

export function EditIcon(props: IconProps) {
  return icon(props, <>
    <path d="M13.5 3.5l3 3L7 16H4v-3L13.5 3.5z" />
    <line className="icon-secondary" x1="11" y1="6" x2="14" y2="9" />
  </>)
}

export function ViewIcon(props: IconProps) {
  return icon(props, <>
    <path d="M1 10s3.5-6 9-6 9 6 9 6-3.5 6-9 6-9-6-9-6z" />
    <circle className="icon-secondary" cx="10" cy="10" r="2.5" />
  </>)
}

export function CloseIcon(props: IconProps) {
  return icon(props, <>
    <line x1="5" y1="5" x2="15" y2="15" />
    <line x1="15" y1="5" x2="5" y2="15" />
  </>)
}

export function BackIcon(props: IconProps) {
  return icon(props, <>
    <path d="M12 4L5 10L12 16" />
  </>)
}

export function MagicIcon(props: IconProps) {
  return icon(props, <>
    <path className="icon-secondary-fill" d="M14.5 2.5l1 2 2 1-2 1-1 2-1-2-2-1 2-1z" stroke="none" />
    <path d="M3 17L13 7" />
    <path className="icon-secondary" d="M7 13l-4 4" />
    <path className="icon-secondary-fill" d="M9.5 4.5l.5 1 1 .5-1 .5-.5 1-.5-1-1-.5 1-.5z" stroke="none" />
  </>)
}

export function FormatIcon(props: IconProps) {
  return icon(props, <>
    <line x1="3" y1="5" x2="17" y2="5" />
    <line x1="3" y1="10" x2="12" y2="10" />
    <line x1="3" y1="15" x2="15" y2="15" />
  </>)
}

export function ClearIcon(props: IconProps) {
  return icon(props, <>
    <polyline points="3 6 5 6 17 6" />
    <path d="M6 6V4.5A1.5 1.5 0 017.5 3h5A1.5 1.5 0 0114 4.5V6" />
    <path d="M5 6l1 11a2 2 0 002 2h4a2 2 0 002-2l1-11" />
    <line x1="9" y1="10" x2="9" y2="15" />
    <line x1="11" y1="10" x2="11" y2="15" />
  </>)
}

export function SaveIcon(props: IconProps) {
  return icon(props, <>
    <path d="M15 3h1a1 1 0 011 1v12a1 1 0 01-1 1H4a1 1 0 01-1-1V4a1 1 0 011-1h1" />
    <rect className="icon-secondary" x="6" y="3" width="8" height="5" rx="0.5" />
    <rect className="icon-secondary" x="6" y="12" width="8" height="4" rx="0.5" />
  </>)
}

export function TimerIcon(props: IconProps) {
  return icon(props, <>
    <circle cx="10" cy="11" r="7" />
    <polyline className="icon-secondary" points="10 7 10 11 13 11" />
    <line className="icon-secondary" x1="10" y1="2" x2="10" y2="4" />
    <line className="icon-secondary" x1="7" y1="2" x2="13" y2="2" />
  </>)
}

export function MinimizeIcon(props: IconProps) {
  return icon(props, <>
    <line x1="4" y1="10" x2="16" y2="10" />
  </>)
}

export function ExpandIcon(props: IconProps) {
  return icon(props, <>
    <rect x="3" y="5" width="14" height="10" rx="1.5" />
  </>)
}

export function CollapseCalendarIcon(props: IconProps) {
  return icon(props, <>
    <rect x="3" y="4" width="14" height="13" rx="1.5" />
    <line className="icon-secondary" x1="3" y1="8" x2="17" y2="8" />
    <line className="icon-secondary" x1="7" y1="2" x2="7" y2="5" />
    <line className="icon-secondary" x1="13" y1="2" x2="13" y2="5" />
  </>)
}

export function ChevronDownIcon(props: IconProps) {
  return icon(props, <>
    <path d="M5 8l5 5 5-5" />
  </>)
}

export function ChevronRightIcon(props: IconProps) {
  return icon(props, <>
    <path d="M8 5l5 5-5 5" />
  </>)
}

export function PlusIcon(props: IconProps) {
  return icon(props, <>
    <line x1="10" y1="4" x2="10" y2="16" />
    <line x1="4" y1="10" x2="16" y2="10" />
  </>)
}

export function TrashIcon(props: IconProps) {
  return icon(props, <>
    <polyline points="3 6 5 6 17 6" />
    <path d="M5 6l1 11a2 2 0 002 2h4a2 2 0 002-2l1-11" />
    <line x1="9" y1="9" x2="9" y2="14" />
    <line x1="11" y1="9" x2="11" y2="14" />
  </>)
}

export function FolderIcon(props: IconProps) {
  return icon(props, <>
    <path d="M3 5.5A1.5 1.5 0 014.5 4H8l2 2h5.5A1.5 1.5 0 0117 7.5v7a1.5 1.5 0 01-1.5 1.5h-11A1.5 1.5 0 013 14.5v-9z" />
  </>)
}

export function FileIcon(props: IconProps) {
  return icon(props, <>
    <path d="M5 3.5A1.5 1.5 0 016.5 2h4.672a1.5 1.5 0 011.06.44l3.329 3.328a1.5 1.5 0 01.439 1.06V16.5a1.5 1.5 0 01-1.5 1.5h-8A1.5 1.5 0 015 16.5v-13z" />
    <polyline className="icon-secondary" points="11 2 11 7 16 7" />
  </>)
}

export function CheckIcon(props: IconProps) {
  return icon(props, <>
    <circle cx="10" cy="10" r="8" />
    <polyline className="icon-secondary" points="7 10 9.5 12.5 13.5 7.5" />
  </>)
}

export function CircleIcon(props: IconProps) {
  return icon(props, <>
    <circle cx="10" cy="10" r="8" />
  </>)
}
