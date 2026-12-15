// 단위 테스트: 선의 불투명도.
// 선은 칸과 글자보다 흐리게, 그러나 logic graph 화면에서 고른 칸에 닿지 않는 선의 0.3 보다는 진하게 그린다.
import assert from 'node:assert/strict'
import test from 'node:test'

import { guideExample, render } from './conftest.mjs'

test('선의 불투명도가 0.3 보다 높고 0.6 보다 낮다', () => {
  const { opacity } = render(guideExample())
  assert.ok(opacity > 0.3 && opacity < 0.6, `선의 불투명도가 ${opacity} 다`)
})
