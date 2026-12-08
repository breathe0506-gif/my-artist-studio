# My Artist Studio PWA

## 포함된 기능
- 취향 연구: 좋아하는 그림의 매력·분석·적용점 기록
- 작가 정체성: 감정, 반복 특징, 피하고 싶은 방향, 작가 소개 저장
- 작품 기획: 상황, 첫인상, 구도·연출 계획 저장
- SNS 브랜딩: 관객, 약속, 게시 전략 및 게시물 실험 기록
- 성장 기록
- JSON 백업/복원
- 전체 기록을 ChatGPT 피드백 요청문으로 복사
- PWA manifest와 서비스 워커(오프라인 캐시)

## 중요한 제한
기록은 현재 브라우저의 localStorage에 저장됩니다. PC와 휴대폰 사이 자동 동기화는 아직 없습니다.
실제 PWA 설치에는 HTTPS로 제공되는 웹 주소가 필요합니다. 이 ZIP 자체를 휴대폰에 설치하는 APK는 아닙니다.

## GitHub Pages에 올리는 방법
1. GitHub에 로그인하고 새 저장소(repository)를 만듭니다.
2. 이 ZIP을 PC에서 압축 해제합니다.
3. 압축 해제한 폴더 안의 파일과 `icons` 폴더를 저장소 최상위(root)에 업로드합니다.
4. 저장소의 Settings → Pages로 이동합니다.
5. Build and deployment에서 Deploy from a branch를 선택합니다.
6. Branch는 `main`, 폴더는 `/ (root)`로 설정하고 Save를 누릅니다.
7. 공개된 `https://계정이름.github.io/저장소이름/` 주소를 안드로이드 Chrome으로 엽니다.
8. Chrome 메뉴에서 '앱 설치' 또는 '홈 화면에 추가'를 선택합니다.

## PC 설치
배포된 HTTPS 주소를 Chrome 또는 Edge로 열고 주소창의 설치 아이콘 또는 브라우저 메뉴의 '앱 설치'를 선택합니다.

## 다음 개발 단계
PC/모바일 데이터 동기화를 원하면 Supabase 같은 클라우드 DB와 로그인 기능을 추가해야 합니다. OpenAI API 연결은 별도 과금이 발생할 수 있으므로, 우선 수동 복사 방식으로 사용하도록 구성했습니다.
