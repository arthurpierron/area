import type { NodeType } from '../api/about'
import type { components } from '../api/schema'

// Pure helpers of the builder: no React here, so they are easy to test.

export type Node = components['schemas']['Node']
export type Condition = components['schemas']['Condition']
export type ParamValue = string | number | boolean

// The three lists of the workflow model (ADR-0002): common reactions, then the two branches.
export type ListKey = 'steps' | 'then' | 'else'

export const TRIGGER_ID = 'trigger'
export const CONDITION_ID = 'condition'

// Field ids, also used to place the errors returned by the server.
export const fieldId = (nodeId: string, key: string) => `node-${nodeId}-param-${key}`
export const typeFieldId = (nodeId: string) => `node-${nodeId}-type`
export const addButtonId = (list: ListKey) => `add-${list}`

export function defaults(node: NodeType | undefined): Record<string, ParamValue> {
  const params: Record<string, ParamValue> = {}
  for (const p of node?.params ?? []) {
    if (p.default !== undefined) params[p.key] = p.default
    else if (p.type === 'boolean') params[p.key] = false
  }
  return params
}

export function isEmpty(value: ParamValue | undefined): boolean {
  return value === undefined || (typeof value === 'string' && value.trim() === '')
}

export interface Workflow {
  trigger: Node | null
  steps: Node[]
  condition: Condition | null
}

// The nodes executed before `target`, in running order. A reference may only point to one of them (ADR-0002).
export function nodesBefore(workflow: Workflow, target: { list: ListKey | 'trigger' | 'condition'; index?: number }): Node[] {
  const { trigger, steps, condition } = workflow
  const before: Node[] = trigger ? [trigger] : []
  if (target.list === 'trigger') return []
  if (target.list === 'steps') return [...before, ...steps.slice(0, target.index)]
  before.push(...steps)
  if (target.list === 'condition' || !condition) return before
  return [...before, condition.node, ...condition[target.list].slice(0, target.index)]
}

export interface KeyRef {
  nodeId: string
  key: string
  // "{{nodeId.key}}", the text inserted in the parameter.
  ref: string
}

export function availableKeys(nodes: Node[], index: Map<string, { node: NodeType }>): KeyRef[] {
  return nodes.flatMap((node) =>
    (index.get(node.type)?.node.publishes ?? []).map((p) => ({ nodeId: node.id, key: p.key, ref: `{{${node.id}.${p.key}}}` })),
  )
}

const REF = /\{\{\s*([a-z][a-z0-9_]*)\.([a-z][a-z0-9_]*)\s*\}\}/g

// References in a text that do not point to a key published by a node executed before.
export function unknownRefs(value: ParamValue | undefined, available: KeyRef[]): string[] {
  if (typeof value !== 'string') return []
  const known = new Set(available.map((k) => `${k.nodeId}.${k.key}`))
  return [...value.matchAll(REF)].filter((m) => !known.has(`${m[1]}.${m[2]}`)).map((m) => m[0])
}

// INVALID_WORKFLOW paths look like "trigger.params.repository", "steps[1].params.body",
// "condition.node.params.left", "condition.then[0].type" or "condition.else";
// VALIDATION_ERROR paths like "body/steps/1/params/body". Both are mapped to a field id.
export function fieldForPath(path: string, workflow: Workflow): string | undefined {
  const normalized = path.replace(/^body\//, '').replace(/\//g, '.').replace(/\.(\d+)/g, '[$1]')
  if (normalized.startsWith('name')) return 'workflow-name'
  const match =
    /^(trigger|steps\[(\d+)\]|condition\.node|condition\.(then|else)(?:\[(\d+)\])?|condition)(?:\.(type|params)(?:\.([a-z][a-z0-9_]*))?)?/.exec(
      normalized,
    )
  if (!match) return undefined
  const [, head, stepIndex, branch, branchIndex, part, key] = match
  let node: Node | undefined
  if (head === 'trigger') node = workflow.trigger ?? undefined
  else if (stepIndex !== undefined) node = workflow.steps[Number(stepIndex)]
  else if (head === 'condition.node') node = workflow.condition?.node
  else if (branch && branchIndex !== undefined) node = workflow.condition?.[branch as 'then' | 'else'][Number(branchIndex)]
  else if (branch) return addButtonId(branch as 'then' | 'else')
  else return workflow.condition ? typeFieldId(CONDITION_ID) : 'add-condition'
  if (!node) return undefined
  if (part === 'params' && key) return fieldId(node.id, key)
  return typeFieldId(node.id)
}

// Next free "step_N" id, so key paths keep pointing to the same node when the list changes.
export function nextStepNumber(workflow: Workflow): number {
  const all = [...workflow.steps, ...(workflow.condition ? [...workflow.condition.then, ...workflow.condition.else] : [])]
  return Math.max(0, ...all.map((s) => Number(/^step_(\d+)$/.exec(s.id)?.[1] ?? 0))) + 1
}
