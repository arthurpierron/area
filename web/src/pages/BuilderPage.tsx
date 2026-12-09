import { useEffect, useId, useRef, useState, type FormEvent, type ReactNode } from 'react'
import { useTranslation } from 'react-i18next'
import { Link, useNavigate, useParams } from 'react-router'
import { nodeIndex, useAbout, useLocalize, type NodeType, type ParamSpec } from '../api/about'
import { api, toApiError } from '../api/client'
import type { components } from '../api/schema'
import { PageHeading } from '../components/PageHeading'
import { ErrorSummary, StatusMessage, TextField, type SummaryItem } from '../components/form'

type Node = components['schemas']['Node']
type Condition = components['schemas']['Condition']
type ParamValue = string | number | boolean

// Builder v1 (M-C4), in the "list of steps" form: the trigger, then the reactions in order.
// It is the shape of the workflow model (ADR-0002: one list per branch) and reads in order with a
// keyboard or a screen reader. The condition comes with v3 (M-C6); an existing one is kept as is.

const TRIGGER_ID = 'trigger'

function defaults(node: NodeType | undefined): Record<string, ParamValue> {
  const params: Record<string, ParamValue> = {}
  for (const p of node?.params ?? []) {
    if (p.default !== undefined) params[p.key] = p.default
    else if (p.type === 'boolean') params[p.key] = false
  }
  return params
}

function isEmpty(value: ParamValue | undefined): boolean {
  return value === undefined || (typeof value === 'string' && value.trim() === '')
}

// Field id of a node parameter, also used to place the errors returned by the server.
const fieldId = (nodeId: string, key: string) => `node-${nodeId}-param-${key}`
const typeFieldId = (nodeId: string) => `node-${nodeId}-type`

