# CatView - Minecraft Server Management System

Веб-интерфейс для управления сервером Minecraft через плагин CatView.

## Структура проекта

- `plugin/` - Java плагин для Paper/Spigot сервера
- `site/` - React веб-интерфейс

## Установка

### Плагин

```bash
cd plugin
mvn clean package
```

Скопируйте JAR файл из `target/catview-plugin-1.0.0.jar` в папку `plugins` вашего сервера.

### Веб-интерфейс

```bash
cd site
npm install
```

Создайте файл `.env`:
```env
VITE_API_URL=http://your-server-ip:8081
VITE_API_KEY=your_api_key_from_plugin_config
```

Запуск:
```bash
npm run dev
```

## Деплой на Vercel

См. `site/DEPLOY.md` для инструкций по деплою на Vercel.

## Лицензия

MIT

