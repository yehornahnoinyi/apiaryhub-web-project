const { useState, useEffect } = React;

function App() {
  const [route, setRoute] = useState("home");
  const [theme, setTheme] = useState("light");
  const [serverTime, setServerTime] = useState("");
  const [user, setUser] = useState(null);

  useEffect(() => {
    fetch("/api/auth/context").then((r) => r.json()).then((d) => {
      setTheme(d.activeTheme); setServerTime(d.serverTime); setUser(d.user);
      document.body.classList.toggle("dark-theme", d.activeTheme === "dark");
    });
  }, []);

  async function toggleTheme() {
    const next = theme === "light" ? "dark" : "light";
    const res = await fetch("/api/auth/theme", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ theme: next }) });
    const d = await res.json();
    setTheme(d.activeTheme);
    document.body.classList.toggle("dark-theme", d.activeTheme === "dark");
  }

  return (
    <div>
      <header className="site-header">
        <div className="container header-inner">
          <a href="#home" className="logo" onClick={(e) => { e.preventDefault(); setRoute("home"); }}>ApiaryHub</a>
          <nav className="main-nav">
            <ul>
              <li><a href="#home" aria-current={route === "home" ? "page" : undefined} onClick={(e) => { e.preventDefault(); setRoute("home"); }}>Головна</a></li>
              <li><a href="#catalog" aria-current={route === "catalog" ? "page" : undefined} onClick={(e) => { e.preventDefault(); setRoute("catalog"); }}>Каталог (API)</a></li>
              <li><a href="#community" aria-current={route === "community" ? "page" : undefined} onClick={(e) => { e.preventDefault(); setRoute("community"); }}>Коментарі</a></li>
              <li><a href="#auth" aria-current={route === "auth" ? "page" : undefined} onClick={(e) => { e.preventDefault(); setRoute("auth"); }}>{user ? `Кабінет (${user.name})` : "Вхід / Реєстрація"}</a></li>
              <li><a href="/api-docs" target="_blank" rel="noreferrer">Swagger API ↗</a></li>
            </ul>
          </nav>
          <button type="button" className="btn btn-outline" onClick={toggleTheme}>{theme === "dark" ? "☀ Денна" : "🌙 Нічна"}</button>
        </div>
      </header>
      <main className="container">
        <div className="server-banner">Час сервера: <strong>{serverTime}</strong> | Тема (cookies/час): <strong>{theme}</strong> {user && <span>| Користувач: <strong>{user.name}</strong> ({user.role}) <button className="link-btn" onClick={async () => { await fetch("/api/auth/logout", { method: "POST" }); setUser(null); }}>Вийти</button></span>}</div>
        {route === "home" && <section className="hero"><span className="season-badge">Full-Stack SPA • Лаб №5–6</span><h1>ApiaryHub: Клієнт-серверна платформа бджолярів</h1><p>React-роутинг, локальний сервер Express, хешування паролів, файлове сховище коментарів та REST API зі Swagger.</p></section>}
        {route === "catalog" && <CatalogApiView user={user} />}
        {route === "community" && <CommentsView user={user} />}
        {route === "auth" && <AuthView onAuth={setUser} />}
      </main>
      <footer className="site-footer"><div className="container"><p>© 2026 ApiaryHub — Студент КМ-42 Нагнойний Єгор.</p></div></footer>
    </div>
  );
}