// INVALID_WORKFLOW paths look like "trigger.params.repository" or "steps[1].params.body";
// VALIDATION_ERROR paths like "body/steps/1/params/body". Both are mapped to a field id.
function fieldForPath(path: string, trigger: Node | null, steps: Node[]): string | undefined {
  const normalized = path.replace(/^body\//, '').replace(/\//g, '.').replace(/\.(\d+)/g, '[$1]')
  const match = /^(trigger|steps\[(\d+)\])(?:\.(type|params)(?:\.([a-z][a-z0-9_]*))?)?/.exec(normalized)
  if (!match) return normalized.startsWith('name') ? 'workflow-name' : undefined
  const node = match[1] === 'trigger' ? trigger : steps[Number(match[2])]
  if (!node) return undefined
  if (match[3] === 'params' && match[4]) return fieldId(node.id, match[4])
  return typeFieldId(node.id)
}

export function BuilderPage() {
  const { t } = useTranslation()
  const localize = useLocalize()
  const navigate = useNavigate()
  const { workflowId } = useParams()
  const { about, errorCode: aboutError } = useAbout()
  const nameId = 'workflow-name'
  const enabledId = useId()

  const [loaded, setLoaded] = useState(!workflowId)
  const [name, setName] = useState('')
  const [enabled, setEnabled] = useState(false)
  const [trigger, setTrigger] = useState<Node | null>(null)
  const [steps, setSteps] = useState<Node[]>([])
  const [condition, setCondition] = useState<Condition | null>(null)
  const [nextStep, setNextStep] = useState(1)
  const [errors, setErrors] = useState<Record<string, string>>({})
  const [formErrors, setFormErrors] = useState<string[]>([])
  const [needsSubscription, setNeedsSubscription] = useState(false)
  const [attempt, setAttempt] = useState(0)
  const [saving, setSaving] = useState(false)
  const [announce, setAnnounce] = useState('')
  const focusAfter = useRef<string | null>(null)

  // Editing: load the workflow once.
  useEffect(() => {
    if (!workflowId) return
    api
      .GET('/workflows/{workflowId}', { params: { path: { workflowId } } })
      .then(({ data, error }) => {
        if (!data) {
          setFormErrors([`errors.${toApiError(error).code}`])
          setAttempt((a) => a + 1)
          return
        }
        setName(data.name)
        setEnabled(data.enabled)
        setTrigger(data.trigger)
        setSteps(data.steps)
        setCondition(data.condition ?? null)
        const numbers = data.steps.map((s) => Number(/^step_(\d+)$/.exec(s.id)?.[1] ?? 0))
        setNextStep(Math.max(0, ...numbers) + 1)
        setLoaded(true)
      })
      .catch((e: unknown) => {
        setFormErrors([`errors.${toApiError(e).code}`])
        setAttempt((a) => a + 1)
      })
  }, [workflowId])

  // After a reorder or a removal, keep keyboard focus on a sensible control.
  useEffect(() => {
    if (!focusAfter.current) return
    document.getElementById(focusAfter.current)?.focus()
    focusAfter.current = null
  }, [steps])

  if (aboutError) {
    return (
      <>
        <PageHeading>{t('builder.title')}</PageHeading>
        <p>{t(`errors.${aboutError}`, { defaultValue: t('errors.UNKNOWN_ERROR') })}</p>
      </>
    )
  }
  if (!about || !loaded) {
    return (
      <>
        <PageHeading>{workflowId ? t('builder.editTitle') : t('builder.title')}</PageHeading>
        <ErrorSummary items={formErrors.map((e) => ({ text: t(e, { defaultValue: t('errors.UNKNOWN_ERROR') }) }))} attempt={attempt} />
        {formErrors.length === 0 && <p>{t('common.loading')}</p>}
      </>
    )
  }

  const index = nodeIndex(about)
  const nodeType = (node: Node | null) => (node ? index.get(node.type)?.node : undefined)

  function updateStep(position: number, node: Node) {
    setSteps((list) => list.map((s, i) => (i === position ? node : s)))
  }

  function addStep() {
    const id = `step_${nextStep}`
    setSteps((list) => [...list, { id, type: '', params: {} }])
    setNextStep((n) => n + 1)
    setAnnounce(t('builder.stepAdded', { number: steps.length + 1 }))
    focusAfter.current = typeFieldId(id)
  }

  function moveStep(position: number, delta: -1 | 1) {
    const target = position + delta
    if (target < 0 || target >= steps.length) return
    const moved = steps[position]
    setSteps((list) => {
      const copy = [...list]
      ;[copy[position], copy[target]] = [copy[target], copy[position]]
      return copy
    })
    setAnnounce(t('builder.stepMoved', { from: position + 1, to: target + 1 }))
    // Stay on the same button if it still exists at the new place, otherwise on the other one.
    const edge = (delta === -1 && target === 0) || (delta === 1 && target === steps.length - 1)
    focusAfter.current = `${moved.id}-${edge ? (delta === -1 ? 'down' : 'up') : delta === -1 ? 'up' : 'down'}`
  }

  function removeStep(position: number) {
    setSteps((list) => list.filter((_, i) => i !== position))
    setAnnounce(t('builder.stepRemoved', { number: position + 1 }))
    focusAfter.current = 'add-step'
  }

  function validate(): Record<string, string> {
    const found: Record<string, string> = {}
    if (name.trim() === '') found[nameId] = t('builder.errors.nameRequired')
    if (!trigger) found[typeFieldId(TRIGGER_ID)] = t('builder.errors.triggerRequired')
    const allNodes = [...(trigger ? [trigger] : []), ...steps]
    for (const node of allNodes) {
      const spec = nodeType(node)
      if (!spec) {
        found[typeFieldId(node.id)] = t('builder.errors.typeRequired')
        continue
      }
      for (const p of spec.params) {
        if (p.required && isEmpty(node.params[p.key])) {
          found[fieldId(node.id, p.key)] = t('builder.errors.paramRequired', { label: localize(p.label) })
        }
      }
    }
    return found
  }

  async function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (saving) return
    setNeedsSubscription(false)
    setFormErrors([])
    const found = validate()
    const reactionCount = steps.length + (condition ? condition.then.length + condition.else.length : 0)
    const global = reactionCount === 0 ? [t('builder.errors.reactionRequired')] : []
    setErrors(found)
    if (Object.keys(found).length > 0 || global.length > 0) {
      setFormErrors(global)
      setAttempt((a) => a + 1)
      return
    }

    const body = { name: name.trim(), enabled, trigger: trigger!, steps, condition }
    setSaving(true)
    try {
      const result = workflowId
        ? await api.PUT('/workflows/{workflowId}', { params: { path: { workflowId } }, body })
        : await api.POST('/workflows', { body })
      if (result.data) {
        navigate('/workflows', { state: { saved: result.data.name } })
        return
      }
      const apiError = toApiError(result.error)
      const serverErrors: Record<string, string> = {}
      const unplaced: string[] = []
      for (const detail of apiError.details) {
        const id = fieldForPath(detail.path, trigger, steps)
        if (id) serverErrors[id] = t('builder.errors.server', { message: detail.message })
        else unplaced.push(`${detail.path} : ${detail.message}`)
      }
      setErrors(serverErrors)
      setNeedsSubscription(apiError.code === 'SUBSCRIPTION_REQUIRED')
      setFormErrors([`errors.${apiError.code}`, ...unplaced])
    } catch (e) {
      setFormErrors([`errors.${toApiError(e).code}`])
    } finally {
      setSaving(false)
    }
    setAttempt((a) => a + 1)
  }

  const summary: SummaryItem[] = [
    ...formErrors.map((e) => ({ text: t(e, { defaultValue: e }) })),
    ...Object.entries(errors).map(([id, text]) => ({ text, fieldId: id })),
  ]

  const actions = about.services.filter((s) => s.actions.length > 0)
  const reactions = about.services.filter((s) => s.reactions.length > 0)

  return (
    <>
      <PageHeading>{workflowId ? t('builder.editTitle') : t('builder.title')}</PageHeading>
      <p>{t('builder.intro')}</p>
      <ErrorSummary items={summary} attempt={attempt} />
      {needsSubscription && (
        <p>
          <Link to="/services">{t('workflows.goToServices')}</Link>
        </p>
      )}
      <StatusMessage>{announce}</StatusMessage>

      <form className="form builder" noValidate onSubmit={onSubmit}>
        <TextField
          id={nameId}
          label={t('builder.name')}
          error={errors[nameId]}
          value={name}
          maxLength={100}
          required
          onChange={(e) => setName(e.target.value)}
        />

        <fieldset className="node">
          <legend>{t('builder.trigger')}</legend>
          <TypeSelect
            id={typeFieldId(TRIGGER_ID)}
            label={t('builder.chooseAction')}
            value={trigger?.type ?? ''}
            error={errors[typeFieldId(TRIGGER_ID)]}
            groups={actions.map((s) => ({ label: localize(s.name), nodes: s.actions }))}
            onChange={(type) =>
              setTrigger(type ? { id: TRIGGER_ID, type, params: defaults(index.get(type)?.node) } : null)
            }
          />
          {trigger && nodeType(trigger) && (
            <NodeParams node={trigger} spec={nodeType(trigger)!} errors={errors} onChange={setTrigger} />
          )}
        </fieldset>

        <section aria-labelledby="reactions-title" className="steps">
          <h2 id="reactions-title">{t('builder.reactions')}</h2>
          {steps.length === 0 && <p className="muted">{t('builder.noReaction')}</p>}
          <ol>
            {steps.map((step, position) => {
              const spec = nodeType(step)
              const number = position + 1
              return (
                <li key={step.id}>
                  <fieldset className="node">
                    <legend>{t('builder.reactionNumber', { number })}</legend>
                    <TypeSelect
                      id={typeFieldId(step.id)}
                      label={t('builder.chooseReaction')}
                      value={step.type}
                      error={errors[typeFieldId(step.id)]}
                      groups={reactions.map((s) => ({ label: localize(s.name), nodes: s.reactions }))}
                      onChange={(type) =>
                        updateStep(position, { id: step.id, type, params: defaults(index.get(type)?.node) })
                      }
                    />
                    {spec && (
                      <NodeParams
                        node={step}
                        spec={spec}
                        errors={errors}
                        onChange={(node) => updateStep(position, node)}
                      />
                    )}
                    <div className="actions">
                      {position > 0 && (
                        <button type="button" id={`${step.id}-up`} onClick={() => moveStep(position, -1)}>
                          {t('builder.moveUp', { number })}
                        </button>
                      )}
                      {position < steps.length - 1 && (
                        <button type="button" id={`${step.id}-down`} onClick={() => moveStep(position, 1)}>
                          {t('builder.moveDown', { number })}
                        </button>
                      )}
                      <button type="button" onClick={() => removeStep(position)}>
                        {t('builder.remove', { number })}
                      </button>
                    </div>
                  </fieldset>
                </li>
              )
            })}
          </ol>
          <button type="button" id="add-step" onClick={addStep}>
            {t('builder.addReaction')}
          </button>
        </section>

        {condition && <p className="note">{t('builder.conditionKept')}</p>}

        <label className="checkbox" htmlFor={enabledId}>
          <input id={enabledId} type="checkbox" checked={enabled} onChange={(e) => setEnabled(e.target.checked)} />
          {t('builder.enable')}
        </label>

        <div className="actions">
          <button type="submit" className="primary" aria-disabled={saving || undefined}>
            {saving ? t('builder.saving') : t('builder.save')}
          </button>
          <Link to="/workflows">{t('common.cancel')}</Link>
        </div>
      </form>
    </>
  )
}

function TypeSelect(props: {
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

// One form field per declared parameter, generated from about.json: nothing is hard-coded per service.
function NodeParams({
  node,
  spec,
  errors,
  onChange,
}: {
  node: Node
  spec: NodeType
  errors: Record<string, string>
  onChange: (node: Node) => void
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
        const hint = [localize(p.help), p.keyPaths ? t('builder.keyPathsHint', { example: '{{trigger.title}}' }) : ''].filter(Boolean).join(' ')
        const label = p.required ? localize(p.label) : t('builder.optional', { label: localize(p.label) })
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
          <FieldShell key={p.key} id={id} label={label} hint={hint} error={errors[id]}>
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
                <textarea id={id} rows={3} value={String(value ?? '')} onChange={(e) => set(p.key, e.target.value)} {...aria} />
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
                <input id={id} type="text" value={String(value ?? '')} onChange={(e) => set(p.key, e.target.value)} {...aria} />
              )
            }
          </FieldShell>
        )
      })}
    </>
  )
}

// Label, hint and error around any control, tied to it by aria-describedby.
function FieldShell({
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
  children: (aria: { 'aria-describedby'?: string; 'aria-invalid'?: true }) => ReactNode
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

