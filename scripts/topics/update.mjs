// 토픽 파일(~/.claude/topics/${토픽 ID}/metadata.json)을 잠근 채로 읽고 고쳐 쓴다.
// 여러 세션과 에이전트가 같은 토픽을 함께 고쳐도, 한 쪽이 읽은 뒤 다른 쪽이 쓴 변경을 덮어쓰지 않게 하려는 것이다.
// 잠금은 같은 폴더의 lock 파일이고, 잡는 법은 scripts/lib/lock.mjs 를 따른다.
// 고친 토픽은 쓰기 전에 키와 값이 skills/topics/SKILL.md 가 정한 꼴인지 검사하고, 틀리면 쓰지 않고 실패한다.
// 그리는 스크립트 render.mjs 가 읽지 못하는 꼴이 파일에 남지 않게 하려는 것이다.
//
// 쓰는 법:
//   node update.mjs --create <토픽 ID> <토픽 제목>   새 토픽 폴더를 만든다. 같은 ID 의 폴더가 있으면 실패한다.
//   node update.mjs <토픽 ID> '<JavaScript 문장>'     토픽을 t 로 받아 고친다. e.g. 't.tasks.find((x) => x.id === "7").state = "done"'
// TOPICS_DIR 환경 변수로 토픽 폴더를 바꿀 수 있다.
import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs'
import { homedir } from 'node:os'
import { join } from 'node:path'

import { withLock, writeAtomic } from '../lib/lock.mjs'

const TOPICS_DIR = process.env.TOPICS_DIR ?? join(homedir(), '.claude', 'topics')

const TOPIC_KEYS = ['id', 'title', 'sessions', 'tasks']
const SESSION_KEYS = ['ref', 'current', 'branch', 'agents']
const AGENT_KEYS = ['current']
const TASK_KEYS = ['id', 'title', 'state']
const STATES = ['todo', 'doing', 'done', 'deferred', 'dropped']
const TOPIC_ID = /^[A-Z0-9_]+$/
const TASK_ID = /^[1-9]\d*(\.[1-9]\d*)*$/
const SESSION_ID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/
const AGENT_NUMBER = /^[1-9]\d*$/

const isObject = (value) => typeof value === 'object' && value !== null && !Array.isArray(value)
const isText = (value) => typeof value === 'string' && value.length > 0
const parentOf = (id) => id.slice(0, id.lastIndexOf('.'))

