// 3.4. Состояние
const state = { query: "", genre: "", sortKey: "", sortDir: 1 };

//   Вспомогательные Функции ====================
function createRow(book) {
  const tr = document.createElement("tr");
  tr.className = "book";
  tr.dataset.id = book.id;
  tr.dataset.genre = book.genre;
  tr.dataset.available = book.available;
  
  // Добавляем проверку
  const btnText = book.available ? "Взять" : "Выдана";
  const btnDisabled = book.available ? "" : "disabled";

  tr.innerHTML = `
    <td class="title">${book.title}</td>
    <td class="author">${book.author}</td>
    <td class="year">${book.year}</td>
    <td class="genre">${book.genre}</td>
    <td class="rating">${book.rating}</td>
    <td><button class="take" type="button" ${btnDisabled}>${btnText}</button></td>
  `;
  return tr;
}

function renderCatalog(list) {
  const tbody = document.querySelector("#books tbody");
  tbody.replaceChildren(); 
  list.forEach(book => tbody.append(createRow(book)));
}

// 3.4. Функция refresh
function refresh() {
  renderCatalog(library.find(state));
}

//         4.3. ВХОД И ВЫХОД 
function renderAuth() {
  const authBlock = document.getElementById("auth");
  if (library.currentUser) {
    authBlock.innerHTML = `Здравствуйте, ${library.currentUser.name}! <button id="logout-btn" type="button">Выйти</button>`;
    
    // Обработчик для кнопки "Выйти"
    document.getElementById("logout-btn").addEventListener("click", () => {
      library.logout();
      renderAuth();
      renderMyBooks();
      renderHistory();
      refresh();
    });
  } else {
    authBlock.innerHTML = `Гость. <button id="login-btn" type="button">Войти</button>`;
  }
}

// Функция для показа сообщений (системных)
function showMessage(text, isError = false) {
  const msgBlock = document.getElementById("message");
  msgBlock.textContent = text;
  msgBlock.style.background = isError ? "#ffcdd2" : "#c8e6c9";
  msgBlock.style.borderColor = isError ? "#c62828" : "#388e3c";
  msgBlock.classList.remove("hidden");
  setTimeout(() => msgBlock.classList.add("hidden"), 3000);
}

//       3.5 / 4.5. Мои Книги И История
function renderMyBooks() {
  const list = document.getElementById("my-list");
  list.replaceChildren();
  if (!library.currentUser) {
    list.innerHTML = "<li>Войдите, чтобы увидеть свои книги</li>";
    return;
  }

  const activeLoans = library.getActiveLoans(library.currentUser.id);
  if (activeLoans.length === 0) {
    list.innerHTML = "<li>У вас нет активных выдач</li>";
    return;
  }

  activeLoans.forEach(loan => {
    const book = library.books.find(b => b.id === loan.bookId);
    if (book) {
      const li = document.createElement("li");
      li.style.marginBottom = "10px";
      // Кнопка "Вернуть" (4.5)
      li.innerHTML = `
        ${book.title} — взята ${loan.takenAt}
        <button class="return-btn" data-loan-id="${loan.id}" type="button" style="margin-left: 10px;">Вернуть</button>
      `;
      list.append(li);
    }
  });
}

function renderHistory() {
  const historyList = document.getElementById("history");
  historyList.replaceChildren();
  if (!library.currentUser) return;

  const history = library.getHistory(library.currentUser.id);
  if (history.length === 0) {
    historyList.innerHTML = "<li>История пуста</li>";
    return;
  }

  history.forEach(loan => {
    const book = library.books.find(b => b.id === loan.bookId);
    if (book) {
      const li = document.createElement("li");
      // Оценка (4.5)
      const ratingHtml = loan.rating 
        ? "★".repeat(loan.rating) 
        : `<select class="rate-select" data-loan-id="${loan.id}">
             <option value="">Оценить</option>
             <option value="1">1</option><option value="2">2</option>
             <option value="3">3</option><option value="4">4</option><option value="5">5</option>
           </select>`;
           
      li.innerHTML = `${book.title} — оценка: ${ratingHtml}`;
      historyList.append(li);
    }
  });
}

//         3.1. ПЕРЕМЕЩЕНИЕ И ШАБЛОНЫ
function doTask31() {
  const tbody = document.querySelector("#books tbody");
  if (tbody.lastElementChild) tbody.prepend(tbody.lastElementChild);

  const rows = Array.from(tbody.querySelectorAll("tr"));
  rows.sort((a, b) => a.querySelector(".title").textContent.localeCompare(b.querySelector(".title").textContent, "ru"));
  rows.forEach(row => tbody.append(row));

  const myList = document.getElementById("my-list");
  const tmpl = document.createElement("template");
  tmpl.innerHTML = '<li>Книга из шаблона (3.1)</li>';
  myList.append(tmpl.content.cloneNode(true));
  myList.append(tmpl.content.cloneNode(true));
}

