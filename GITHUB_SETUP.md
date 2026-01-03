# Инструкция по добавлению проекта в GitHub

## Шаг 1: Установите Git (если еще не установлен)

Скачайте и установите Git с [git-scm.com](https://git-scm.com/download/win)

## Шаг 2: Инициализируйте Git репозиторий

Откройте PowerShell или Command Prompt в папке проекта и выполните:

```bash
cd D:\catview
git init
```

## Шаг 3: Добавьте все файлы

```bash
git add .
```

## Шаг 4: Создайте первый коммит

```bash
git commit -m "Initial commit: CatView Minecraft Server Management System"
```

## Шаг 5: Создайте репозиторий на GitHub

1. Перейдите на [github.com](https://github.com)
2. Войдите в свой аккаунт
3. Нажмите кнопку "+" в правом верхнем углу
4. Выберите "New repository"
5. Название репозитория: `shizumurasakionelovesogood`
6. Выберите Public или Private
7. НЕ добавляйте README, .gitignore или лицензию (они уже есть)
8. Нажмите "Create repository"

## Шаг 6: Подключите локальный репозиторий к GitHub

GitHub покажет вам команды. Выполните:

```bash
git remote add origin https://github.com/ВАШ_USERNAME/shizumurasakionelovesogood.git
```

Замените `ВАШ_USERNAME` на ваш GitHub username.

## Шаг 7: Загрузите код на GitHub

```bash
git branch -M main
git push -u origin main
```

Если GitHub попросит авторизацию:
- Используйте Personal Access Token вместо пароля
- Создайте токен: GitHub Settings → Developer settings → Personal access tokens → Tokens (classic)
- Права: `repo` (полный доступ к репозиториям)

## Альтернативный способ через GitHub Desktop

1. Скачайте [GitHub Desktop](https://desktop.github.com/)
2. Установите и войдите в аккаунт
3. File → Add Local Repository
4. Выберите папку `D:\catview`
5. Publish repository → Назовите `shizumurasakionelovesogood`
6. Нажмите "Publish repository"

## После загрузки

После успешной загрузки:
1. Перейдите на страницу репозитория на GitHub
2. Убедитесь, что все файлы загружены
3. Теперь можно подключить Vercel для автоматического деплоя

## Важно!

Убедитесь, что файл `.env` НЕ загружен в репозиторий (он уже в .gitignore).
Никогда не коммитьте API ключи и пароли!

