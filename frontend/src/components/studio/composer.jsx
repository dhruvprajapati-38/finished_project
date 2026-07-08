import { useRef, useState } from 'react'
import { ArrowUp, Paperclip, ChevronDown, Check } from 'lucide-react'
import { cn } from '@/lib/utils'
import {
  DURATION_OPTIONS,
  LANGUAGE_OPTIONS,
  TEMPLATE_OPTIONS,
} from '@/lib/studio'

function PillSelect({ label, value, options, onChange }) {
  const [open, setOpen] = useState(false)

  return (
    <div className="relative">
      <button
        type="button"
        onClick={() => setOpen((o) => !o)}
        onBlur={() => setTimeout(() => setOpen(false), 120)}
        className="flex items-center gap-1.5 rounded-full border border-border bg-background px-3 py-1.5 text-xs font-medium text-foreground transition-colors hover:bg-accent"
        aria-haspopup="listbox"
        aria-expanded={open}
      >
        <span className="text-muted-foreground">{label}</span>
        <span>{options.find((o) => o.value === value)?.label}</span>
        <ChevronDown className="size-3.5 text-muted-foreground" />
      </button>
      {open && (
        <ul
          role="listbox"
          className="absolute bottom-full left-0 z-20 mb-2 min-w-[9rem] overflow-hidden rounded-xl border border-border bg-popover p-1 shadow-lg"
        >
          {options.map((option) => (
            <li key={option.value}>
              <button
                type="button"
                onMouseDown={(e) => {
                  e.preventDefault()
                  onChange(option.value)
                  setOpen(false)
                }}
                className={cn(
                  'flex w-full items-center justify-between gap-2 rounded-lg px-2.5 py-1.5 text-left text-sm transition-colors hover:bg-accent',
                  value === option.value && 'font-medium',
                )}
              >
                {option.label}
                {value === option.value && <Check className="size-4" />}
              </button>
            </li>
          ))}
        </ul>
      )}
    </div>
  )
}

export function Composer({
  value,
  onValueChange,
  settings,
  onSettingsChange,
  attachments,
  onAttachmentsChange,
  onSubmit,
  disabled,
}) {
  const fileInputRef = useRef(null)
  const textareaRef = useRef(null)

  const handleKeyDown = (e) => {
    if (
      e.key === 'Enter' &&
      !e.shiftKey &&
      !e.nativeEvent.isComposing &&
      e.keyCode !== 229
    ) {
      e.preventDefault()
      if (value.trim() && !disabled) onSubmit()
    }
  }

  const handleFiles = (e) => {
    const count = e.target.files?.length ?? 0
    if (count > 0) onAttachmentsChange(attachments + count)
  }

  return (
    <div className="mx-auto w-full max-w-3xl px-4 pb-4 sm:pb-6">
      <div className="rounded-3xl border border-border bg-card shadow-sm">
        <div className="flex items-end gap-2 px-3 pt-3 sm:px-4">
          <div className="relative shrink-0">
            <button
              type="button"
              onClick={() => fileInputRef.current?.click()}
              className="flex size-9 items-center justify-center rounded-full text-muted-foreground transition-colors hover:bg-accent hover:text-foreground"
              aria-label="Attach images or logos"
            >
              <Paperclip className="size-5" />
            </button>
            {attachments > 0 && (
              <span className="absolute -right-0.5 -top-0.5 flex size-4 items-center justify-center rounded-full bg-primary text-[10px] font-semibold text-primary-foreground">
                {attachments}
              </span>
            )}
            <input
              ref={fileInputRef}
              type="file"
              accept="image/*"
              multiple
              className="hidden"
              onChange={handleFiles}
            />
          </div>

          <textarea
            ref={textareaRef}
            value={value}
            onChange={(e) => onValueChange(e.target.value)}
            onKeyDown={handleKeyDown}
            rows={1}
            placeholder="Describe the video you want to create..."
            className="max-h-40 min-h-9 flex-1 resize-none bg-transparent py-1.5 text-sm leading-relaxed text-foreground outline-none placeholder:text-muted-foreground"
          />

          <button
            type="button"
            onClick={onSubmit}
            disabled={!value.trim() || disabled}
            className="flex size-9 shrink-0 items-center justify-center rounded-full bg-primary text-primary-foreground transition-opacity disabled:cursor-not-allowed disabled:opacity-30"
            aria-label="Generate video"
          >
            <ArrowUp className="size-5" />
          </button>
        </div>

        <div className="flex flex-wrap items-center gap-2 px-3 pb-3 pt-2 sm:px-4">
          <PillSelect
            label="Template"
            value={settings.template}
            options={TEMPLATE_OPTIONS}
            onChange={(template) => onSettingsChange({ ...settings, template })}
          />
          <PillSelect
            label="Duration"
            value={settings.duration}
            options={DURATION_OPTIONS.map((d) => ({ value: d, label: d }))}
            onChange={(duration) => onSettingsChange({ ...settings, duration })}
          />
          <PillSelect
            label="Language"
            value={settings.language}
            options={LANGUAGE_OPTIONS.map((l) => ({ value: l, label: l }))}
            onChange={(language) => onSettingsChange({ ...settings, language })}
          />
        </div>
      </div>
      <p className="mt-2 text-center text-xs text-muted-foreground">
        Studio can make mistakes. Review generated videos before publishing.
      </p>
    </div>
  )
}