function CatalogApiView({ user }) {
  const [items, setItems] = useState([]);
  const [name, setName] = useState(""); const [plant, setPlant] = useState(""); const [price, setPrice] = useState("");
  useEffect(() => { fetch("/api/honey").then((r) => r.json()).then(setItems); }, []);

  async function addHoney(e) {
    e.preventDefault();
    const res = await fetch("/api/honey", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ name, plant, price }) });
    if (res.ok) { setItems([...items, await res.json()]); setName(""); setPlant(""); setPrice(""); }
  }

  return (
    <section className="card" style={{ marginTop: "24px" }}>
      <h1>Каталог сортів меду (REST API)</h1>
      <table className="honey-table">
        <thead><tr><th>Сорт</th><th>Медонос</th><th>Ціна</th>{user?.role === "admin" && <th>Дія</th>}</tr></thead>
        <tbody>{items.map((i) => <tr key={i.id}><td><strong>{i.name}</strong></td><td>{i.plant}</td><td>{i.price} грн</td>{user?.role === "admin" && <td><button className="btn" onClick={async () => { await fetch(`/api/honey/${i.id}`, { method: "DELETE" }); setItems(items.filter((x) => x.id !== i.id)); }}>Видалити</button></td>}</tr>)}</tbody>
      </table>
      {user?.role === "admin" && <form onSubmit={addHoney} style={{ marginTop: "16px" }}><div className="grid-3"><input placeholder="Сорт" value={name} onChange={(e) => setName(e.target.value)} required /><input placeholder="Медонос" value={plant} onChange={(e) => setPlant(e.target.value)} required /><input type="number" placeholder="Ціна" value={price} onChange={(e) => setPrice(e.target.value)} required /></div><button className="btn">Додати сорт</button></form>}
    </section>
  );
}

function CommentsView({ user }) {
  const [items, setItems] = useState([]); const [page, setPage] = useState(1); const [hasMore, setHasMore] = useState(false);
  const [author, setAuthor] = useState(user?.name || ""); const [text, setText] = useState("");

  async function load(p, append) {
    const d = await (await fetch(`/api/comments?page=${p}&limit=3&format=json`)).json();
    setItems((prev) => append ? [...prev, ...d.items] : d.items); setPage(d.page); setHasMore(d.hasMore);
  }
  useEffect(() => { load(1, false); }, []);

  async function submit(e) {
    e.preventDefault();
    await fetch("/api/comments", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ author, text }) });
    setText(""); load(1, false);
  }

  return (
    <div className="grid-2" style={{ marginTop: "24px" }}>
      <section className="card">
        <h1>Коментарі пасічників (пагінація по 3)</h1>
        {items.map((c) => <div key={c.id} className="comment-card"><div className="comment-header"><strong>{c.author}</strong><span>{c.createdAt}</span></div><p>{c.text}</p></div>)}
        {hasMore && <button className="btn btn-outline" onClick={() => load(page + 1, true)}>Завантажити ще 3</button>}
      </section>
      <aside className="card">
        <h2>Додати коментар</h2>
        <form onSubmit={submit}><div className="form-group"><label>Ім'я:</label><input value={author} onChange={(e) => setAuthor(e.target.value)} required /></div><div className="form-group"><label>Текст:</label><textarea rows="3" value={text} onChange={(e) => setText(e.target.value)} required /></div><button className="btn">Надіслати</button></form>
      </aside>
    </div>
  );
}

function AuthView({ onAuth }) {
  const [mode, setMode] = useState("login"); const [name, setName] = useState(""); const [email, setEmail] = useState("beekeeper@apiaryhub.ua"); const [password, setPassword] = useState("honey2026"); const [msg, setMsg] = useState("");
  async function submit(e) {
    e.preventDefault();
    const res = await fetch(mode === "login" ? "/api/auth/login" : "/api/auth/register", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ name, email, password }) });
    const d = await res.json();
    setMsg(d.message || d.error);
    if (res.ok) onAuth(d.user);
  }
  return (
    <section className="card" style={{ marginTop: "24px", maxWidth: "520px" }}>
      <h1>{mode === "login" ? "Вхід" : "Реєстрація"}</h1>
      <div style={{ margin: "10px 0" }}><button className="btn" onClick={() => setMode("login")}>Вхід</button> <button className="btn btn-outline" onClick={() => setMode("register")}>Реєстрація</button></div>
      <form onSubmit={submit}>
        {mode === "register" && <div className="form-group"><label>ПІБ:</label><input value={name} onChange={(e) => setName(e.target.value)} required /></div>}
        <div className="form-group"><label>Email:</label><input type="email" value={email} onChange={(e) => setEmail(e.target.value)} required /></div>
        <div className="form-group"><label>Пароль:</label><input type="password" value={password} onChange={(e) => setPassword(e.target.value)} required /></div>
        <button className="btn">Підтвердити</button>
      </form>
      {msg && <div className="status-box success">{msg}</div>}
    </section>
  );
}

ReactDOM.createRoot(document.getElementById("root")).render(<App />);