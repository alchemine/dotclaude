| 번호 | 검증 |
| ---- | ---- |
| 1 | 임시 폴더에 [page.html](scripts/logics/page.html)을 복사해 솔루션 1과 2만 바꿔 그림. worktree 와 원본은 그대로 |
| 2 | 미리보기 dotfiles 그림을 직접 열어 봄: 7번 선이 1, 3, 5번 번호표 아래로 지나며 세로선마다 호를 그림 |
| 3 | 같은 그림: 선은 모두 회색이고, 번호표 테두리는 묶음마다 하늘색, 초록, 분홍, 입출력 칸은 파랑 |

**솔루션을 적용하면 어떻게 보이는지 미리보기 그림 두 장을 이미지 뷰어로 열어 드렸어요.**

---

원본 코드는 건드리지 않고, 임시 사본에만 솔루션을 적용해서 그렸어요.¹
맨 위 줄에서 7번 선이 이제 **번호표 아래로 지나가고, 1, 3, 5번 세로선을 넘는 곳마다 호가 보여요.**²
선은 모두 같은 회색이고, 어느 묶음이 보낸 선인지는 번호표 테두리 색으로 구분돼요.³

| 정의 | 지금 | 미리보기 |
|---|---|---|
| dotfiles | /private/tmp/claude-501/s/913157996272/scratchpad/after/dotfiles/logics.png | /private/tmp/claude-501/s/913157996272/scratchpad/preview78/dotfiles/logics.png |
| comic-translator | /private/tmp/claude-501/s/913157996272/scratchpad/after/comic-translator/logics.png | /private/tmp/claude-501/s/913157996272/scratchpad/preview78/comic-translator/logics.png |

---

```
     [#78] Keep logics graph lines off badges and draw them in one color
  ■  ├─ 이슈 등록
  ■  ├─ 개발 브랜치 worktree
  ■  ├─ 이슈 문서와 재현 테스트
➤ ⊡  ├─ 구현 전 보고 (feature/alchemine/78-keep-logics-graph-lines-off-badges-and-draw-them-in-one-color)
  □  ├─ 구현과 테스트
  □  ├─ 결과 문서화
  □  ├─ 커밋 전 검수
  □  └─ PR 과 merge
```
