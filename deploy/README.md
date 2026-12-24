# Деплой frontend

Secrets, Variables и build/runtime ENV описаны в [environment.md](environment.md).

Push в `main` запускает Build: сначала вызывается CI (стиль, TypeScript,
сборка, аудит зависимостей и Docker-сборка), затем публикуется образ
ghcr.io/<github.repository_owner>/marketplace-frontend с тегами latest и SHA.
Отдельный workflow Deploy запускает обновление Swarm после успешного Build из
`main`. Перед подключением к VPS он сверяет SHA сборки с текущим SHA `main`.

Deploy выполняет `deploy/deploy-frontend.sh` из того же коммита `main`.
Скрипт скачивает образ с SHA проверенной сборки, закрепляет его digest и обновляет
только Swarm-сервис `marketplace_frontend`. После готовности контейнера проверяет
HTTPS сайта и сохраняет успешный FRONTEND_IMAGE в `/opt/marketplace/.env`.
При ошибке обновления или HTTP-проверки возвращает предыдущий образ и завершает
workflow с ошибкой. Ошибка скачивания образа прерывает деплой до обновления сервиса;
для временных сетевых сбоев предусмотрены три попытки.

Используются существующий secret DEPLOY_SSH_KEY и GitHub environment production.
Если environment ограничен списком веток, в его Deployment branches нужно
разрешить `main`. Запуски Build и Deploy сериализованы в своих группах
concurrency. На VPS frontend и backend используют общую блокировку `flock`.

PR в `main` запускает только CI. Push в другие ветки не запускает эту цепочку.
Ручной запуск Build собирает и публикует образ только из `main`.
Для события `workflow_run` файл Deploy должен находиться в ветке по умолчанию
`main`.

Конфигурация инфраструктуры `infra/app-stack.yml` совпадает с копией backend.
Обе копии поддерживать одинаковыми; изменения инфраструктуры применяются отдельно
через `docker stack deploy`. Обычный релиз frontend обновляет его образ, сохраняя
работающий стек. Последующий backend-деплой использует закреплённый FRONTEND_IMAGE
из серверного `/opt/marketplace/.env`.

Traefik, .env, сети и существующий том PostgreSQL предварительно готовятся по
инструкции infra/README.md backend-репозитория. Новый frontend не публикует порт
8082: вход выполняется через Traefik на https://<APP_DOMAIN>.
Backend nginx upstream внутри стека — http://auth:8081, браузер использует /api/v1.
Catalog использует /api/v1/catalog/products и /api/v1/catalog/categories;
для его поиска в общем стеке запускается Elasticsearch. Локальный docker-compose.yml остаётся для разработки.
