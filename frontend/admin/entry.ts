// Точка входа админки внутри её корня (vite.admin.config.ts → root: admin).
// Путь из HTML к ../src Vite в режиме разработки переписывает неверно, а относительный импорт из модуля — нет.
import '../src/admin/app/main';
