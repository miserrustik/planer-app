// Planer Plus: отдаёт событие календаря (.ics) по ссылке /ics?b=...
// Нужна для iPhone: Календарь открывается только по настоящей ссылке с типом text/calendar.
// Ничего не хранит: событие приходит в самой ссылке и сразу возвращается обратно.
export async function onRequestGet({ request }) {
  const u = new URL(request.url);
  const b = (u.searchParams.get('b') || '').replace(/-/g, '+').replace(/_/g, '/');
  let txt = '';
  try {
    const bin = atob(b);
    txt = new TextDecoder().decode(Uint8Array.from(bin, c => c.charCodeAt(0)));
  } catch (e) { return new Response('Bad request', { status: 400 }); }
  if (!txt.startsWith('BEGIN:VCALENDAR') || !txt.trim().endsWith('END:VCALENDAR') || txt.length > 10000) {
    return new Response('Bad request', { status: 400 });
  }
  const n = (u.searchParams.get('n') || 'planer-plus').replace(/[^A-Za-z0-9._-]/g, '') || 'planer-plus';
  return new Response(txt, {
    headers: {
      'Content-Type': 'text/calendar; charset=utf-8',
      'Content-Disposition': 'inline; filename="' + n + '.ics"',
      'Cache-Control': 'no-store',
      'X-Content-Type-Options': 'nosniff'
    }
  });
}
