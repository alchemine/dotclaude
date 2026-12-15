// 단위 테스트: 묶음 사이의 코드 블록 상태, 임시 파일 정리, hook 이 손대지 않는 경우.
// 입력은 실제 답변 `answer-0f0dd79f` 의 줄 `**두 자리 숫자도 동그라미 안에 들어가요.**²` 와 그 답변 전체다.
import assert from 'node:assert/strict'
import { randomUUID } from 'node:crypto'
import { existsSync } from 'node:fs'
import test from 'node:test'

import { answer, deliveries, expected, fenceFile, run, show, tableFile } from './conftest.mjs'

const BROKEN = '**두 자리 숫자도 동그라미 안에 들어가요.**²'
const FIXED = '**두 자리 숫자도 동그라미 안에 들어가요**.²'
const whole = (delta) => ({ message_id: randomUUID(), index: 0, final: true, delta })

for (const fence of ['```', '~~~', '````']) {
  test(`${fence} 코드 블록이 묶음을 넘어 이어져도 그 안은 고치지 않는다`, () => {
    const text = `${fence}text\n${BROKEN}\n${fence}\n${BROKEN}\n`
    assert.equal(show(deliveries['한 줄씩'](text)), `${fence}text\n${BROKEN}\n${fence}\n${FIXED}\n`)
  })
}

test('더 짧은 울타리는 코드 블록을 닫지 않는다', () => {
  const text = `\`\`\`\`\n\`\`\`\n${BROKEN}\n\`\`\`\`\n${BROKEN}\n`
  assert.equal(show(deliveries['한 줄씩'](text)), `\`\`\`\`\n\`\`\`\n${BROKEN}\n\`\`\`\`\n${FIXED}\n`)
})

test('마지막 묶음이 줄 가운데에서 끝나도 고친다', () => {
  assert.equal(show(['앞 줄\n', BROKEN]), `앞 줄\n${FIXED}`)
})

test('나뉘어 온 답변이 끝나면 임시 파일이 남지 않는다', () => {
  const id = randomUUID()
  assert.equal(show(deliveries['한 줄씩'](answer('answer-0f0dd79f')), id), expected('answer-0f0dd79f'))
  assert.ok(!existsSync(fenceFile(id)))
  assert.ok(!existsSync(tableFile(id)))
})

test('코드 블록이 닫히지 않은 채 끝나도 임시 파일이 남지 않는다', () => {
  const id = randomUUID()
  show(['```\n', BROKEN], id)
  assert.ok(!existsSync(fenceFile(id)))
})

test('고칠 것이 없는 답변에는 아무것도 출력하지 않는다', () => {
  assert.equal(run(whole(`${FIXED}\n`)).stdout, '')
})

test('읽을 수 없는 입력에는 아무것도 출력하지 않고 정상 종료한다', () => {
  assert.deepEqual(run('JSON 이 아닌 글'), { status: 0, stdout: '' })
})
