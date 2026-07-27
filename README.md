# 퀵MBTI (QuickMBTI)

12개 질문, 3분이면 끝나는 MBTI 테스트. 결과는 공유용 카드 이미지로 저장할 수 있습니다.
기획 문서는 [`docs/PRD-mbti.md`](docs/PRD-mbti.md) 참고.

## 개발

```bash
npm install
npm run dev
```

## 빌드

```bash
npm run build
```

## 배포

`main` 브랜치에 push되면 [`.github/workflows/deploy.yml`](.github/workflows/deploy.yml) 워크플로우가
자동으로 빌드 후 GitHub Pages에 배포합니다. 배포 URL: https://lution88.github.io/claude-mbti/

- 정적 호스팅 특성상 클라이언트 라우팅에 `HashRouter`를 사용합니다(예: `.../#/result/infp`).
- 저장소 이름이 바뀌면 `vite.config.ts`의 `base` 값도 함께 변경해야 합니다.
- 최초 1회, 저장소 Settings → Pages → Build and deployment → Source를
  **GitHub Actions**로 설정해야 워크플로우 배포가 활성화됩니다.

## 통계 데이터

`src/lib/statsApi.ts`는 현재 `localStorage` 기반 목업 구현입니다. 실제 백엔드(Firebase 등)로
교체하려면 이 파일의 `reportResult`, `fetchStats` 두 함수 내부만 수정하면 됩니다.
