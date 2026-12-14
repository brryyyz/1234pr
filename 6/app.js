window.addEventListener("resize", () => {
  console.log("Ширина окна:", window.innerWidth);
});

let originalTitle = document.title;
document.addEventListener("visibilitychange", () => {
  if (document.hidden) {
    document.title = "Вернись";
  } else {
    document.title = originalTitle;
  }
});

const state = { query: "", genre: "", sortKey: "", sortDir: 1 };

// 6.2. createRow
function createRow(book) {
  const $tr = $("<tr>", {
    class: "book",
    "data-id": book.id,
    "data-genre": book.genre,
    "data-available": book.available
  });

  const $btn = $("<button>", {
    class: "take",
    type: "button",
    text: book.available ? "Взять" : "Выдана"
  }).prop("disabled", !book.available);

  $tr.append(
    $("<td>", { class: "title", text: book.title }),
    $("<td>", { class: "author", text: book.author }),
    $("<td>", { class: "year", text: book.year }),
    $("<td>", { class: "genre", text: book.genre }),
    $("<td>", { class: "rating", text: book.rating }),
    $("<td>").append($btn)
  );
  return $tr;
}

// 6.2. renderCatalog
function renderCatalog(list) {
  const $tbody = $("#books tbody").empty();
  list.forEach(book => $tbody.append(createRow(book)));
}

function refresh() {
  renderCatalog(library.find(state));
}

// 6.2. renderAuth
function renderAuth() {
  const $auth = $("#auth");
  if (library.currentUser) {
    $auth.html(`Здравствуйте, ${library.currentUser.name}! <button id="logout-btn" type="button">Выйти</button>`);
  } else {
    $auth.html(`Гость. <button id="login-btn" type="button">Войти</button>`);
  }
}

// 6.2. showMessage
function showMessage(text, isError = false) {
  $("#message")
    .text(text)
    .css({
      background: isError ? "#ffcdd2" : "#c8e6c9",
      borderColor: isError ? "#c62828" : "#388e3c"
    })
    .removeClass("hidden");
  setTimeout(() => $("#message").addClass("hidden"), 3000);
}

// 6.2. renderMyBooks
function renderMyBooks() {
  const $list = $("#my-list").empty();
  if (!library.currentUser) {
    $list.html("<li>Войдите, чтобы увидеть свои книги</li>");
    return;
  }
  const activeLoans = library.getActiveLoans(library.currentUser.id);
  if (activeLoans.length === 0) {
    $list.html("<li>У вас нет активных выдач</li>");
    return;
  }
  activeLoans.forEach(loan => {
    const book = library.books.find(b => b.id === loan.bookId);
    if (!book) return;
    $list.append(
      $("<li>", { css: { marginBottom: "10px" } }).html(
        `${book.title} — взята ${loan.takenAt} ` +
        `<button class="return-btn" data-loan-id="${loan.id}" type="button" style="margin-left:10px;">Вернуть</button>`
      )
    );
  });
}

// 6.2. renderHistory
function renderHistory() {
  const $history = $("#history").empty();
  if (!library.currentUser) return;
  const history = library.getHistory(library.currentUser.id);
  if (history.length === 0) {
    $history.html("<li>История пуста</li>");
    return;
  }
  history.forEach(loan => {
    const book = library.books.find(b => b.id === loan.bookId);
    if (!book) return;
    const ratingHtml = loan.rating
      ? "★".repeat(loan.rating)
      : `<select class="rate-select" data-loan-id="${loan.id}">
           <option value="">Оценить</option>
           <option value="1">1</option><option value="2">2</option>
           <option value="3">3</option><option value="4">4</option><option value="5">5</option>
         </select>`;
    $history.append($("<li>").html(`${book.title} — оценка: ${ratingHtml}`));
  });
}

// 6.2. doTask31
function doTask31() {
  const $tbody = $("#books tbody");
  if ($tbody.children().length) {
    $tbody.prepend($tbody.children().last());
  }
  const $rows = $tbody.children().get();
  $rows.sort((a, b) => $(a).find(".title").text().localeCompare($(b).find(".title").text(), "ru"));
  $(rows).appendTo($tbody);

  const $myList = $("#my-list");
  const tmpl = document.createElement("template");
  tmpl.innerHTML = '<li>Книга из шаблона (3.1)</li>';
  $myList.append(tmpl.content.cloneNode(true));
  $myList.append(tmpl.content.cloneNode(true));
}

