import { useId, useState, type ReactNode } from 'react'
import { useTranslation } from 'react-i18next'
import { useLocalize, type NodeType, type ParamSpec } from '../api/about'
import { fieldId, type KeyRef, type Node, type ParamValue } from './model'

type Aria = { 'aria-describedby'?: string; 'aria-invalid'?: true }

// Label, hint and error around any control, tied to it by aria-describedby.
export function FieldShell({
  id,
  label,
  hint,
  error,
  children,
}: {
  id: string
  label: string
  hint?: string
  error?: string
  children: (aria: Aria) => ReactNode
}) {
  const describedBy = [hint ? `${id}-hint` : null, error ? `${id}-error` : null].filter(Boolean).join(' ')
  return (
    <div className="field">
      <label htmlFor={id}>{label}</label>
      {hint && (
        <p id={`${id}-hint`} className="hint">
          {hint}
        </p>
      )}
      {error && (
        <p id={`${id}-error`} className="field-error">
          {error}
        </p>
      )}
      {children({ 'aria-describedby': describedBy || undefined, 'aria-invalid': error ? true : undefined })}
    </div>
  )
}

export function TypeSelect(props: {
  id: string
  label: string
  value: string
  error?: string
  groups: { label: string; nodes: NodeType[] }[]
  onChange: (type: string) => void
}) {
  const { t } = useTranslation()
  const localize = useLocalize()
  return (
    <FieldShell id={props.id} label={props.label} error={props.error}>
      {(aria) => (
        <select id={props.id} value={props.value} onChange={(e) => props.onChange(e.target.value)} {...aria}>
          <option value="">{t('builder.choose')}</option>
          {props.groups.map((g) => (
            <optgroup key={g.label} label={g.label}>
              {g.nodes.map((n) => (
                <option key={n.type} value={n.type}>
                  {localize(n.name)}
                </option>
              ))}
            </optgroup>
          ))}
        </select>
      )}
    </FieldShell>
  )
}

export interface KeyOption extends KeyRef {
  // "Trigger › Title", shown in the list of data to insert.
  text: string
}

// Chooses a key published by a node executed before, and inserts its reference where the cursor is.
// A list and a button rather than a list that acts on change: arrowing through the options
// with the keyboard must not insert anything.
function KeyPathPicker({
  targetId,
  targetLabel,
  options,
  onInsert,
}: {
  targetId: string
  targetLabel: string
  options: KeyOption[]
  onInsert: (ref: string) => void
}) {
  const { t } = useTranslation()
  const id = useId()
  const [choice, setChoice] = useState('')
  if (options.length === 0) {
    return <p className="hint">{t('builder.keyPaths.none')}</p>
  }
  return (
    <div className="keypath">
      <label htmlFor={id}>{t('builder.keyPaths.label', { field: targetLabel })}</label>
      <div className="inline">
        <select id={id} value={choice} onChange={(e) => setChoice(e.target.value)} aria-controls={targetId}>
          <option value="">{t('builder.choose')}</option>
          {options.map((o) => (
            <option key={o.ref} value={o.ref}>
              {o.text}
            </option>
          ))}
        </select>
        <button
          type="button"
          // The visible text starts the accessible name (WCAG 2.5.3), the field makes it unique.
          aria-label={t('builder.keyPaths.insertInto', { field: targetLabel })}
          onClick={() => {
            if (!choice) return
            onInsert(choice)
            setChoice('')
          }}
        >
          {t('builder.keyPaths.insert')}
        </button>
      </div>
    </div>
  )
}

// One form field per declared parameter, generated from about.json: nothing is hard-coded per service.
export function NodeFields({
  node,
  spec,
  errors,
  keyOptions,
  onChange,
  onCaret,
  onInsertRef,
}: {
  node: Node
  spec: NodeType
  errors: Record<string, string>
  keyOptions: KeyOption[]
  onChange: (node: Node) => void
  onCaret: (fieldId: string, caret: number) => void
  onInsertRef: (paramKey: string, ref: string) => void
}) {
  const localize = useLocalize()
  const { t } = useTranslation()
  const set = (key: string, value: ParamValue | undefined) => {
    const params = { ...node.params }
    if (value === undefined) delete params[key]
    else params[key] = value
    onChange({ ...node, params })
  }
  return (
    <>
      <p className="muted">{localize(spec.description)}</p>
      {spec.params.map((p: ParamSpec) => {
        const id = fieldId(node.id, p.key)
        const value = node.params[p.key]
        const hint = [localize(p.help), p.keyPaths ? t('builder.keyPathsHint') : '']
          .filter(Boolean)
          .join(' ')
        const plainLabel = localize(p.label)
        const label = p.required ? plainLabel : t('builder.optional', { label: plainLabel })
        if (p.type === 'boolean') {
          return (
            <div className="field" key={p.key}>
              <label className="checkbox" htmlFor={id}>
                <input id={id} type="checkbox" checked={value === true} onChange={(e) => set(p.key, e.target.checked)} />
                {label}
              </label>
            </div>
          )
        }
        return (
          <div key={p.key} className="param">
            <FieldShell id={id} label={label} hint={hint} error={errors[id]}>
              {(aria) =>
                p.type === 'enum' ? (
                  <select id={id} value={String(value ?? '')} onChange={(e) => set(p.key, e.target.value || undefined)} {...aria}>
                    <option value="">{t('builder.choose')}</option>
                    {(p.options ?? []).map((o) => (
                      <option key={o.value} value={o.value}>
                        {localize(o.label)}
                      </option>
                    ))}
                  </select>
                ) : p.type === 'text' ? (
                  <textarea
                    id={id}
                    rows={3}
                    value={String(value ?? '')}
                    onChange={(e) => set(p.key, e.target.value)}
                    onSelect={(e) => onCaret(id, e.currentTarget.selectionStart)}
                    {...aria}
                  />
                ) : p.type === 'integer' && !p.keyPaths ? (
                  <input
                    id={id}
                    type="number"
                    inputMode="numeric"
                    step={1}
                    value={value === undefined ? '' : String(value)}
                    onChange={(e) => set(p.key, e.target.value === '' ? undefined : Number(e.target.value))}
                    {...aria}
                  />
                ) : (
                  <input
                    id={id}
                    type="text"
                    value={String(value ?? '')}
                    onChange={(e) => set(p.key, e.target.value)}
                    onSelect={(e) => onCaret(id, e.currentTarget.selectionStart ?? String(value ?? '').length)}
                    {...aria}
                  />
                )
              }
            </FieldShell>
            {p.keyPaths && p.type !== 'enum' && (
              <KeyPathPicker
                targetId={id}
                targetLabel={plainLabel}
                options={keyOptions}
                onInsert={(ref) => onInsertRef(p.key, ref)}
              />
            )}
          </div>
        )
      })}
    </>
  )
}
