const USERS_DB = [
  { email: "beekeeper@apiaryhub.ua", password: "honey2026", name: "Нагнойний Єгор", role: "Пасічник" },
  { email: "admin@apiaryhub.ua", password: "admin2026", name: "Адміністратор ApiaryHub", role: "Адмін" }
];

document.addEventListener("DOMContentLoaded", () => {
  initAuthPage();
  initToolsPage();
  initCatalogEventDispatch();
});

function initAuthPage() {
  const loginForm = document.getElementById("login-form");
  const emailInput = document.getElementById("login-email");
  const passInput = document.getElementById("login-pass");
  const emailHint = document.getElementById("email-validation-msg");
  const authMessage = document.getElementById("auth-result-msg");
  if (!loginForm || !emailInput) return;

  emailInput.addEventListener("blur", () => {
    const value = emailInput.value.trim();
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (value === "") {
      emailHint.textContent = "Поле електронної пошти не може бути порожнім.";
      emailHint.className = "status-msg error";
    } else if (!emailRegex.test(value)) {
      emailHint.textContent = "Некоректний формат e-mail (приклад: beekeeper@apiaryhub.ua).";
      emailHint.className = "status-msg error";
    } else {
      emailHint.textContent = "Формат e-mail коректний.";
      emailHint.className = "status-msg success";
    }
  });

  loginForm.addEventListener("submit", (event) => {
    event.preventDefault();
    const foundUser = USERS_DB.find(
      (u) => u.email === emailInput.value.trim().toLowerCase() && u.password === passInput.value
    );
    if (foundUser) {
      authMessage.innerHTML = `Успішний вхід! Вітаємо, <strong>${foundUser.name}</strong> (роль: <em>${foundUser.role}</em>). Доступ до журналу відкрито.`;
      authMessage.className = "status-box success";
      const addRecordSection = document.getElementById("add-journal-box");
      if (addRecordSection) addRecordSection.hidden = false;
    } else {
      authMessage.innerHTML = "Помилка авторизації: невірний логін або пароль. Спробуйте: <code>beekeeper@apiaryhub.ua</code> / <code>honey2026</code>";
      authMessage.className = "status-box error";
    }
  });

  const journalForm = document.getElementById("journal-form");
  const journalList = document.getElementById("journal-list");
  if (journalForm && journalList) {
    journalForm.addEventListener("submit", (event) => {
      event.preventDefault();
      const hiveNum = document.getElementById("hive-number").value.trim();
      const hiveNote = document.getElementById("hive-note").value.trim();
      if (!hiveNum || !hiveNote) return;
      const li = document.createElement("li");
      li.innerHTML = `<strong>Вулик №${hiveNum} (${new Date().toLocaleDateString("uk-UA")}):</strong> ${hiveNote}`;
      journalList.prepend(li);
      journalForm.reset();
    });
  }
}

function initToolsPage() {
  const calcForm = document.getElementById("syrup-calc-form");
  const calcResult = document.getElementById("calc-result-box");
  if (calcForm && calcResult) {
    calcForm.addEventListener("submit", (event) => {
      event.preventDefault();
      const hivesCount = Number(document.getElementById("hives-count").value);
      const ratio = document.getElementById("syrup-ratio").value;
      const additive = document.querySelector('input[name="additive"]:checked').value;
      const litersPerHive = ratio === "1:1" ? 1.5 : 3.0;
      const totalLiters = hivesCount * litersPerHive;
      const sugarShare = ratio === "1:1" ? 0.5 : ratio === "3:2" ? 0.6 : 0.67;
      const sugarKg = (totalLiters * sugarShare).toFixed(1);
      const waterLiters = (totalLiters * (1 - sugarShare)).toFixed(1);
      const additiveText = additive === "herbal" ? "з додаванням хвойно-полинового екстракту" : "без додаткових препаратів";
      calcResult.hidden = false;
      calcResult.className = "status-box success";
      calcResult.innerHTML = `<strong>Результат розрахунку для ${hivesCount} бджолосімей (${ratio}):</strong><br>• Цукор: <strong>${sugarKg} кг</strong><br>• Вода: <strong>${waterLiters} л</strong><br>• Вихід сиропу: ~${totalLiters.toFixed(1)} л (${additiveText}).`;
    });
  }

  const fileInput = document.getElementById("cert-file");
  const fileStatus = document.getElementById("file-upload-msg");
  if (fileInput && fileStatus) {
    fileInput.addEventListener("change", () => {
      const file = fileInput.files[0];
      if (!file) return;
      fileStatus.hidden = false;
      fileStatus.className = "status-box success";
      fileStatus.innerHTML = `Файл <strong>${file.name}</strong> (${(file.size / 1024).toFixed(1)} КБ) готовий до відправки.`;
    });
  }
}

function initCatalogEventDispatch() {
  const modeSelect = document.getElementById("catalog-action-select");
  const actionBtn = document.getElementById("catalog-action-btn");
  const tableBody = document.querySelector("#honey-catalog-table tbody");
  const actionStatus = document.getElementById("catalog-action-status");
  if (!modeSelect || !actionBtn || !tableBody) return;

  const initialRows = Array.from(tableBody.querySelectorAll("tr"));
  function handleFilterHighDiastase() {
    initialRows.forEach((row) => { row.style.display = Number(row.dataset.diastase) >= 15 ? "" : "none"; });
    actionStatus.textContent = "Фільтрація: показано сорти з діастазою ≥ 15.";
  }
  function handleSortByPriceAsc() {
    [...initialRows].sort((a, b) => Number(a.dataset.price) - Number(b.dataset.price)).forEach((r) => { r.style.display = ""; tableBody.appendChild(r); });
    actionStatus.textContent = "Сортування: за зростанням ціни.";
  }
  function handleResetTable() {
    initialRows.forEach((r) => { r.style.display = ""; tableBody.appendChild(r); });
    actionStatus.textContent = "Відновлено початковий порядок таблиці.";
  }

  const handlersMap = { filter: handleFilterHighDiastase, sort: handleSortByPriceAsc, reset: handleResetTable };
  let currentHandler = handlersMap[modeSelect.value];
  actionBtn.addEventListener("click", currentHandler);
  modeSelect.addEventListener("change", () => {
    actionBtn.removeEventListener("click", currentHandler);
    currentHandler = handlersMap[modeSelect.value];
    actionBtn.addEventListener("click", currentHandler);
  });
}
