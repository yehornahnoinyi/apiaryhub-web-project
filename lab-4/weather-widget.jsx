const { useState, useEffect, useCallback } = React;

function evaluateBeeFlight(tempMax, windSpeed, precipProb) {
  if (precipProb >= 50 || tempMax < 14) return { status: "Несприятливо", badgeClass: "badge-bad", note: "Бджоли залишаються у вулику" };
  if (tempMax >= 18 && windSpeed <= 6 && precipProb < 25) return { status: "Ідеально для медозбору", badgeClass: "badge-good", note: "Активний літ та збір нектару" };
  return { status: "Помірно сприятливо", badgeClass: "badge-warn", note: "Обмежений виліт на близькі медоноси" };
}

function ForecastDayCard({ day }) {
  const flight = evaluateBeeFlight(day.tempMax, day.windMax, day.precipProb);
  return (
    <article className="forecast-card">
      <div className="forecast-date">{day.dateFormatted}</div>
      <div className="forecast-temps"><span className="temp-max">+{day.tempMax}°C</span><span className="temp-min">вночі {day.tempMin}°C</span></div>
      <ul className="forecast-metrics"><li>Вітер: <strong>{day.windMax} м/с</strong></li><li>Опади: <strong>{day.precipProb}%</strong></li></ul>
      <div className={`flight-badge ${flight.badgeClass}`}><strong>{flight.status}</strong><span>{flight.note}</span></div>
    </article>
  );
}

function ApiaryWeatherWidget() {
  const [cityInput, setCityInput] = useState("Кривий Ріг");
  const [activeLocation, setActiveLocation] = useState({ name: "Кривий Ріг, Україна", lat: 47.9105, lon: 33.3918 });
  const [daysCount, setDaysCount] = useState(5);
  const [forecast, setForecast] = useState([]);
  const [isLoading, setIsLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState("");

  const fetchWeatherByCoords = useCallback(async (lat, lon, locationLabel, days) => {
    setIsLoading(true); setErrorMsg("");
    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), 8000);
    try {
      const url = `https://api.open-meteo.com/v1/forecast?latitude=${lat}&longitude=${lon}&daily=temperature_2m_max,temperature_2m_min,precipitation_probability_max,wind_speed_10m_max&wind_speed_unit=ms&timezone=auto&forecast_days=${days}`;
      const response = await fetch(url, { signal: controller.signal });
      clearTimeout(timeoutId);
      if (!response.ok) throw new Error(`HTTP ${response.status}`);
      const data = await response.json();
      const parsedDays = data.daily.time.map((isoDate, idx) => ({
        isoDate,
        dateFormatted: new Date(isoDate).toLocaleDateString("uk-UA", { weekday: "short", day: "numeric", month: "long" }),
        tempMax: Math.round(data.daily.temperature_2m_max[idx]),
        tempMin: Math.round(data.daily.temperature_2m_min[idx]),
        precipProb: data.daily.precipitation_probability_max[idx] ?? 0,
        windMax: Number(data.daily.wind_speed_10m_max[idx]).toFixed(1)
      }));
      setActiveLocation({ name: locationLabel, lat, lon });
      setForecast(parsedDays);
    } catch (err) {
      setErrorMsg(err.name === "AbortError" ? "Перевищено час очікування (таймаут 8 с)." : `Помилка завантаження: ${err.message}`);
      setForecast([]);
    } finally { setIsLoading(false); }
  }, []);

  useEffect(() => { fetchWeatherByCoords(activeLocation.lat, activeLocation.lon, activeLocation.name, daysCount); }, []);

  async function handleSearchSubmit(e) {
    e.preventDefault();
    if (!cityInput.trim()) return;
    setIsLoading(true); setErrorMsg("");
    try {
      const geoRes = await fetch(`https://geocoding-api.open-meteo.com/v1/search?name=${encodeURIComponent(cityInput)}&count=1&language=uk&format=json`);
      const geoData = await geoRes.json();
      if (!geoData.results?.length) { setIsLoading(false); setErrorMsg("Місто не знайдено."); return; }
      const p = geoData.results[0];
      await fetchWeatherByCoords(p.latitude, p.longitude, `${p.name} (${p.country})`, daysCount);
    } catch (err) { setIsLoading(false); setErrorMsg(err.message); }
  }

  function handleUseGeolocation() {
    if (!navigator.geolocation) { setErrorMsg("Geolocation API не підтримується."); return; }
    setIsLoading(true);
    navigator.geolocation.getCurrentPosition(
      (pos) => fetchWeatherByCoords(pos.coords.latitude, pos.coords.longitude, "Моя геолокація (GPS)", daysCount),
      (err) => { setIsLoading(false); setErrorMsg(err.message); }
    );
  }

  return (
    <section className="card" style={{ marginTop: "24px" }}>
      <span className="card-tag">React + AJAX</span>
      <h1>Метеомоніторинг медозбору для пасіки</h1>
      <form className="weather-controls" onSubmit={handleSearchSubmit}>
        <div><label>Населений пункт:</label><input type="text" value={cityInput} onChange={(e) => setCityInput(e.target.value)} disabled={isLoading} required /></div>
        <div><label>Днів:</label><select value={daysCount} onChange={(e) => { const d = Number(e.target.value); setDaysCount(d); fetchWeatherByCoords(activeLocation.lat, activeLocation.lon, activeLocation.name, d); }} disabled={isLoading}><option value={3}>3 дні</option><option value={5}>5 днів</option><option value={7}>7 днів</option></select></div>
        <div className="control-buttons">
          <button type="submit" className="btn" disabled={isLoading}>{isLoading ? "Завантаження..." : "Отримати прогноз"}</button>
          <button type="button" className="btn btn-outline" onClick={handleUseGeolocation} disabled={isLoading}>Моя геолокація</button>
        </div>
      </form>
      {errorMsg && <div className="status-box error">{errorMsg}</div>}
      {isLoading ? <div className="loader-box"><div className="spinner"></div><p>Виконується AJAX-запит...</p></div> : (
        forecast.length > 0 && <div style={{ marginTop: "20px" }}><h2>Локація: {activeLocation.name}</h2><div className="forecast-grid">{forecast.map((d) => <ForecastDayCard key={d.isoDate} day={d} />)}</div></div>
      )}
    </section>
  );
}
ReactDOM.createRoot(document.getElementById("react-weather-root")).render(<ApiaryWeatherWidget />);
