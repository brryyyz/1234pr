//                2.1. Текст и разметка

// Замените текст заголовка h1 на «Библиотека колледжа» через textContent.
document.querySelector("h1").textContent = "Библиотека колледжа";

// Запишите в подвал текущий год.
document.getElementById("year").textContent = new Date().getFullYear();

// В блок #auth выведите приветствие «Здравствуйте, Анна!» через textContent, а потом
// добавьте после него ссылку «Выйти» через insertAdjacentHTML
const authBlock = document.getElementById("auth");
authBlock.textContent = "Здравствуйте, Анна!";
authBlock.insertAdjacentHTML("beforeend", ' <a href="#">Выйти</a>');

// Повторите п. 3, подставив в приветствие имя <b>Анна</b>. Сделайте два варианта (через
// textContent и через innerHTML) и объясните комментарием, что произошло
authBlock.textContent = "Здравствуйте, <b>Анна</b>!";
authBlock.insertAdjacentHTML("beforeend", ' <a href="#">Выйти</a>');



//                2.2. Атрибуты и data-*

// Выведите значения data-sort всех заголовков, у которых этот атрибут есть.
const sortAttrs = Array.from(document.querySelectorAll("th[data-sort]")).map(th => th.dataset.sort);
console.log("data-sort:", sortAttrs);

// Всем кнопкам .take добавьте атрибут title: у доступных «Взять книгу», у отключённых
// «Книга выдана»
document.querySelectorAll(".take").forEach(btn => {
  if (btn.disabled) {
    btn.title = "Книга выдана";
  } else {
    btn.title = "Взять книгу";
  }
});

// «Вернуть» книгу с id=6
const row6 = document.querySelector('tr[data-id="6"]');
row6.dataset.available = "true";
const btn6 = row6.querySelector(".take");
btn6.disabled = false;
btn6.textContent = "Взять";




//              2.3. Классы и стили

// Подсветите классом highlight строки с рейтингом 4.5 и выше. Рейтинг читайте из ячейки и
// приводите к числу.
document.querySelectorAll("#books tbody tr").forEach(row => {
  const ratingCell = row.querySelector(".rating");
  if (ratingCell) {
    const rating = Number(ratingCell.textContent);
    if (rating >= 4.5) {
      row.classList.add("highlight");
    }
  }
});

// Покажите форму входа (#login), потом скройте её, используя только classList
const loginForm = document.getElementById("login");
loginForm.classList.remove("hidden"); // Показать
loginForm.classList.add("hidden");    // Скрыть

// Выведите, есть ли у первой строки класс highlight, и весь её className.
const firstRow = document.querySelector("#books tbody tr");
console.log("Есть класс highlight:", firstRow.classList.contains("highlight"));
console.log("className первой строки:", firstRow.className);

// Прозрачность для недоступных книг
document.querySelectorAll('tr[data-available="false"]').forEach(row => {
  row.style.opacity = "0.5";
});
// Убираем прозрачность обратно (по заданию)
document.querySelectorAll('tr[data-available="false"]').forEach(row => {
  row.style.removeProperty("opacity");
});






//              2.4. Создаём и перемещаем элементы

const myList = document.getElementById("my-list");

// 1 В конец (append)
const li1 = document.createElement("li");
li1.textContent = "Гиперион";
myList.append(li1);

// 2 В начало (prepend)
const li2 = document.createElement("li");
li2.textContent = "Война и мир";
myList.prepend(li2);

// 3 После первого (after)
const li3 = document.createElement("li");
li3.textContent = "Собачье сердце";
myList.children[0].after(li3);

// 4 Удалить последний (remove)
myList.lastElementChild.remove();

// 5 Заменить второй (replaceWith)
const li4 = document.createElement("li");
li4.textContent = "Солярис";
myList.children[1].replaceWith(li4);

// 6 Клонирование строки каталога
const tbody = document.querySelector("#books tbody");
const firstBookRow = tbody.querySelector("tr.book");
const clone = firstBookRow.cloneNode(true);
clone.dataset.id = "7";
clone.querySelector(".title").textContent = "Копия";
tbody.append(clone);






//              2.5. Каталог из массива

function createRow(book) {
  const tr = document.createElement("tr");
  tr.className = "book";
  tr.dataset.id = book.id;
  tr.dataset.genre = book.genre;
  tr.dataset.available = book.available;

  tr.innerHTML = `
    <td class="title">${book.title}</td>
    <td class="author">${book.author}</td>
    <td class="year">${book.year}</td>
    <td class="genre">${book.genre}</td>
    <td class="rating">${book.rating}</td>
    <td><button class="take" type="button">Взять</button></td>
  `;
  return tr;
}

function renderCatalog(list) {
  const tbody = document.querySelector("#books tbody");
  tbody.replaceChildren(); // Очищаем таблицу
  list.forEach(book => {
    tbody.append(createRow(book));
  });
}






//                    2.6. «Мои книги» из loans

function renderMyBooks(userId) {
  const myList = document.getElementById("my-list");
  myList.replaceChildren(); // Очищаем список

  // Находим книги которые не вернул пользователь
  const activeLoans = loans.filter(loan => loan.userId === userId && loan.returnedAt === null);

  activeLoans.forEach(loan => {
    const book = books.find(b => b.id === loan.bookId);
    if (book) {
      const li = document.createElement("li");
      li.dataset.bookId = book.id;
      li.textContent = `${book.title} — взята ${loan.takenAt}`;
      myList.append(li);
    }
  });
}