//        3.2. ПОДПИСКИ НА СОБЫТИЯ 
function doTask32() {
  // 1. Кнопка Войти/Закрыть (адаптировано под renderAuth)
  document.body.addEventListener("click", (e) => {
    if (e.target.id === "login-btn") {
      const loginSection = document.getElementById("login");
      loginSection.classList.toggle("hidden");
      e.target.textContent = loginSection.classList.contains("hidden") ? "Войти" : "Закрыть";
    }
  });

  // 2. Закрытие по Esc
  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape") {
      const loginSection = document.getElementById("login");
      const loginBtn = document.getElementById("login-btn");
      if (loginSection) loginSection.classList.add("hidden");
      if (loginBtn) loginBtn.textContent = "Войти";
    }
  });

  // 3. Два обработчика на h1
  const h1 = document.querySelector("h1");
  const handler1 = () => console.log("Первый обработчик (будет удален)");
  const handler2 = () => console.log("Второй обработчик (работает)");
  h1.addEventListener("click", handler1);
  h1.addEventListener("click", handler2);
  h1.removeEventListener("click", handler1); 

  // 4. Координаты клика
  document.addEventListener("click", (e) => {
    console.log(`Тип: ${e.type}, Тег: ${e.target.tagName}, X: ${e.clientX}, Y: ${e.clientY}`);
  });
}

//         3.4. ПОИСК И СОРТИРОВКА (4.2 Делегирование)
document.querySelector('#search-form input[name="q"]').addEventListener("input", (e) => {
  state.query = e.target.value;
  refresh();
});

document.querySelector('#search-form select[name="genre"]').addEventListener("change", (e) => {
  state.genre = e.target.value;
  refresh();
});

// 4.2. Делегирование на thead
document.querySelector("thead").addEventListener("click", (e) => {
  const th = e.target.closest("th[data-sort]");
  if (!th) return;

  const key = th.dataset.sort;
  if (state.sortKey === key) {
    state.sortDir *= -1;
  } else {
    state.sortKey = key;
    state.sortDir = 1;
  }
  refresh();
});

document.getElementById("search-form").addEventListener("submit", (e) => {
  e.preventDefault();
  state.query = e.target.q.value;
  state.genre = e.target.genre.value;
  refresh();
});

//            3.5. ВЫДАЧА КНИГ 
document.querySelector("#books tbody").addEventListener("click", (e) => {
  const btn = e.target.closest("button.take");
  if (!btn) return;
  
  const bookId = Number(btn.closest("tr").dataset.id);
  try {
    library.takeBook(bookId);
    refresh(); 
    renderMyBooks(); 
    showMessage("Книга взята!");
  } catch (error) {
    showMessage(error.message, true);
  }
});

//        4.5. ВОЗВРАТ И ОЦЕНКА
document.getElementById("my-list").addEventListener("click", (e) => {
  const btn = e.target.closest(".return-btn");
  if (!btn) return;

  const loanId = Number(btn.dataset.loanId);
  try {
    library.returnBook(loanId);
    renderMyBooks();
    renderHistory(); 
    refresh();       
    showMessage("Книга возвращена!");
  } catch (error) {
    showMessage(error.message, true);
  }
});

document.getElementById("history").addEventListener("change", (e) => {
  const select = e.target.closest(".rate-select");
  if (!select) return;

  const loanId = Number(select.dataset.loanId);
  const rating = select.value;
  if (!rating) return;

  library.rateLoan(loanId, rating);
  renderHistory();
  showMessage("Оценка сохранена!");
});

//          4.3. ФОРМА ВХОДА
document.getElementById("login-form").addEventListener("submit", (e) => {
  e.preventDefault();
  const form = e.target;
  const formData = new FormData(form);
  const data = Object.fromEntries(formData);

  try {
    library.login(data.login, data.password);
    renderAuth();
    renderMyBooks();
    renderHistory();
    refresh();
    form.reset();
    document.getElementById("login-error").textContent = "";
    document.getElementById("login").classList.add("hidden");
    showMessage(`Добро пожаловать, ${library.currentUser.name}!`);
  } catch (error) {
    document.getElementById("login-error").textContent = error.message;
  }
});

//             4.4. ФОРМА ДОБАВЛЕНИЯ КНИГИ
document.getElementById("add-form").addEventListener("submit", (e) => {
  e.preventDefault();
  const form = e.target;
  const formData = new FormData(form);
  const data = Object.fromEntries(formData);
  
  data.available = formData.get("available") === "on";

  const errorP = document.getElementById("add-error");

  try {
    library.addBook(data);
    errorP.textContent = "";
    form.reset();
    refresh();
    showMessage("Книга успешно добавлена!");
  } catch (error) {
    errorP.textContent = error.message;
  }
});

// 1. Рисуем каталог, мои книги и историю
renderAuth();
renderMyBooks();
renderHistory();
refresh();

// 2. Выполняем 3.1 (сортировка и шаблоны)
doTask31();

// 3. Включаем 3.2 (события)
doTask32();












//      ПРОВЕРКА ПО 3 ПРАКТИКИ 4.1

// document.body.addEventListener("click", () => console.log("BODY"));
// document.querySelector("#books").addEventListener("click", () => console.log("books"));
// document.querySelector("tbody").addEventListener("click", () => console.log("TBODY"));
// document.querySelector("#catalog").addEventListener("click", () => console.log("catalog"));
// document.querySelector("#catalog").addEventListener("click", () => console.log("catalog capture"), true);
// undefined
// ------
// VM19:5 catalog capture
// VM19:3 TBODY
// VM19:2 books
// VM19:4 catalog
// VM19:1 BODY
// app.js:117 Тип: click, Тег: BUTTON, X: 553, Y: 380


// document.body.addEventListener("click", () => console.log("BODY"));
// document.querySelector("tbody").addEventListener("click", (e) => {
//   e.stopPropagation();
//   console.log("TBODY (всплытие остановлено)");
// });
// undefined
// ------
// VM32:4 TBODY (всплытие остановлено)