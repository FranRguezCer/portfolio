import { station, type SunTimes } from './view';

const canary = 'Atlantic/Canary';
const madrid = 'Europe/Madrid';
const pad = (n: number) => String(n).padStart(2, '0');
const spanish = () => document.documentElement.lang === 'es';

function updateClocks() {
  const now = new Date();
  const locale = spanish() ? 'es-ES' : 'en-GB';
  const date = now.toLocaleDateString(locale, { timeZone: canary, day: 'numeric', month: 'short', year: 'numeric' });
  const time = now.toLocaleTimeString(locale, { timeZone: canary, hour: '2-digit', minute: '2-digit', hourCycle: 'h23' });
  const clock = document.querySelector('time')!;
  clock.dateTime = now.toISOString();
  clock.textContent = date + ' · ' + time;
  // Avoid relying on the browser's locale-specific name for a zero UTC offset.
  const offset = (Number(time.split(':')[0]) - now.getUTCHours() + 24) % 24;
  document.querySelector('#zone')!.textContent = offset === 0 ? 'WET · UTC+0' : 'WEST · UTC+1';

  const hour = Number(now.toLocaleTimeString('es-ES', { timeZone: madrid, hour: '2-digit', hourCycle: 'h23' }));
  const timeOfDay = hour < 6 ? 'de la madrugada' : hour < 13 ? 'de la mañana' : hour < 21 ? 'de la tarde' : 'de la noche';
  const mainland = (hour % 12 || 12) + ':' + pad(now.getUTCMinutes());
  const broadcast = document.querySelector('#mainland-time')!;
  const message = spanish()
    ? (hour % 12 === 1 ? 'Es la ' : 'Son las ') + mainland + ' ' + timeOfDay + ', '
    : mainland + (hour < 12 ? ' am' : ' pm') + ' in mainland Spain, ';
  if (broadcast.textContent !== message) broadcast.textContent = message;
}

const icons = {
  sun: 'M12 2v2m0 16v2M2 12h2m16 0h2M5 5l1.5 1.5m11 11L19 19M5 19l1.5-1.5m11-11L19 5M17 12a5 5 0 1 1-10 0 5 5 0 0 1 10 0',
  moon: 'M20.8 14.3A9.2 9.2 0 0 1 9.7 3.2a9.1 9.1 0 1 0 11.1 11.1Z',
  cloud: 'M6 17a4 4 0 0 1-.2-8A6 6 0 0 1 17.4 10a3.5 3.5 0 0 1 .1 7Z',
  rain: 'M5 14a3 3 0 0 1 .5-6 6 6 0 0 1 11.8.8A3 3 0 0 1 19 14M8 16l-1 3m6-2-1 4m6-5-1 3',
};

function description(code: number) {
  if (code === 0) return ['Despejado', 'Clear'];
  if (code === 1) return ['Poco nuboso', 'Mostly clear'];
  if (code === 2) return ['Intervalos nubosos', 'Partly cloudy'];
  if (code === 3) return ['Cubierto', 'Overcast'];
  if (code <= 48) return ['Niebla', 'Fog'];
  if (code <= 57) return ['Llovizna', 'Drizzle'];
  if (code <= 67) return ['Lluvia', 'Rain'];
  if (code <= 77 || code === 85 || code === 86) return ['Nieve', 'Snow'];
  if (code <= 82) return ['Chubascos', 'Showers'];
  return ['Tormentas', 'Thunderstorms'];
}

type Forecast = {
  current: { temperature_2m: number; relative_humidity_2m: number; weather_code: number; is_day: number };
  daily: { weather_code: number[]; sunrise: number[]; sunset: number[] };
};

const endpoint = 'https://api.open-meteo.com/v1/forecast?latitude=' + station.lat + '&longitude=' + station.lon
  + '&current=temperature_2m,relative_humidity_2m,weather_code,is_day'
  + '&daily=weather_code,sunrise,sunset&timeformat=unixtime&timezone=Atlantic%2FCanary&forecast_days=1';

export function initLocal() {
  const panel = document.querySelector<HTMLElement>('#local')!;
  const weather = document.querySelector<HTMLElement>('#weather')!;
  const conditions = document.querySelector<HTMLElement>('#conditions')!;
  const forecast = document.querySelector('#forecast')!;
  let result: Forecast | undefined;
  let sunTimes: SunTimes | undefined;
  let nextFetch = 0;
  let pending = false;
  function showWeather() {
    conditions.hidden = !result;
    if (!result) {
      forecast.textContent = pending
        ? (spanish() ? 'Consultando el tiempo…' : 'Checking the weather…')
        : (spanish() ? 'Meteo no disponible' : 'Weather unavailable');
      return;
    }
    const { current, daily } = result;
    const code = current.weather_code;
    const icon = code <= 1 ? (current.is_day ? 'sun' : 'moon') : code <= 48 ? 'cloud' : 'rain';
    document.querySelector('#weather-icon')!.setAttribute('d', icons[icon]);
    document.querySelector('#degrees')!.textContent = Math.round(current.temperature_2m) + ' °C';
    document.querySelector('#humidity')!.textContent = current.relative_humidity_2m + (spanish() ? ' % de humedad' : '% humidity');
    const today = description(daily.weather_code[0])[spanish() ? 0 : 1];
    forecast.textContent = (spanish() ? 'Hoy · ' : 'Today · ') + today;
  }

  async function refresh() {
    if (pending || Date.now() < nextFetch || document.hidden) return;
    pending = true;
    showWeather();
    try {
      const response = await fetch(endpoint, { signal: AbortSignal.timeout(9000) });
      if (!response.ok) throw new Error('Weather service unavailable');
      const data: Forecast = await response.json();
      const sunrise = data.daily.sunrise?.[0] * 1000;
      const sunset = data.daily.sunset?.[0] * 1000;
      if (Number.isFinite(sunrise) && Number.isFinite(sunset) && sunset > sunrise) {
        sunTimes = { sunrise, sunset };
      }
      const { temperature_2m, relative_humidity_2m, weather_code, is_day } = data.current;
      if (![temperature_2m, relative_humidity_2m, weather_code, is_day, data.daily.weather_code[0]].every(Number.isFinite)) {
        throw new Error('Incomplete forecast');
      }
      result = data;
      const now = new Date();
      const localHour = Number(now.toLocaleTimeString('es-ES', { timeZone: canary, hour: '2-digit', hourCycle: 'h23' }));
      const untilMidnight = (24 - localHour) * 60 - now.getUTCMinutes();
      nextFetch = now.setUTCMinutes(now.getUTCMinutes() + Math.min(15, untilMidnight), 0, 0);
    } catch {
      result = undefined;
      nextFetch = Date.now() + 60_000;
    } finally {
      pending = false;
      showWeather();
    }
  }

  function tick() {
    if (document.hidden) return;
    if (!panel.hidden) updateClocks();
    void refresh();
  }
  document.addEventListener('visibilitychange', tick);
  document.addEventListener('pp:lang', () => { updateClocks(); showWeather(); });
  window.addEventListener('online', () => { if (!result) { nextFetch = 0; void refresh(); } });
  window.setInterval(tick, 10_000);
  void refresh();
  function showLocal(stage: number) {
    panel.hidden = stage !== 2 && stage !== 3;
    panel.classList.toggle('arrived', stage === 3);
    weather.hidden = stage !== 3;
    if (!panel.hidden) tick();
  }
  return { showLocal, getSunTimes: () => sunTimes };
}
