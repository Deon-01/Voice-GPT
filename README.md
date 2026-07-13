# DOHEON Voice GPT

모바일 브라우저에서 마이크로 말하면 OpenAI가 답변하고 ElevenLabs Voice로 재생하는 개인용 PWA입니다.

## 1. 설치

```bash
npm install
```

## 2. 환경 변수

`.env.example`을 `.env`로 복사한 뒤 값을 입력합니다.

```env
OPENAI_API_KEY=...
ELEVENLABS_API_KEY=...
ELEVENLABS_VOICE_ID=...
OPENAI_MODEL=gpt-5.5
OPENAI_TRANSCRIBE_MODEL=gpt-4o-mini-transcribe
ELEVENLABS_MODEL=eleven_multilingual_v2
PORT=3000
```

## 3. 로컬 실행

```bash
npm start
```

PC 브라우저에서 `http://localhost:3000`을 엽니다.

## 4. 휴대폰에서 사용

마이크 권한 때문에 실제 휴대폰 사용은 HTTPS 배포를 권장합니다. Render, Railway, Fly.io 같은 Node 서버 호스팅에 이 폴더를 배포하고 환경 변수를 서버 설정에 등록하세요.

배포 URL을 아이폰 Safari에서 연 뒤 공유 > 홈 화면에 추가를 누르면 앱처럼 실행할 수 있습니다.

## 보안

`.env` 파일과 API 키를 GitHub에 올리지 마세요. API 요청은 서버를 거쳐 실행됩니다.
