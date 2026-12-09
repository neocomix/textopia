# textopia

## 출판사 홈·작품·단행본 페이지 (2026-12 개편)

- `/` 출판사 홈, `/<작품슬러그>` 작품 사이트, `/books`·`/books/<슬러그>` 단행본, `/textopia` 기존 『텍스토피아』 사이트. 5개 언어(ko/en/ja/zh/es).
- 페이지는 `node scripts/build.mjs` 가 `data/` 의 JSON에서 생성합니다. **생성된 HTML을 직접 고치지 말고 data 를 고친 뒤 빌드**하세요.
- 새 작품: `data/works/<slug>.ko.json` 추가 → `data/catalog.json` 의 works 에 `{"slug","author"}` 한 줄 → `assets/img/works/<slug>/cover.webp`(640x960) → 빌드.
- 새 단행본: `data/books/<slug>.ko.json` + `catalog.json` 의 bookOrder + `assets/img/books/<slug>/cover.webp`.
- 번역: `data/i18n/<lang>/works|books/<slug>.json` 에 번역한 키만 두면 됩니다. 없으면 한국어로 표시됩니다.
- 작가 9인: `data/authors.json`, 이미지 `assets/img/authors/`.

## 호스팅: Cloudflare Pages

- 빌드 명령 없음(정적 파일). 출력 디렉터리는 저장소 루트(`/`)입니다. 데이터를 고쳤다면 `node scripts/build.mjs`를 먼저 실행해 커밋합니다.
- `_redirects`(301 50건)와 `_headers`(캐시)는 `vercel.json`을 변환한 것입니다. Pages는 `.html` 확장자를 자동으로 없애 주므로 `cleanUrls` 설정은 필요 없습니다.
- 리다이렉트나 캐시를 바꿀 때는 `_redirects`/`_headers`를 고칩니다. Vercel로 되돌릴 경우를 위해 `vercel.json`은 남겨 둡니다.
