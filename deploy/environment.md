# Окружение frontend

## GitHub

В Secrets обоих репозиториев нужен `DEPLOY_SSH_KEY` — приватный SSH-ключ пользователя
деплоя. Если ключ зашифрован, добавить Secret `DEPLOY_SSH_PASSPHRASE`; иначе он не нужен.
Пароли БД, JWT и MinIO нужны только backend Deploy; frontend их не получает.

Variables для Deploy (environment production или repository):

- `DEPLOY_HOST`: `87.251.86.113`.
- `DEPLOY_USER`: `krefature`.
- `DEPLOY_HOST_FINGERPRINT`: `SHA256:EL+0NY7iPq4Jtj1cjTIImfnQwYUDfKWE6dskhODUCiA`.
- `APP_DOMAIN`: `87.251.86.113.nip.io`.
- `DEPLOY_PORT`: необязательно, по умолчанию `22`.
- `DEPLOY_PATH`: необязательно, по умолчанию `/opt/marketplace`.

Repository Variable для Build: `VITE_API_URL`, default `/api/v1`.
Build передаёт значение в Docker build arg, Vite включает его в браузерный JS.
Это публичная настройка. Ни один `VITE_*` не должен содержать пароли или токены.
Для смены этого значения требуется новая сборка; deploy не меняет уже собранный JS.

`BACKEND_URL` nginx меняется при запуске контейнера. В production он управляется
backend Deploy, default `http://auth:8081`. При относительном `VITE_API_URL=/api/v1`
смена VPS не требует пересборки frontend с новым IP.

CI/Build запускаются из main. Deploy использует тот же commit SHA и читает
APP_DOMAIN из GitHub Variables. На VPS сохраняет успешный FRONTEND_IMAGE в .env.

## Локально

Скопировать `.env.example` в `.env`. Адрес прокси Vite задаётся через `DEV_API_PROXY_TARGET` (API Gateway, по умолчанию `http://localhost:8080`); `.env` загружается через
loadEnv при чтении vite.config.ts. Для Docker Compose используются `BACKEND_URL`
и `FRONTEND_PORT`, публичный API URL передаётся через `VITE_API_URL`.