// 6.1. События
$(document).on("click", "#login-btn", function () {
  const $section = $("#login");
  $section.toggleClass("hidden");
  $(this).text($section.hasClass("hidden") ? "Войти" : "Закрыть");
});

$(document).on("keydown", function (e) {
  if (e.key === "Escape") {
    $("#login").addClass("hidden");
    $("#login-btn").text("Войти");
  }
});

const h1Handler1 = () => console.log("Первый обработчик (будет удален)");
const h1Handler2 = () => console.log("Второй обработчик (работает)");
$("h1").on("click", h1Handler1).on("click", h1Handler2).off("click", h1Handler1);

// 4. Координаты клика
$(document).on("click", function (e) {
  console.log(`Тип: ${e.type}, Тег: ${e.target.tagName}, X: ${e.clientX}, Y: ${e.clientY}`);
});

$('#search-form input[name="q"]').on("input", function () {
  state.query = this.value;
  refresh();
});
$('#search-form select[name="genre"]').on("change", function () {
  state.genre = this.value;
  refresh();
});
$("#search-form").on("submit", function (e) {
  e.preventDefault();
  state.query = $('input[name="q"]', this).val();
  state.genre = $('select[name="genre"]', this).val();
  refresh();
});

$("thead").on("click", "th[data-sort]", function () {
  const key = $(this).data("sort");
  if (state.sortKey === key) state.sortDir *= -1;
  else { state.sortKey = key; state.sortDir = 1; }
  refresh();
});

$("#books tbody").on("click", "button.take", function () {
  const bookId = Number($(this).closest("tr").data("id"));
  try {
    library.takeBook(bookId);
    refresh();
    renderMyBooks();
    showMessage("Книга взята!");
  } catch (err) {
    showMessage(err.message, true);
  }
});

$("#my-list").on("click", ".return-btn", function () {
  const loanId = Number($(this).data("loan-id"));
  try {
    library.returnBook(loanId);
    renderMyBooks();
    renderHistory();
    refresh();
    showMessage("Книга возвращена!");
  } catch (err) {
    showMessage(err.message, true);
  }
});

$("#history").on("change", ".rate-select", function () {
  const loanId = Number($(this).data("loan-id"));
  const rating = this.value;
  if (!rating) return;
  library.rateLoan(loanId, rating);
  renderHistory();
  showMessage("Оценка сохранена!");
});

$(document).on("click", "#logout-btn", function () {
  library.logout();
  renderAuth();
  renderMyBooks();
  renderHistory();
  refresh();
});

$("#login-form").on("submit", function (e) {
  e.preventDefault();
  const login = $('input[name="login"]', this).val();
  const password = $('input[name="password"]', this).val();
  try {
    library.login(login, password);
    renderAuth();
    renderMyBooks();
    renderHistory();
    refresh();
    this.reset();
    $("#login-error").text("");
    $("#login").addClass("hidden");
    showMessage(`Добро пожаловать, ${library.currentUser.name}!`);
  } catch (err) {
    $("#login-error").text(err.message);
  }
});

$("#add-form").on("submit", function (e) {
  e.preventDefault();
  const data = {
    title: $('input[name="title"]', this).val(),
    author: $('input[name="author"]', this).val(),
    year: $('input[name="year"]', this).val(),
    genre: $('select[name="genre"]', this).val(),
    available: $('input[name="available"]', this).prop("checked")
  };
  const $err = $("#add-error");
  try {
    library.addBook(data);
    $err.text("");
    this.reset();
    refresh();
    showMessage("Книга успешно добавлена!");
  } catch (err) {
    $err.text(err.message);
  }
});

async function init() {
  try {
    await library.load();
  } catch (err) {
    document.body.insertAdjacentHTML(
      "afterbegin",
      `<p class="error">Не удалось загрузить данные: ${err.message}</p>`
    );
    return;
  }
  renderAuth();
  renderMyBooks();
  renderHistory();
  refresh();
  doTask31();
}

init();