export default async function handler(req, res) {
    // 1. Включаем CORS, чтобы наш мини-апп из Телеграма мог получить ответ
    res.setHeader('Access-Control-Allow-Origin', '*');
    res.setHeader('Access-Control-Allow-Methods', 'GET, OPTIONS');
    res.setHeader('Access-Control-Allow-Headers', 'Content-Type');

    // Если это предварительный запрос от браузера (OPTIONS) - сразу отдаем ОК
    if (req.method === 'OPTIONS') {
        return res.status(200).end();
    }

    // 2. Получаем никнейм из ссылки (например, ?username=qwerty)
    const { username } = req.query;

    if (!username) {
        return res.status(400).json({ error: 'Username не передан' });
    }

    try {
        // 3. Делаем серверный запрос к TikTok API
        const apiUrl = `https://www.tikwm.com/api/user/info?unique_id=${encodeURIComponent(username)}`;
        
        const response = await fetch(apiUrl, {
            headers: {
                // Прикидываемся браузером, чтобы сервера не отбили запрос
                'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36'
            }
        });
        
        const data = await response.json();
        
        // 4. Отдаем результат нашему мини-апу
        return res.status(200).json(data);
    } catch (error) {
        return res.status(500).json({ error: 'Ошибка при запросе к API', details: error.message });
    }
}
