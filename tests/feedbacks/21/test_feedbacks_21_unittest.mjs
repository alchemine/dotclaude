/**
 * 단위 테스트: hooks/ 의 훅 파일마다 settings.json 에 등록되어 실제로 도는지 가려내는지 본다.
 *
 * 이슈
 *   문장부호를 강조 밖으로 옮기는 화면 변환을 커밋했지만 settings.json 에 등록되지 않아 돌지 않았다(피드백 21).
 *   업데이트 뒤 등록만 보고 세팅이 끝났다고 답했는데, 화면에서 변환이 적용되지 않았다(피드백 25).
 *
 * 원인
 *   settings.json 은 git 에 올리지 않아, 훅 파일을 더한 커밋이 등록을 함께 바꾸지 못한다.
 *   파일이 있다는 것과 그 파일이 도는 것을 가려 볼 방법이 없었다.
 *
 * 솔루션
 *   scripts/hooks/check-registration.mjs 가 settings.json 의 명령에 이름이 나온 파일과,
 *   그 파일이 import 로 부르는 파일을 따라가, 어디서도 닿지 않는 훅 파일을 알려 준다.
 *
 * 검증
 *   - 기록 사례: 피드백 21 때의 등록에서 빠진 변환 파일을 찾아내고, 지금 등록에서는 빠진 파일이 없다.
 *   - 일반화 사례: 새 훅 파일을 더하고 등록하지 않으면 찾아낸다. import 를 두 단계 따라가도 닿는 파일은 빠진 것으로 보지 않는다.
 *   - 고집 사례: 등록된 셸 스크립트와, 등록된 파일이 import 하는 파일은 빠진 것으로 보지 않는다.
 */
import assert from 'node:assert/strict'
import { mkdtempSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import test from 'node:test'

import { unreachableHooks } from '../../../scripts/hooks/check-registration.mjs'

const command = (c) => ({ hooks: [{ type: 'command', command: c }] })

const hooksDir = (files) => {
  const dir = mkdtempSync(join(tmpdir(), 'hooks-'))
  for (const [name, text] of Object.entries(files)) writeFileSync(join(dir, name), text)
  return dir
}

const MESSAGE_DISPLAY_FILES = {
  'message-display.mjs': "import { a } from './hide-verification-table.mjs'\nimport { b } from './move-punctuation-out-of-emphasis.mjs'\n",
  'hide-verification-table.mjs': 'export const a = 1\n',
  'move-punctuation-out-of-emphasis.mjs': 'export const b = 1\n',
}

test('기록 사례 21: 변환 하나만 등록되면, 등록되지 않은 묶음 파일과 다른 변환을 찾아낸다', () => {
  const settings = { hooks: { MessageDisplay: [command('node ~/.claude/hooks/hide-verification-table.mjs')] } }
  assert.deepEqual(unreachableHooks(settings, hooksDir(MESSAGE_DISPLAY_FILES)), ['message-display.mjs', 'move-punctuation-out-of-emphasis.mjs'])
})

test('기록 사례 21: 묶음 파일을 등록하면 빠진 파일이 없다', () => {
  const settings = { hooks: { MessageDisplay: [command('node ~/.claude/hooks/message-display.mjs')] } }
  assert.deepEqual(unreachableHooks(settings, hooksDir(MESSAGE_DISPLAY_FILES)), [])
})

test('일반화 사례: 새 훅 파일을 더하고 등록하지 않으면 찾아낸다', () => {
  const settings = { hooks: { UserPromptSubmit: [command('bash ~/.claude/hooks/git-branch.sh')] } }
  const dir = hooksDir({ 'git-branch.sh': 'echo\n', 'session-id.sh': 'echo\n' })
  assert.deepEqual(unreachableHooks(settings, dir), ['session-id.sh'])
})

test('일반화 사례: import 를 두 단계 따라가도 닿는 파일은 빠진 것으로 보지 않는다', () => {
  const settings = { hooks: { Stop: [command('node ~/.claude/hooks/a.mjs')] } }
  const dir = hooksDir({ 'a.mjs': "import './b.mjs'\n", 'b.mjs': "export * from './c.mjs'\n", 'c.mjs': '' })
  assert.deepEqual(unreachableHooks(settings, dir), [])
})

test('고집 사례: 환경 변수와 인자가 붙은 셸 명령도 등록으로 본다', () => {
  const settings = { hooks: { Stop: [command('NOTIFY_SKIP_IF_PENDING=1 bash ~/.claude/hooks/notify.sh "작업 완료"')] } }
  assert.deepEqual(unreachableHooks(settings, hooksDir({ 'notify.sh': 'echo\n' })), [])
})
