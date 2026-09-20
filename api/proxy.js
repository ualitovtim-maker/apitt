export default async function handler(req, res) {
    // Включаем разрешения, чтобы Телеграм не ругался
    res.setHeader('Access-Control-Allow-Origin', '*');
    res.setHeader('Access-Control-Allow-Methods', 'GET, OPTIONS');

    if (req.method === 'OPTIONS') return res.status(200).end();

    const { username, image_url } = req.query;

    // РЕЖИМ 1: VERCEL СКАЧИВАЕТ И ОТДАЕТ КАРТИНКУ (Обход блокировок)
    if (image_url) {
        try {
            const imgRes = await fetch(image_url, {
                headers: { 
                    'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36',
                    'Referer': 'https://www.tiktok.com/'
                }
            });
            const arrayBuffer = await imgRes.arrayBuffer();
            res.setHeader('Content-Type', imgRes.headers.get('content-type') || 'image/jpeg');
            res.setHeader('Cache-Control', 'public, max-age=86400');
            return res.status(200).send(Buffer.from(arrayBuffer));
        } catch (e) {
            return res.status(500).send('Ошибка загрузки фото');
        }
    }

    // РЕЖИМ 2: ПОИСК ПРОФИЛЯ
    if (username) {
        try {
            const apiUrl = `https://www.tikwm.com/api/user/info?unique_id=${encodeURIComponent(username)}`;
            const response = await fetch(apiUrl, {
                headers: { 'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64)' }
            });
            const data = await response.json();
            return res.status(200).json(data);
        } catch (error) {
            return res.status(500).json({ error: 'API Error' });
        }
    }

    return res.status(400).json({ error: 'Нет параметров' });
}
