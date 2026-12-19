/**
 * 단위 테스트: 토픽 파일을 고칠 때 키와 값이 topics 스킬이 정한 꼴인지 검사하고, 틀리면 쓰지 않는지 본다.
 *
 * 이슈
 *   하위 작업을 부모 작업 안의 tasks 칸에 넣어 적었더니, 작업트리에 정의하지 않은 물음표가 찍히고
 *   진행도가 0/3 으로 그려졌다(피드백 27).
 *
 * 원인
 *   그리는 스크립트는 tasks 를 모든 작업을 늘어놓은 목록으로 읽고, 작업 ID 로 부모를 찾는다.
 *   토픽 파일을 고치는 scripts/topics/update.mjs 는 고친 결과를 검사하지 않고 그대로 써서,
 *   그리는 스크립트가 읽지 못하는 꼴이 파일에 남았다.
 *
 * 솔루션
 *   update.mjs 가 토픽을 고친 뒤 쓰기 전에 checkTopic 으로 키와 값을 검사하고, 틀리면 쓰지 않고 실패한다.
 *
 * 검증
 *   - 기록 사례: 하위 작업을 부모 안에 넣은 토픽을 거절하고, 파일은 고치기 전 그대로 남는다.
 *   - 일반화 사례: 정하지 않은 키, 정하지 않은 상태, 하위 작업이 있는 작업의 state, state 없는 작업,
 *     윗 작업이 없는 ID, 겹치는 ID, 없는 작업을 가리키는 current 를 거절한다.
 *   - 고집 사례: 막 만든 빈 토픽, branch 와 agents 가 없는 세션, 여러 단계의 하위 작업은 받아들인다.
 *   - 고집 사례: 고칠 수 있는 꼴로 고치면 파일에 쓴다.
 */
import assert from 'node:assert/strict'
import { mkdtempSync, readFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import test from 'node:test'

process.env.TOPICS_DIR = mkdtempSync(join(tmpdir(), 'topics-'))
const { checkTopic, createTopic, updateTopic } = await import('../../../scripts/topics/update.mjs')

const SESSION = 'ead6d4be-be8b-46e7-9b35-2c4dad5c59cf'

const topic = (tasks, session = { ref: '627c58', current: tasks[0]?.id, branch: 'main', agents: {} }) => ({
  id: 'SAMPLE',
  title: '예시 토픽',
  sessions: { [SESSION]: session },
  tasks,
})

const FLAT = [
  { id: '1', title: '묶음 B' },
  { id: '1.1', title: '고칠 안', state: 'done' },
  { id: '1.2', title: '규칙 고침', state: 'doing' },
  { id: '2', title: '묶음 A', state: 'todo' },
]

test('기록 사례 27: 하위 작업을 부모 작업 안에 넣은 토픽을 거절한다', () => {
  const nested = topic([{ id: '1', title: '묶음 B', tasks: [{ id: '1.1', title: '고칠 안', state: 'done' }] }], { ref: '627c58', current: '1' })
  assert.throws(() => checkTopic(nested), /작업 1 에 정하지 않은 키 tasks/)
})

test('기록 사례 27: 틀린 꼴로 고치면 파일을 쓰지 않고 실패한다', () => {
  createTopic('NESTED', '부모 안에 넣은 하위 작업')
  const file = join(process.env.TOPICS_DIR, 'NESTED', 'metadata.json')
  const before = readFileSync(file, 'utf8')
  assert.throws(() => updateTopic('NESTED', (t) => t.tasks.push({ id: '1', title: '묶음', tasks: [{ id: '1.1', title: '안', state: 'todo' }] })))
  assert.equal(readFileSync(file, 'utf8'), before)
})

test('일반화 사례: 키와 값이 정한 꼴이 아니면 거절한다', () => {
  const cases = [
    [{ ...topic(FLAT), owner: 'me' }, /토픽 에 정하지 않은 키 owner/],
    [topic(FLAT.map((x) => (x.id === '1.2' ? { ...x, state: 'blocked' } : x))), /작업 1\.2 의 state 는/],
    [topic(FLAT.map((x) => (x.id === '1' ? { ...x, state: 'done' } : x))), /하위 작업이 있는 작업 1 에는 state/],
    [topic(FLAT.map((x) => (x.id === '2' ? { id: '2', title: '묶음 A' } : x))), /작업 2 의 state 는/],
    [topic([...FLAT, { id: '3.1', title: '윗 작업 없음', state: 'todo' }]), /작업 3\.1 의 윗 작업 3 이 없다/],
    [topic([...FLAT, { id: '2', title: '겹침', state: 'todo' }]), /작업 ID 2 가 겹친다/],
    [topic([...FLAT, { id: '1.0', title: '0 부터 셈', state: 'todo' }]), /작업 ID "1\.0"/],
    [topic(FLAT, { ref: '627c58', current: '9' }), /current 9 는 없는 작업/],
    [topic(FLAT, { ref: '627c58', current: '1.2', agents: { 3: { current: '1.2', task: 'x' } } }), /에이전트 3 에 정하지 않은 키 task/],
    [topic(FLAT, { ref: '627c58', current: '1.2', agents: { abc: { current: '1.2' } } }), /에이전트 번호 abc/],
    [{ ...topic(FLAT), sessions: { 'not-a-session': {} } }, /세션 ID not-a-session/],
    [{ ...topic(FLAT), id: 'sample' }, /토픽 ID 는 영문 대문자/],
  ]
  for (const [value, message] of cases) assert.throws(() => checkTopic(value), message)
})

test('일반화 사례: 토픽 파일의 id 가 폴더 이름과 다르면 거절한다', () => {
  assert.throws(() => checkTopic(topic(FLAT), 'OTHER'), /폴더 이름 OTHER/)
})

test('고집 사례: 막 만든 빈 토픽, branch 와 agents 가 없는 세션, 여러 단계의 하위 작업은 받아들인다', () => {
  createTopic('EMPTY', '빈 토픽')
  checkTopic(JSON.parse(readFileSync(join(process.env.TOPICS_DIR, 'EMPTY', 'metadata.json'), 'utf8')), 'EMPTY')
  checkTopic(topic(FLAT, { ref: '627c58', current: '1.2' }))
  checkTopic(topic([{ id: '1', title: '가' }, { id: '1.1', title: '나' }, { id: '1.1.1', title: '다', state: 'dropped' }]))
})

test('고집 사례: 고칠 수 있는 꼴로 고치면 파일에 쓴다', () => {
  createTopic('WRITE', '쓰는 토픽')
  updateTopic('WRITE', (t) => t.tasks.push({ id: '1', title: '첫 작업', state: 'todo' }))
  const written = JSON.parse(readFileSync(join(process.env.TOPICS_DIR, 'WRITE', 'metadata.json'), 'utf8'))
  assert.deepEqual(written.tasks, [{ id: '1', title: '첫 작업', state: 'todo' }])
})
