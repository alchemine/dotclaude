커밋에 `__pycache__` 파일 네 개가 함께 들어간 것을 발견했어요. 명령이 끝나는 대로 `.gitignore`를 더하고 그 파일들을 빼는 커밋을 올릴게요.

| 번호 | 검증 |
| ---- | ---- |
| 1 | 커밋 명령의 `git status --short` 출력에 `tests/issues/1/__pycache__/` 아래 `.pyc` 파일 네 개가 `A`로 찍힘 |
| 2 | 커밋, push, PR 만들기의 결과는 아직 받지 못함 |

**제 실수로 테스트가 남긴 캐시 파일 네 개가 커밋 대상에 들어갔어요.**

---

`git add tests`로 폴더째 더하면서 **`__pycache__`를 걸러내지 않았어요**.¹
push와 PR 만들기가 같은 명령에 이어져 있어서 아직 결과를 받지 못했어요.²
명령이 끝나면 `.gitignore`에 `__pycache__/`를 넣고 그 파일들을 저장소에서 빼는 커밋을 같은 브랜치에 올립니다.

```
     [#1] Manage shared shell settings in one repo and link them into each machine
  ■  ├─ 시작 전 확인
  ■  ├─ 이슈 등록과 개발 브랜치
  ■  ├─ 이슈 문서, 재현 테스트, 로직 문서
  ■  ├─ 구현 전 보고
  ■  ├─ 구현과 테스트
  ■  ├─ 결과 문서화
  ■  ├─ 커밋 전 검수
     ├─ 커밋, PR
➤ ⊡  │  ├─ 커밋과 push (feature/alchemine/1-manage-shared-shell-settings)
  □  │  ├─ 캐시 파일 빼기
  □  │  └─ PR
  □  └─ merge 와 정리
```