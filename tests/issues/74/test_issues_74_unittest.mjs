// 단위 테스트: 지울 표와 남길 표를 가르는 규칙, 그리고 hook 이 손대지 않는 경우.
// 입력은 실제 답변 `lead-0516ae00` 과 `first-03990e13` 에서 한 군데만 바꾼 글이다.
import assert from 'node:assert/strict'
import { randomUUID } from 'node:crypto'
import { existsSync } from 'node:fs'
import test from 'node:test'

import { HEADER, answer, deliveries, markFile, run, show, tableOf, withoutTable } from './conftest.mjs'

const lead = answer('lead-0516ae00')
const first = answer('first-03990e13')
const whole = (delta) => ({ message_id: randomUUID(), index: 0, final: true, delta })

test('머리줄에 열이 하나 더 있는 표는 남긴다', () => {
  const text = first.replace(HEADER, '| 번호 | 검증 | 비고 |')
  assert.equal(run(whole(text)).stdout, '')
})

test('표 위에 글이 있고 머리줄에 열이 하나 더 있는 표는 남긴다', () => {
  const text = lead.replace(HEADER, '| 번호 | 검증 | 비고 |')
  assert.equal(run(whole(text)).stdout, '')
})

test('첫 --- 뒤에만 있는 검증 표는 남긴다', () => {
  const text = `${withoutTable(lead)}\n\n${tableOf(lead)}`
  assert.equal(run(whole(text)).stdout, '')
})

test('한 줄씩 올 때도 첫 --- 뒤에만 있는 검증 표는 남긴다', () => {
  const text = `${withoutTable(lead)}\n\n${tableOf(lead)}`
  assert.equal(show(deliveries['한 줄씩'](text)), text)
})

test('--- 앞의 검증 표는 지우고 --- 뒤의 검증 표는 남긴다', () => {
  const text = `${first}\n\n${tableOf(first)}`
  assert.equal(show([text]), withoutTable(text))
  assert.ok(show([text]).endsWith(tableOf(first)))
})

test('한 줄씩 올 때도 --- 앞의 검증 표는 지우고 --- 뒤의 검증 표는 남긴다', () => {
  const text = `${first}\n\n${tableOf(first)}`
  assert.equal(show(deliveries['한 줄씩'](text)), withoutTable(text))
})

test('검증 표로 끝나는 답변에서 표를 지운다', () => {
  const text = lead.slice(0, lead.indexOf(tableOf(lead)) + tableOf(lead).length)
  assert.equal(show([text]), withoutTable(text))
})

test('검증 표가 없는 답변에는 아무것도 출력하지 않는다', () => {
  assert.equal(run(whole(withoutTable(lead))).stdout, '')
})

test('읽을 수 없는 입력에는 아무것도 출력하지 않고 정상 종료한다', () => {
  assert.deepEqual(run('JSON 이 아닌 글'), { status: 0, stdout: '' })
})

for (const [name, text] of [['표 위에 글이 있는 답변', lead], ['표로 시작하는 답변', first]]) {
  test(`${name}: 나뉘어 온 답변이 끝나면 임시 파일이 남지 않는다`, () => {
    const id = randomUUID()
    show(deliveries['한 줄씩'](text), id)
    assert.ok(!existsSync(markFile(id)))
  })
}
