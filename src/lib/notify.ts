export async function notifyBooking(data: { name: string; phone: string; date?: string; time?: string; guests?: number; comment?: string }) {
  const token = import.meta.env.TELEGRAM_BOT_TOKEN || process.env.TELEGRAM_BOT_TOKEN;
  const chat = import.meta.env.TELEGRAM_CHAT_ID || process.env.TELEGRAM_CHAT_ID;
  if (!token || !chat) return;

  const text = [
    'Новая заявка',
    `Имя: ${data.name}`,
    `Телефон: ${data.phone}`,
    data.date ? `Дата: ${data.date}` : '',
    data.time ? `Время: ${data.time}` : '',
    data.guests ? `Гостей: ${data.guests}` : '',
    data.comment ? `Комментарий: ${data.comment}` : ''
  ].filter(Boolean).join('\n');

  try {
    await fetch(`https://api.telegram.org/bot${token}/sendMessage`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ chat_id: chat, text })
    });
  } catch {
    /* уведомление не критично */
  }
}
