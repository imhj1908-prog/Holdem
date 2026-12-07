# 텍사스 홀덤 (자체 서버 버전)

로그인 없이 누구나 AI 플레이 + 방 코드 온라인 플레이를 할 수 있습니다.
Node.js 18+ 필요. 서버는 방 정보를 메모리에 보관하며 6시간 지난 방은 자동 삭제합니다.

## 내 컴퓨터에서 실행
    npm install
    npm start        # http://localhost:3000

## 인터넷에 배포 (예: Render)
1. 이 폴더를 GitHub 저장소에 올립니다.
2. render.com → New → Web Service → 저장소 선택
   Build Command: `npm install` / Start Command: `npm start`
3. 배포 후 Settings → Custom Domains 에서 내 도메인을 추가하고,
   도메인 업체 DNS 에 Render 가 안내하는 CNAME 레코드를 등록합니다.
   (HTTPS 인증서는 자동 발급됩니다.)

Railway, Fly.io, VPS 등 WebSocket 을 지원하는 Node 호스팅이면 모두 가능합니다.
정적 호스팅(Netlify, GitHub Pages 등)만으로는 온라인 모드가 동작하지 않습니다.

## 구조
- `server.js`  : 정적 페이지 + WebSocket 방 서버 (약 40줄)
- `public/index.html` : 게임 (엔진은 방장 브라우저에서 실행, 서버는 중계만)
