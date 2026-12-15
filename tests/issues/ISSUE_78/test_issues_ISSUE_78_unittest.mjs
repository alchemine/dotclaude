// 단위 테스트: 선 색, 번호표 테두리 색, 구분선, 데이터 표, 정의 검사.
// 가이드 예시는 묶음 하나와 입출력 칸 둘이고, values 에 세 값의 설명과 형식, 한 값의 예시가 있다.
import assert from 'node:assert/strict'
import test from 'node:test'

import { IO_BADGE, LANE_COLORS, LINE, badgeColors, check, draw, guideExample, lineColors } from './conftest.mjs'

test('선은 #9aa4b5, 번호표 테두리는 처리가 보낸 것은 묶음 색, 입출력 칸이 보낸 것은 #4f76ad 다', () => {
  const drawing = draw(guideExample())
  assert.deepEqual(lineColors(drawing), [LINE])
  assert.deepEqual(badgeColors(drawing).sort(), [IO_BADGE, LANE_COLORS[0]].sort())
})

test('입력 칸 아래와 출력 칸 위에 굵기 2 의 구분선을 긋고 "입력", "출력"을 적는다', () => {
  const drawing = draw(guideExample())
  assert.equal(drawing.dividers.length, 2)
  assert.ok(drawing.dividers[0] < drawing.dividers[1])
  assert.deepEqual(drawing.labels, ['입력', '출력'])
})

test('데이터 표는 데이터, 설명, 형식, 예시 열이고, 적은 것이 없는 칸에는 "기록 없음"을 적는다', () => {
  const logics = guideExample()
  const drawing = draw(logics)
  assert.deepEqual(drawing.heads, ['', '데이터', '설명', '형식', '예시'])
  const missing = Object.values(logics.values).filter((v) => !v.example).length
  assert.equal(drawing.cells.filter((c) => c === '기록 없음').length, missing)
})

test('values 가 없으면 데이터 표는 번호와 데이터 두 열이다', () => {
  const logics = guideExample()
  delete logics.values
  assert.deepEqual(draw(logics).heads, ['', '데이터'])
})

test('values 에 빠진 값, flows 에 없는 값, 형식이 없는 값을 알리고 그리지 않는다', () => {
  const logics = guideExample()
  delete logics.values['확정 상품']
  logics.values['없는 값'] = { description: '설명', type: 'str' }
  delete logics.values['일치 상품'].type
  const { status, problems } = check(logics)
  assert.notEqual(status, 0)
  assert.deepEqual(problems.sort(), [
    "값 '없는 값': flows 에 없는 값 이름이다",
    "값 '일치 상품': description 과 type 을 글자로 적는다",
    "값 '확정 상품': values 에 설명과 형식이 없다",
  ].sort())
})
