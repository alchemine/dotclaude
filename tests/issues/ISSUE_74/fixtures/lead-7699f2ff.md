README를 쓰려던 참에 테스트 결과가 아직 오지 않았어요. 결과 알림이 오면 README를 마저 쓰고 커밋 전 검수 보고를 드릴게요.

| 번호 | 검증 |
| ---- | ---- |
| 1 | 이 턴에 만든 파일: `install.sh`, `home/.zshrc`, `home/.aliases`, `home/.bash_aliases`, `home/.gitconfig`, `home/.vimrc`, `home/.config/starship.toml` |
| 2 | `home/.zshrc`에 `command -v starship`으로 확인한 뒤에만 `starship init zsh`를 부르는 줄을 넣음 |
| 3 | starship이 없는 실행 경로로 `.zshrc`를 읽는 테스트 `test_zsh_starts_cleanly_without_starship`을 더함. 실행 결과는 아직 받지 못함 |
| 4 | README 쓰기가 "먼저 읽어야 한다"는 오류로 실패했고, 그 뒤 기존 README를 읽기만 함 |

**구현 파일은 다 만들었고, 테스트 결과와 README만 남았어요.**

---

요청하신 대로 **starship이 없어도 `.zshrc`가 오류 없이 읽히게** 했고, 그 경우를 확인하는 테스트도 더했어요.² ³
설치 스크립트와 공통 설정 파일 여섯 개는 만들어 뒀어요.¹
README는 아직 저장소에 쓰이지 않았고, 테스트가 끝나면 확인된 동작만 담아 씁니다.⁴

```
     [#1] Manage shared shell settings in one repo and link them into each machine
  ■  ├─ 시작 전 확인
  ■  ├─ 이슈 등록과 개발 브랜치
  ■  ├─ 이슈 문서, 재현 테스트, 로직 문서
  ■  ├─ 구현 전 보고
     ├─ 구현과 테스트
  ■  │  ├─ 공통 설정 파일과 설치 스크립트
➤ ⊡  │  ├─ 전체 테스트 실행 (feature/alchemine/1-manage-shared-shell-settings)
  □  │  └─ README
  □  ├─ 결과 문서화
  □  ├─ 커밋 전 검수
  □  ├─ 커밋, PR
  □  └─ merge 와 정리
```