// 토픽의 키와 값이 SKILL.md 가 정한 꼴인지 본다. 맞지 않으면 무엇이 틀렸는지 적은 예외를 던진다.
// folder 를 주면 토픽의 id 가 그 폴더 이름과 같은지도 본다.
export function checkTopic(topic, folder) {
  const fail = (message) => {
    throw new Error(`토픽 파일이 skills/topics/SKILL.md 와 다르다: ${message}`)
  }
  const onlyKeys = (value, allowed, where) => {
    if (!isObject(value)) fail(`${where} 는 객체다`)
    const extra = Object.keys(value).filter((key) => !allowed.includes(key))
    if (extra.length > 0) fail(`${where} 에 정하지 않은 키 ${extra.join(', ')} 가 있다. 쓸 수 있는 키는 ${allowed.join(', ')} 다`)
  }

  onlyKeys(topic, TOPIC_KEYS, '토픽')
  for (const key of TOPIC_KEYS) if (!(key in topic)) fail(`토픽에 ${key} 가 없다`)
  if (typeof topic.id !== 'string' || !TOPIC_ID.test(topic.id)) fail(`토픽 ID 는 영문 대문자, 숫자, _ 만 쓴다: ${JSON.stringify(topic.id)}`)
  if (folder !== undefined && topic.id !== folder) fail(`토픽 ID ${topic.id} 가 폴더 이름 ${folder} 와 다르다`)
  if (!isText(topic.title)) fail('토픽의 title 은 빈 글이 아닌 글이다')

  // tasks 는 모든 작업을 한 목록에 늘어놓고, 작업의 계층은 작업 ID 로만 나타낸다.
  if (!Array.isArray(topic.tasks)) fail('tasks 는 모든 작업을 늘어놓은 배열이다')
  const ids = new Set()
  for (const task of topic.tasks) {
    onlyKeys(task, TASK_KEYS, `작업 ${task?.id}`)
    if (typeof task.id !== 'string' || !TASK_ID.test(task.id)) fail(`작업 ID ${JSON.stringify(task.id)} 는 1, 1.2 처럼 1 부터 센 수를 . 으로 잇는다`)
    if (ids.has(task.id)) fail(`작업 ID ${task.id} 가 겹친다`)
    ids.add(task.id)
    if (!isText(task.title)) fail(`작업 ${task.id} 의 title 은 빈 글이 아닌 글이다`)
  }
  const parents = new Set([...ids].filter((id) => id.includes('.')).map(parentOf))
  for (const task of topic.tasks) {
    if (task.id.includes('.') && !ids.has(parentOf(task.id))) fail(`작업 ${task.id} 의 윗 작업 ${parentOf(task.id)} 이 없다`)
    if (parents.has(task.id)) {
      if ('state' in task) fail(`하위 작업이 있는 작업 ${task.id} 에는 state 를 두지 않는다`)
    } else if (!STATES.includes(task.state)) {
      fail(`작업 ${task.id} 의 state 는 ${STATES.join(', ')} 가운데 하나다: ${JSON.stringify(task.state)}`)
    }
  }

  if (!isObject(topic.sessions)) fail('sessions 는 세션 ID 를 키로 둔 객체다')
  for (const [sessionId, session] of Object.entries(topic.sessions)) {
    if (!SESSION_ID.test(sessionId)) fail(`세션 ID ${sessionId} 는 UUID 다`)
    onlyKeys(session, SESSION_KEYS, `세션 ${sessionId}`)
    for (const key of ['ref', 'branch']) if (key in session && !isText(session[key])) fail(`세션 ${sessionId} 의 ${key} 는 빈 글이 아닌 글이다`)
    if ('current' in session && !ids.has(session.current)) fail(`세션 ${sessionId} 의 current ${session.current} 는 없는 작업이다`)
    if (!('agents' in session)) continue
    if (!isObject(session.agents)) fail(`세션 ${sessionId} 의 agents 는 에이전트 번호를 키로 둔 객체다`)
    for (const [number, agent] of Object.entries(session.agents)) {
      if (!AGENT_NUMBER.test(number)) fail(`세션 ${sessionId} 의 에이전트 번호 ${number} 는 1 부터 센 수다`)
      onlyKeys(agent, AGENT_KEYS, `세션 ${sessionId} 의 에이전트 ${number}`)
      if (!ids.has(agent.current)) fail(`세션 ${sessionId} 의 에이전트 ${number} 의 current ${agent.current} 는 없는 작업이다`)
    }
  }
}

// 토픽 폴더의 metadata.json 을 잠근 채로 읽어 change(t) 로 고치고, 검사를 통과하면 다시 쓴다. 고친 토픽을 돌려준다.
export function updateTopic(id, change) {
  const dir = join(TOPICS_DIR, id)
  const file = join(dir, 'metadata.json')
  if (!existsSync(file)) throw new Error(`토픽이 없다: ${file}`)
  return withLock(join(dir, 'lock'), () => {
    const topic = JSON.parse(readFileSync(file, 'utf8'))
    change(topic)
    checkTopic(topic, id)
    writeAtomic(file, `${JSON.stringify(topic, null, 2)}\n`)
    return topic
  })
}

// 새 토픽 폴더와 빈 토픽 파일을 만든다. 폴더 만들기가 원자적이라, 같은 ID 를 두 세션이 동시에 만들어도 하나만 성공한다.
export function createTopic(id, title) {
  const topic = { id, title, sessions: {}, tasks: [] }
  checkTopic(topic)
  mkdirSync(TOPICS_DIR, { recursive: true })
  mkdirSync(join(TOPICS_DIR, id))
  writeFileSync(join(TOPICS_DIR, id, 'metadata.json'), `${JSON.stringify(topic, null, 2)}\n`)
}

if (import.meta.main) {
  const args = process.argv.slice(2)
  if (args[0] === '--create') {
    createTopic(args[1], args[2])
  } else {
    const [id, statement] = args
    updateTopic(id, new Function('t', statement))
  }
}
