# Hexlet Chat

[![hexlet-check](https://github.com/funcold/react-urfu-project-12/actions/workflows/hexlet-check.yml/badge.svg)](https://github.com/funcold/react-urfu-project-12/actions)
[![CI](https://github.com/funcold/react-urfu-project-12/actions/workflows/ci.yml/badge.svg)](https://github.com/funcold/react-urfu-project-12/actions/workflows/ci.yml)

Чат на React с регистрацией, каналами и обменом сообщениями через Socket.IO. Сервер хранит данные в памяти до перезапуска.

## Запуск

Для сборки подойдёт Node.js 24.

```bash
make install
make build
make start
```

Откройте [чат](http://localhost:5001). Для входа используйте логин и пароль `admin` или зарегистрируйтесь.

## Разработка

При работающем сервере запустите `npm run dev` в отдельном терминале. Команда `make lint` проверяет код.

## Развёртывание

Для Render укажите команду сборки `make install && make build` и команду запуска `make start`. Чтобы включить отправку ошибок в Sentry, задайте `VITE_SENTRY_DSN` перед сборкой.

<details>
<summary>Автоматические тесты Хекслета</summary>

Тесты запускаются на каждый коммит. За запуск отвечает файл `.github/workflows/hexlet-check.yml` — не удаляйте и не переименовывайте ни его, ни репозиторий.

</details>

## О Хекслете

[Хекслет](https://ru.hexlet.io/) — школа программирования: авторские программы обучения с практикой, поддержкой наставников и реальными проектами, которые остаются в резюме. Этот репозиторий — один из таких проектов.
