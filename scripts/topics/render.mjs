// 토픽 파일(~/.claude/topics/${토픽 ID}/metadata.json) 하나를 읽어 답변 끝에 붙일 작업트리 글을 그린다.
// 작업의 계층은 작업 ID 의 단계로 정한다. "14.8" 의 윗 작업은 "14" 이고, "." 이 없는 "14" 는 토픽 바로 아래 작업이다.
// 기호는 하위 작업이 없는 작업에만 단다. done 작업은 이 세션의 current 와 같은 부모 아래에 있거나, 누군가의 current 이거나, 지난 답변 뒤로 바뀌었을 때만 보이고,
// 보이는 하위 작업이 하나도 없는 상위 작업은 그리지 않는다.
// 작업을 맡은 쪽은 current 작업 줄의 앞과 끝에 표시한다. 이 세션의 메인 에이전트는 "➤", 다른 세션의 메인 에이전트와
// 모든 세션의 하위 에이전트는 "·" 를 앞에 두고, 줄 끝에는 맡은 쪽마다 "(구분자, 브랜치)" 를 붙인다.
// 구분자는 세션이면 ref, 하위 에이전트면 띄운 세션의 ref 에 "-" 와 에이전트 번호를 붙인 것이다. ref 가 없으면 세션 ID 앞 8자리를 쓴다.
// 작업트리 마지막 줄에는 진행도를 그리고, 모든 작업이 끝나면 그 아래에 ALL CLEAR 줄을 붙인다.
// 직접 실행하면 `node render.mjs <토픽 파일> [세션 ID]` 로 작업트리를 출력한다.
import { readFileSync } from 'node:fs'

const SYMBOL = { todo: '□', doing: '⊡', done: '■', deferred: '◧', dropped: '☒' }

const parentOf = (id) => id.slice(0, id.lastIndexOf('.'))
const lastNumber = (id) => Number(id.slice(id.lastIndexOf('.') + 1))

// 끝난 작업은 결론이 난 작업이다. 해낸 done 과 하지 않기로 정한 dropped 가 모두 여기에 든다.
const isFinished = (task) => task.state === 'done' || task.state === 'dropped'

// 하위 작업이 없는 작업들을 작업트리 순서대로 받아 진행도 줄을 그린다.
// 막대는 작업 하나에 한 칸이고, 칸마다 그 작업의 상태 기호를 작업트리와 같은 기호로 찍는다.
// 백분율과 분수는 끝난 작업의 수를 모든 작업의 수로 나눈 값이다.
// 끝나지 않은 작업이 있을 때 100% 로 보이지 않게 백분율은 내림한다. 셀 작업이 없으면 빈 글을 돌려준다.
export function renderProgress(leaves) {
  if (leaves.length === 0) return ''
  const finished = leaves.filter(isFinished).length
  const bar = leaves.map((task) => SYMBOL[task.state] ?? '?').join('')
  const percent = Math.floor((finished / leaves.length) * 100)
  return `${bar}  ${percent}%  (${finished}/${leaves.length})`
}

// 작업 ID 마다 그 작업을 맡은 쪽의 표시를 모은다. live 가 있으면 그 안에 든 세션과 이 세션만 센다.
function collectMarks(topic, sessionId, live) {
  const marks = new Map()
  const add = (taskId, own, label) => {
    if (!taskId) return
    if (!marks.has(taskId)) marks.set(taskId, { own: false, labels: [] })
    const mark = marks.get(taskId)
    if (own) {
      mark.own = true
      mark.labels.unshift(label)
    } else {
      mark.labels.push(label)
    }
  }
  for (const [sid, session] of Object.entries(topic.sessions ?? {})) {
    if (sid !== sessionId && live && !live.has(sid)) continue
    const ref = session.ref ?? sid.slice(0, 8)
    const label = (name, branch) => (branch ? `(${name}, ${branch})` : `(${name})`)
    add(session.current, sid === sessionId, label(ref, session.branch))
    for (const [number, agent] of Object.entries(session.agents ?? {})) {
      add(agent.current, false, label(`${ref}-${number}`, agent.branch ?? session.branch))
    }
  }
  return marks
}

// 토픽과 세션 ID 를 받아 작업트리 글을 돌려준다. live 는 살아 있는 세션 ID 의 Set 이고, 없으면 모든 세션을 센다.
// changed 는 지난 답변 뒤로 바뀐 작업 ID 의 Set 이고, 그 작업은 지금 하는 작업의 가지 밖에 있어도 그린다.
export function renderTopic(topic, sessionId, { live, changed } = {}) {
  const current = topic.sessions?.[sessionId]?.current
  const marks = collectMarks(topic, sessionId, live)
  const tasks = topic.tasks ?? []

  const children = new Map()
  for (const task of tasks) {
    const parent = task.id.includes('.') ? parentOf(task.id) : topic.id
    if (!children.has(parent)) children.set(parent, [])
    children.get(parent).push(task)
  }
  for (const list of children.values()) list.sort((a, b) => lastNumber(a.id) - lastNumber(b.id))

  const currentParent = current?.includes('.') ? parentOf(current) : undefined
  const visible = (task) => {
    const kids = children.get(task.id)
    if (kids) return kids.some(visible)
    if (task.state !== 'done') return true
    return marks.has(task.id) || changed?.has(task.id) || parentOf(task.id) === currentParent
  }

  const lines = [`     [${topic.id}] ${topic.title}`]
  const draw = (parent, indent) => {
    const kids = (children.get(parent) ?? []).filter(visible)
    kids.forEach((task, i) => {
      const last = i === kids.length - 1
      const isParent = children.has(task.id)
      const mark = marks.get(task.id)
      const arrow = mark?.own ? '➤ ' : mark ? '· ' : '  '
      const symbol = isParent ? ' ' : (SYMBOL[task.state] ?? '?')
      const owners = mark ? ` ${mark.labels.join(' ')}` : ''
      lines.push(`${arrow}${symbol}  ${indent}${last ? '└─' : '├─'} [${task.id}] ${task.title}${owners}`)
      if (isParent) draw(task.id, indent + (last ? '   ' : '│  '))
    })
  }
  draw(topic.id, '')

  const leaves = tasks.filter((task) => !children.has(task.id))
  const ordered = []
  const collect = (parent) => {
    for (const task of children.get(parent) ?? []) {
      if (children.has(task.id)) collect(task.id)
      else ordered.push(task)
    }
  }
  collect(topic.id)
  const progress = renderProgress(ordered)
  if (progress) lines.push('', progress)
  if (leaves.length > 0 && leaves.every(isFinished)) {
    lines.push(`✦ ✧ ✦  ALL CLEAR · [${topic.id}] ${topic.title}  ✦ ✧ ✦`)
  }
  return lines.join('\n')
}

if (import.meta.main) {
  const [file, sessionId] = process.argv.slice(2)
  process.stdout.write(`${renderTopic(JSON.parse(readFileSync(file, 'utf8')), sessionId)}\n`)
}
