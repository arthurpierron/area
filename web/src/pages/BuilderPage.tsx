import { useEffect, useId, useRef, useState, type FormEvent } from 'react'
import { useTranslation } from 'react-i18next'
import { Link, useNavigate, useParams } from 'react-router'
import { nodeIndex, useAbout, useLocalize } from '../api/about'
import { api, toApiError } from '../api/client'
import { NodeFields, TypeSelect, type KeyOption } from '../builder/fields'
import {
  CONDITION_ID,
  TRIGGER_ID,
  addButtonId,
  availableKeys,
  defaults,
  fieldForPath,
  fieldId,
  isEmpty,
  nextStepNumber,
  nodesBefore,
  typeFieldId,
  unknownRefs,
  type Condition,
  type ListKey,
  type Node,
  type Workflow,
} from '../builder/model'
import { PageHeading } from '../components/PageHeading'
import { ErrorSummary, StatusMessage, TextField, type SummaryItem } from '../components/form'

// Builder in the "list of steps" form (question d'architecture d'Arthur): the trigger, the common
// reactions in order, then at most one condition with its two branches, each a list of reactions.
// It is the shape of the workflow model (ADR-0002) and reads in order with a keyboard or a screen reader.

type Target = { list: ListKey | 'trigger' | 'condition'; index?: number }
type Focus = { id: string; caret?: number }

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
  const [errors, setErrors] = useState<Record<string, string>>({})
  const [formErrors, setFormErrors] = useState<string[]>([])
  const [needsSubscription, setNeedsSubscription] = useState(false)
  const [attempt, setAttempt] = useState(0)
  const [saving, setSaving] = useState(false)
  const [announce, setAnnounce] = useState('')
  const [confirmRemoveCondition, setConfirmRemoveCondition] = useState(false)
  // Where keyboard focus goes after the next render, and the last cursor position of each text field.
  const focusAfter = useRef<Focus | null>(null)
  const carets = useRef<Record<string, number>>({})
  // Next "step_N" id. A ref, not state: two quick additions must never get the same id.
  const nextStep = useRef(1)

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
        nextStep.current = nextStepNumber({ trigger: data.trigger, steps: data.steps, condition: data.condition ?? null })
        setLoaded(true)
      })
      .catch((e: unknown) => {
        setFormErrors([`errors.${toApiError(e).code}`])
        setAttempt((a) => a + 1)
      })
  }, [workflowId])

  // After an addition, a move, a removal or an insertion, keep keyboard focus on a sensible control.
  useEffect(() => {
    const target = focusAfter.current
    if (!target) return
    focusAfter.current = null
    const element = document.getElementById(target.id)
    element?.focus()
    if (target.caret !== undefined && element instanceof HTMLInputElement) element.setSelectionRange(target.caret, target.caret)
    if (target.caret !== undefined && element instanceof HTMLTextAreaElement) element.setSelectionRange(target.caret, target.caret)
  })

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
  const specOf = (node: Node | null | undefined) => (node ? index.get(node.type)?.node : undefined)
  const workflow: Workflow = { trigger, steps, condition }
  const conditionTypes = about.logic.filter((n) => n.kind === 'condition')

  const listOf = (list: ListKey): Node[] => (list === 'steps' ? steps : (condition?.[list] ?? []))
  function setList(list: ListKey, update: (nodes: Node[]) => Node[]) {
    if (list === 'steps') setSteps(update)
    else setCondition((c) => (c ? { ...c, [list]: update(c[list]) } : c))
  }
  const itemLabel = (list: ListKey, number: number) => t(`builder.item.${list}`, { number })

  // Name of a node in the list of data to insert: "Déclencheur", "REAction 2", "Condition"…
  function nodeLabel(nodeId: string): string {
    if (nodeId === TRIGGER_ID) return t('builder.trigger')
    if (nodeId === CONDITION_ID) return t('builder.condition.title')
    for (const list of ['steps', 'then', 'else'] as const) {
      const position = listOf(list).findIndex((n) => n.id === nodeId)
      if (position >= 0) return itemLabel(list, position + 1)
    }
    return nodeId
  }

  function keyOptionsFor(target: Target): KeyOption[] {
    return availableKeys(nodesBefore(workflow, target), index).map((k) => {
      const node = nodesBefore(workflow, target).find((n) => n.id === k.nodeId)
      const published = specOf(node)?.publishes.find((p) => p.key === k.key)
      return { ...k, text: `${nodeLabel(k.nodeId)} › ${localize(published?.label)} (${k.ref})` }
    })
  }

  function insertRef(node: Node, paramKey: string, ref: string, update: (node: Node) => void) {
    const id = fieldId(node.id, paramKey)
    const current = String(node.params[paramKey] ?? '')
    const position = Math.min(carets.current[id] ?? current.length, current.length)
    update({ ...node, params: { ...node.params, [paramKey]: current.slice(0, position) + ref + current.slice(position) } })
    carets.current[id] = position + ref.length
    focusAfter.current = { id, caret: position + ref.length }
    const label = localize(specOf(node)?.params.find((p) => p.key === paramKey)?.label)
    setAnnounce(t('builder.keyPaths.inserted', { ref, field: label }))
  }

  function addStep(list: ListKey) {
    const id = `step_${nextStep.current}`
    nextStep.current += 1
    setList(list, (nodes) => [...nodes, { id, type: '', params: {} }])
    setAnnounce(t('builder.stepAdded', { label: itemLabel(list, listOf(list).length + 1) }))
    focusAfter.current = { id: typeFieldId(id) }
  }

  function moveStep(list: ListKey, position: number, delta: -1 | 1) {
    const nodes = listOf(list)
    const target = position + delta
    if (target < 0 || target >= nodes.length) return
    const moved = nodes[position]
    setList(list, (l) => {
      const copy = [...l]
      ;[copy[position], copy[target]] = [copy[target], copy[position]]
      return copy
    })
    setAnnounce(t('builder.stepMoved', { from: position + 1, to: target + 1, where: list === 'steps' ? '' : t(`builder.where.${list}`) }))
    // Stay on the same button if it still exists at the new place, otherwise on the other one.
    const edge = (delta === -1 && target === 0) || (delta === 1 && target === nodes.length - 1)
    const direction = edge ? (delta === -1 ? 'down' : 'up') : delta === -1 ? 'up' : 'down'
    focusAfter.current = { id: `${moved.id}-${direction}` }
  }

  function removeStep(list: ListKey, position: number) {
    setList(list, (nodes) => nodes.filter((_, i) => i !== position))
    setAnnounce(t('builder.stepRemoved', { label: itemLabel(list, position + 1) }))
    focusAfter.current = { id: addButtonId(list) }
  }

  function addCondition() {
    const spec = conditionTypes[0]
    setCondition({ node: { id: CONDITION_ID, type: spec.type, params: defaults(spec) }, then: [], else: [] })
    setAnnounce(t('builder.condition.added'))
    focusAfter.current = { id: spec.params[0] ? fieldId(CONDITION_ID, spec.params[0].key) : addButtonId('then') }
  }

  function removeCondition() {
    const hasBranches = (condition?.then.length ?? 0) + (condition?.else.length ?? 0) > 0
    if (hasBranches && !confirmRemoveCondition) {
      setConfirmRemoveCondition(true)
      return
    }
    setConfirmRemoveCondition(false)
    setCondition(null)
    setAnnounce(t('builder.condition.removed'))
    focusAfter.current = { id: 'add-condition' }
  }

  function validate(): { found: Record<string, string>; global: string[] } {
    const found: Record<string, string> = {}
    if (name.trim() === '') found[nameId] = t('builder.errors.nameRequired')
    if (!trigger) found[typeFieldId(TRIGGER_ID)] = t('builder.errors.triggerRequired')
    const located: { node: Node; target: Target }[] = [
      ...(trigger ? [{ node: trigger, target: { list: 'trigger' } as Target }] : []),
      ...steps.map((node, i) => ({ node, target: { list: 'steps', index: i } as Target })),
      ...(condition
        ? [
            { node: condition.node, target: { list: 'condition' } as Target },
            ...condition.then.map((node, i) => ({ node, target: { list: 'then', index: i } as Target })),
            ...condition.else.map((node, i) => ({ node, target: { list: 'else', index: i } as Target })),
          ]
        : []),
    ]
    for (const { node, target } of located) {
      const spec = specOf(node)
      if (!spec) {
        found[typeFieldId(node.id)] = t('builder.errors.typeRequired')
        continue
      }
      const available = availableKeys(nodesBefore(workflow, target), index)
      for (const p of spec.params) {
        const id = fieldId(node.id, p.key)
        if (p.required && isEmpty(node.params[p.key])) {
          found[id] = t('builder.errors.paramRequired', { label: localize(p.label) })
        } else if (p.keyPaths) {
          const unknown = unknownRefs(node.params[p.key], available)
          if (unknown.length > 0) found[id] = t('builder.errors.unknownRef', { refs: unknown.join(', ') })
        }
      }
    }
    if (condition && condition.then.length === 0 && condition.else.length === 0) {
      found[addButtonId('then')] = t('builder.errors.emptyBranches')
    }
    const reactionCount = steps.length + (condition ? condition.then.length + condition.else.length : 0)
    return { found, global: reactionCount === 0 ? [t('builder.errors.reactionRequired')] : [] }
  }

  async function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (saving) return
    setNeedsSubscription(false)
    setFormErrors([])
    const { found, global } = validate()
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
        const id = fieldForPath(detail.path, workflow)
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

  const actionGroups = about.services
    .filter((s) => s.actions.length > 0)
    .map((s) => ({ label: localize(s.name), nodes: s.actions }))
  const reactionGroups = about.services
    .filter((s) => s.reactions.length > 0)
    .map((s) => ({ label: localize(s.name), nodes: s.reactions }))

  function renderList(list: ListKey) {
    const nodes = listOf(list)
    return (
      <>
        {nodes.length === 0 && <p className="muted">{t(`builder.empty.${list}`)}</p>}
        <ol>
          {nodes.map((step, position) => {
            const spec = specOf(step)
            const label = itemLabel(list, position + 1)
            const update = (node: Node) => setList(list, (l) => l.map((s, i) => (i === position ? node : s)))
            return (
              <li key={step.id}>
                <fieldset className="node">
                  <legend>{label}</legend>
                  <TypeSelect
                    id={typeFieldId(step.id)}
                    label={t('builder.chooseReaction')}
                    value={step.type}
                    error={errors[typeFieldId(step.id)]}
                    groups={reactionGroups}
                    onChange={(type) => update({ id: step.id, type, params: defaults(specOf({ id: step.id, type, params: {} })) })}
                  />
                  {spec && (
                    <NodeFields
                      node={step}
                      spec={spec}
                      errors={errors}
                      keyOptions={keyOptionsFor({ list, index: position })}
                      onChange={update}
                      onCaret={(id, caret) => (carets.current[id] = caret)}
                      onInsertRef={(key, ref) => insertRef(step, key, ref, update)}
                    />
                  )}
                  <div className="actions">
                    {position > 0 && (
                      <button type="button" id={`${step.id}-up`} onClick={() => moveStep(list, position, -1)}>
                        {t('builder.moveUp', { label })}
                      </button>
                    )}
                    {position < nodes.length - 1 && (
                      <button type="button" id={`${step.id}-down`} onClick={() => moveStep(list, position, 1)}>
                        {t('builder.moveDown', { label })}
                      </button>
                    )}
                    <button type="button" onClick={() => removeStep(list, position)}>
                      {t('builder.remove', { label })}
                    </button>
                  </div>
                </fieldset>
              </li>
            )
          })}
        </ol>
        {errors[addButtonId(list)] && (
          <p id={`${addButtonId(list)}-error`} className="field-error">
            {errors[addButtonId(list)]}
          </p>
        )}
        <button
          type="button"
          id={addButtonId(list)}
          onClick={() => addStep(list)}
          aria-describedby={errors[addButtonId(list)] ? `${addButtonId(list)}-error` : undefined}
        >
          {t(`builder.add.${list}`)}
        </button>
      </>
    )
  }

  const conditionSpec = specOf(condition?.node)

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
          type="text"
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
            groups={actionGroups}
            onChange={(type) => setTrigger(type ? { id: TRIGGER_ID, type, params: defaults(index.get(type)?.node) } : null)}
          />
          {trigger && specOf(trigger) && (
            <NodeFields
              node={trigger}
              spec={specOf(trigger)!}
              errors={errors}
              keyOptions={[]}
              onChange={setTrigger}
              onCaret={(id, caret) => (carets.current[id] = caret)}
              onInsertRef={(key, ref) => insertRef(trigger, key, ref, setTrigger)}
            />
          )}
        </fieldset>

        <section aria-labelledby="reactions-title" className="steps">
          <h2 id="reactions-title">{t(condition ? 'builder.reactionsBeforeCondition' : 'builder.reactions')}</h2>
          {renderList('steps')}
        </section>

        {conditionTypes.length > 0 && (
          <section aria-labelledby="condition-title" className="steps">
            <h2 id="condition-title">{t('builder.condition.optionalTitle')}</h2>
            {!condition && (
              <>
                <p className="muted">{t('builder.condition.hint')}</p>
                <button type="button" id="add-condition" onClick={addCondition}>
                  {t('builder.condition.add')}
                </button>
              </>
            )}
            {condition && (
              <>
                <fieldset className="node">
                  <legend>{t('builder.condition.title')}</legend>
                  {conditionTypes.length > 1 && (
                    <TypeSelect
                      id={typeFieldId(CONDITION_ID)}
                      label={t('builder.condition.choose')}
                      value={condition.node.type}
                      error={errors[typeFieldId(CONDITION_ID)]}
                      groups={[{ label: t('builder.condition.title'), nodes: conditionTypes }]}
                      onChange={(type) =>
                        type &&
                        setCondition({ ...condition, node: { id: CONDITION_ID, type, params: defaults(index.get(type)?.node) } })
                      }
                    />
                  )}
                  {conditionSpec && (
                    <NodeFields
                      node={condition.node}
                      spec={conditionSpec}
                      errors={errors}
                      keyOptions={keyOptionsFor({ list: 'condition' })}
                      onChange={(node) => setCondition((c) => (c ? { ...c, node } : c))}
                      onCaret={(id, caret) => (carets.current[id] = caret)}
                      onInsertRef={(key, ref) =>
                        insertRef(condition.node, key, ref, (node) => setCondition((c) => (c ? { ...c, node } : c)))
                      }
                    />
                  )}
                </fieldset>
                <section aria-labelledby="then-title" className="branch">
                  <h3 id="then-title">{t('builder.condition.then')}</h3>
                  {renderList('then')}
                </section>
                <section aria-labelledby="else-title" className="branch">
                  <h3 id="else-title">{t('builder.condition.else')}</h3>
                  {renderList('else')}
                </section>
                <div className="actions">
                  {!confirmRemoveCondition ? (
                    <button type="button" id="remove-condition" onClick={removeCondition}>
                      {t('builder.condition.remove')}
                    </button>
                  ) : (
                    <>
                      <button type="button" className="danger" onClick={removeCondition}>
                        {t('builder.condition.confirmRemove')}
                      </button>
                      <button type="button" onClick={() => setConfirmRemoveCondition(false)}>
                        {t('common.cancel')}
                      </button>
                    </>
                  )}
                </div>
              </>
            )}
          </section>
        )}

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
