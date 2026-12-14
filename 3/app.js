//       3.5. Установка пользователя

library.currentUser = users[0];

// 3.4. Состояние
const state = { query: "", genre: "", sortKey: "", sortDir: 1 };

// Вспомогательные Функции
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

//  3.4. Функция refresh
function refresh() {
  renderCatalog(library.find(state));
}

//  3.5. Отрисовка "Моих книг"
function renderMyBooks() {
  const list = document.getElementById("my-list");
  list.replaceChildren();
  if (!library.currentUser) return;

  const activeLoans = library.getActiveLoans(library.currentUser.id);
  activeLoans.forEach(loan => {
    const book = library.books.find(b => b.id === loan.bookId);
    if (book) {
      const li = document.createElement("li");
      li.textContent = `${book.title} — взята ${loan.takenAt}`;
      list.append(li);
    }
  });
}







//     3.1. Перемещение и шаблоны
function doTask31() {
  const tbody = document.querySelector("#books tbody");
  
  // 1. Переместить последнюю строку в начало
  if (tbody.lastElementChild) {
    tbody.prepend(tbody.lastElementChild);
  }

  // 2. Сортировка строк (перестановка)
  const rows = Array.from(tbody.querySelectorAll("tr"));
  rows.sort((a, b) => a.querySelector(".title").textContent.localeCompare(b.querySelector(".title").textContent, "ru"));
  rows.forEach(row => tbody.append(row));

  // 3. Создать <template> и добавить 2 пункта
  const myList = document.getElementById("my-list");
  const tmpl = document.createElement("template");
  tmpl.innerHTML = '<li>Книга из шаблона (3.1)</li>';
  myList.append(tmpl.content.cloneNode(true));
  myList.append(tmpl.content.cloneNode(true));
}


//    3.2. Подписки на события 
function doTask32() {
  const loginBtn = document.getElementById("login-btn");
  const loginSection = document.getElementById("login");

  // 1. Кнопка Войти/Закрыть
  loginBtn.addEventListener("click", () => {
    loginSection.classList.toggle("hidden");
    loginBtn.textContent = loginSection.classList.contains("hidden") ? "Войти" : "Закрыть";
  });

  // 2. Закрытие по Esc
  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape") {
      loginSection.classList.add("hidden");
      loginBtn.textContent = "Войти";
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


//     3.4. Поиск и сортировка 
document.querySelector('#search-form input[name="q"]').addEventListener("input", (e) => {
  state.query = e.target.value;
  refresh();
});

document.querySelector('#search-form select[name="genre"]').addEventListener("change", (e) => {
  state.genre = e.target.value;
  refresh();
});

document.querySelectorAll("th[data-sort]").forEach(th => {
  th.addEventListener("click", () => {
    const key = th.dataset.sort;
    if (state.sortKey === key) {
      state.sortDir *= -1;
    } else {
      state.sortKey = key;
      state.sortDir = 1;
    }
    refresh();
  });
});

document.getElementById("search-form").addEventListener("submit", (e) => {
  e.preventDefault();
  state.query = e.target.q.value;
  state.genre = e.target.genre.value;
  refresh();
});


//     3.5. Выдача книг 
document.querySelector("#books tbody").addEventListener("click", (e) => {
  const btn = e.target.closest("button.take");
  if (!btn) return;
  
  const bookId = Number(btn.closest("tr").dataset.id);
  try {
    library.takeBook(bookId);
    refresh(); 
    renderMyBooks(); 
  } catch (error) {
    alert(error.message);
  }
});


//   Запусть при загрузки
// 1. Рисуем каталог и мои книги
refresh();
renderMyBooks();

// 2. Выполняем 3.1 (сортировка и шаблоны)
doTask31();

// 3. Включаем 3.2 (события)
doTask32();