const { TelegramBot } = require('node-telegram-bot-api');
const db = require('./db');

const token = '8907830200:AAFA0osSG4MUNvc_S6hh9B2-31AMBEj80Iw';
const bot = new TelegramBot(token, { polling: true });

bot.onText(/\/start/, (msg) => {
    const chatId = msg.chat.id;
    bot.sendMessage(chatId, 'Привет, октагон!');
});

bot.onText(/\/help/, (msg) => {
    const chatId = msg.chat.id;
    const helpText = `
Доступные команды:
/help - показать список команд
/site - ссылка на сайт Октагона
/creator - информация о создателе
/randomItem - случайный предмет из БД
/deleteItem <id> - удалить предмет по ID
/getItemByID <id> - получить предмет по ID
    `;
    bot.sendMessage(chatId, helpText);
});

bot.onText(/\/site/, (msg) => {
    const chatId = msg.chat.id;
    bot.sendMessage(chatId, 'Сайт Октагона: https://octagon.ru/');
});

bot.onText(/\/creator/, (msg) => {
    const chatId = msg.chat.id;
    bot.sendMessage(chatId, 'Zuban Ivan');
});

bot.onText(/\/randomItem/, async (msg) => {
    const chatId = msg.chat.id;
    try {
        const [countResult] = await db.query('SELECT COUNT(*) as count FROM Items');
        const count = countResult[0].count;
        if (count === 0) {
            bot.sendMessage(chatId, 'В базе данных нет ни одного предмета.');
            return;
        }
        const randomOffset = Math.floor(Math.random() * count);
        const [rows] = await db.query('SELECT * FROM Items LIMIT 1 OFFSET ?', [randomOffset]);
        const item = rows[0];
        if (!item) {
            bot.sendMessage(chatId, 'Не удалось найти случайный предмет.');
            return;
        }
        const response = `(${item.id}) - ${item.name}: ${item.desc}`;
        bot.sendMessage(chatId, response);
    } catch (err) {
        console.error(err);
        bot.sendMessage(chatId, 'Ошибка при получении случайного предмета.');
    }
});

bot.onText(/\/deleteItem (.+)/, async (msg, match) => {
    const chatId = msg.chat.id;
    const id = parseInt(match[1]);
    if (isNaN(id) || id <= 0) {
        bot.sendMessage(chatId, 'Ошибка: ID должен быть положительным числом.');
        return;
    }
    try {
        const [existing] = await db.query('SELECT * FROM Items WHERE id = ?', [id]);
        if (existing.length === 0) {
            bot.sendMessage(chatId, 'Ошибка: предмет с таким ID не найден.');
            return;
        }
        await db.query('DELETE FROM Items WHERE id = ?', [id]);
        bot.sendMessage(chatId, `Удачно: предмет с ID ${id} удалён.`);
    } catch (err) {
        console.error(err);
        bot.sendMessage(chatId, 'Ошибка при удалении предмета.');
    }
});

bot.onText(/\/getItemByID (.+)/, async (msg, match) => {
    const chatId = msg.chat.id;
    const id = parseInt(match[1]);
    if (isNaN(id) || id <= 0) {
        bot.sendMessage(chatId, 'Ошибка: ID должен быть положительным числом.');
        return;
    }
    try {
        const [rows] = await db.query('SELECT * FROM Items WHERE id = ?', [id]);
        if (rows.length === 0) {
            bot.sendMessage(chatId, 'Ошибка: предмет с таким ID не найден.');
            return;
        }
        const item = rows[0];
        const response = `(${item.id}) - ${item.name}: ${item.desc}`;
        bot.sendMessage(chatId, response);
    } catch (err) {
        console.error(err);
        bot.sendMessage(chatId, 'Ошибка при получении предмета.');
    }
});

bot.on('error', (error) => {
    console.log('Ошибка:', error);
});

console.log('Бот запущен!');