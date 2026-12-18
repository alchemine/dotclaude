/**
 * 단위 테스트: 작업트리와 진행도를 그리는 스크립트가, 규칙이 정한 뜻대로 기호를 달고 끝난 작업을 세는지 본다.
 *
 * 이슈
 *   하위 작업이 있는 작업에도 상태 기호가 달렸다(피드백 13).
 *   진행도가 하지 않기로 한 작업(dropped)을 끝난 작업으로 세지 않아, 막대의 칸 수와 분모가 달랐다(피드백 18).
 *
 * 원인
 *   어느 작업에 기호를 다는지와 어느 상태가 끝난 것인지가 정해져 있지 않아, 그리는 쪽이 그때그때 정했다.
 *
 * 솔루션
 *   기호는 하위 작업이 없는 작업에만 단다. 끝난 작업은 done 과 dropped 이고, 진행도와 ALL CLEAR 가 같은 정의를 쓴다.
 *
 * 검증
 *   - 기록 사례: 피드백 13 과 18 에서 짚인 모양이 다시 나오지 않는지 본다.
 *   - 일반화 사례: 기록에 없던 상태 조합과 깊은 계층에서도 같은 정의가 지켜지는지 본다.
 */
import assert from 'node:assert/strict'
import test from 'node:test'

import { renderProgress, renderTopic } from '../../../scripts/topics/render.mjs'

const topic = (tasks) => ({ id: 'T', title: '시험', sessions: {}, tasks })
const leaf = (id, state) => ({ id, title: `작업 ${id}`, state })
const line = (text, id) => text.split('\n').find((l) => l.includes(`[${id}]`))
const SYMBOLS = /[□⊡■◧☒]/

test('기록 사례 13: 하위 작업이 있는 작업 줄에는 상태 기호가 없다', () => {
  const text = renderTopic(topic([{ id: '1', title: '상위', state: 'doing' }, leaf('1.1', 'doing'), leaf('1.2', 'todo')]))
  assert.equal(SYMBOLS.test(line(text, '1').split('[1]')[0]), false)
  assert.match(line(text, '1.1'), /⊡/)
})

test('일반화 사례: 세 단계 계층에서도 맨 아래 작업에만 기호가 있다', () => {
  const text = renderTopic(topic([{ id: '1', title: 'a' }, { id: '1.1', title: 'b' }, leaf('1.1.1', 'todo'), leaf('2', 'deferred')]))
  assert.equal(SYMBOLS.test(line(text, '1').split('[1]')[0]), false)
  assert.equal(SYMBOLS.test(line(text, '1.1').split('[1.1]')[0]), false)
  assert.match(line(text, '1.1.1'), /□/)
  assert.match(line(text, '2'), /◧/)
})

test('기록 사례 18: dropped 는 끝난 작업으로 세고, 막대의 칸 수와 분모가 같다', () => {
  const progress = renderProgress([leaf('1', 'done'), leaf('2', 'dropped'), leaf('3', 'todo'), leaf('4', 'deferred')])
  assert.equal(progress, '■☒□◧  50%  (2/4)')
})

test('일반화 사례: 모든 작업이 done 이나 dropped 이면 진행도는 100% 이고 ALL CLEAR 가 붙는다', () => {
  const text = renderTopic(topic([leaf('1', 'done'), leaf('2', 'dropped')]))
  assert.match(text, /■☒ {2}100% {2}\(2\/2\)\n✦ ✧ ✦ {2}ALL CLEAR/)
})

test('일반화 사례: deferred 와 doing 은 끝난 작업이 아니어서, 남아 있으면 100% 도 ALL CLEAR 도 아니다', () => {
  const text = renderTopic(topic([leaf('1', 'done'), leaf('2', 'deferred'), leaf('3', 'doing')]))
  assert.match(text, /■◧⊡ {2}33% {2}\(1\/3\)$/)
  assert.equal(text.includes('ALL CLEAR'), false)
})
