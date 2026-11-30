# 0002. 배포는 Vercel Hobby, 앱마다 프로젝트 하나

- 상태: 채택 (2026-11-17)
- 관련: 브리프 D3, P6, P6-1 / [0001](0001-nextjs-and-monorepo.md), [0003](0003-notion-fetching-and-revalidation.md)

## 맥락

- 메인 사이트(Next.js)와 실험 앱 여러 개를 각각 독립 배포해야 한다.
- 비상업 개인 프로젝트라 비용이 들지 않아야 한다.
- 데이터 갱신을 Next.js 캐시·재검증과 웹훅으로 할 계획이라, 서버 기능(Functions)과 이미지 저장소가 필요하다.

## 결정

- **Vercel Hobby** 플랜으로 배포한다. 앱마다 Vercel 프로젝트를 하나씩 만든다 (저장소당 최대 25개).
- 각 프로젝트의 Root Directory를 앱 폴더(`apps/web`)로 두고, 앱의 `vercel.json`에서 빌드 명령을 `turbo run build`로 지정해 공용 패키지를 먼저 빌드한다.
- PR마다 미리보기 배포를 쓰고, `main` 병합이 운영 배포다.
- 쓰는 Vercel 기능: Functions(Route Handler), Blob(이미지), Cron(하루 1회 정리).

## 검토한 대안

| 대안                     | 고르지 않은 이유                                                                                 |
| ------------------------ | ------------------------------------------------------------------------------------------------ |
| Cloudflare Pages·Workers | Next.js의 캐시·재검증 기능을 그대로 쓰려면 별도 어댑터가 필요하다. 한도 초과·수익화 때 다시 검토 |
| Vercel Pro               | 지금 사용량에서는 Hobby 한도로 충분하다                                                          |

## 결과

- Next.js 기능(캐시, `revalidateTag`, `opengraph-image`)을 설정 없이 쓴다.
- Hobby 한도 안에서 설계해야 한다: Cron은 하루 1회까지, Blob은 저장 1GB·월 고급 작업 2,000회·전송 10GB. 한도를 넘으면 초과 과금이 아니라 사용이 막힌다.
- 수익화하거나 한도를 넘게 되면 Pro 또는 Cloudflare로 옮기는 것을 다시 검토한다.
