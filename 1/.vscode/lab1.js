//         1.1. Паспорт страницы (BOM)

//  Выведите в консоль: адрес страницы, имя файла из pathname, язык браузера, ширину и
//высоту окна, значение navigator.onLine.
console.log("href:", location.href);
console.log("pathname:", location.pathname);
console.log("file:", location.pathname.split("/").pop());
console.log("language:", navigator.language);
console.log("innerWidth x innerHeight:", window.innerWidth, "x", window.innerHeight);
console.log("onLine:", navigator.onLine);

// Спросите имя через prompt. Если пользователь нажал «Отмена» (пришло null), выведите «Аноним».
const userName = prompt("Как вас зовут?");
console.log("Имя:", userName === null ? "Аноним" : userName);

// Через 3 секунды после запуска переведите страницу к разделу #my (меняем location.hash), а
//ещё через 3 секунды верните к #catalog.
setTimeout(() => { location.hash = "#my"; }, 3000);
setTimeout(() => { location.hash = "#catalog"; }, 6000);




//               1.2. Карта страницы (дерево)

// Для <nav> выведите в консоль количество элементов в nav.childNodes и в nav.children.
const nav = document.querySelector("nav");
console.log("nav.childNodes:", nav.childNodes.length); // с текстовыми узлами (пробелы/переносы)
console.log("nav.children:", nav.children.length);     // только элементы <a>

// Для #my-list, #my и main выведите оба числа и объясните разницу комментарием в коде.
const myList = document.getElementById("my-list");
const mySection = document.getElementById("my");
const main = document.querySelector("main");
// Разница: childNodes считает ВСЕ узлы (элементы + текст/переносы, nodeType 3),
// а children - только дочерние ЭЛЕМЕНТЫ (nodeType 1). Поэтому children всегда <= childNodes.
console.log("#my-list childNodes/children:", myList.childNodes.length, myList.children.length);
console.log("#my childNodes/children:", mySection.childNodes.length, mySection.children.length);
console.log("main childNodes/children:", main.childNodes.length, main.children.length);

// Выведите nodeType первого и последнего дочернего узла у #my-list.
console.log("firstChild.nodeType:", myList.firstChild.nodeType);
console.log("lastChild.nodeType:", myList.lastChild.nodeType);
// Если между <li> есть переносы строк — крайние узлы будут 3 (текст).
// Чтобы гарантированно получить элементы, используйте firstElementChild/lastElementChild (nodeType 1).
console.log("firstElementChild.nodeType:", myList.firstElementChild.nodeType);







//            1.3. Навигация по таблице

const table = document.getElementById("books");

// 1 названия колонок
const headers = Array.from(table.tHead.rows[0].cells).map(c => c.textContent.trim());
console.log("Колонки:", headers);

// 2 автор третьей книги
const tbody = table.tBodies[0];
console.log("Автор 3-й книги:", tbody.rows[2].cells[1].textContent);

// 3 циклом по всем строкам tbody и выведите «название — год».
for (const row of tbody.rows) {
  console.log(`${row.cells[0].textContent} — ${row.cells[2].textContent}`);
}

// 4 название последней книги через lastElementChild
const lastRow = tbody.lastElementChild;
console.log("Последняя книга:", lastRow.cells[0].textContent);

// 5 обход строк через nextElementSibling + while
let current = tbody.firstElementChild;
while (current) {
  console.log("data-id:", current.dataset.id);
  current = current.nextElementSibling;
}









//                           Поиск селекторами: десять запросов

// 1 все названия книг
const titles = Array.from(document.querySelectorAll("#books tbody .title")).map(td => td.textContent);
console.log("1) Названия:", titles);

// 2 количество доступных книг
const availableCount = document.querySelectorAll('#books tbody tr[data-available="true"]').length;
console.log("2) Доступных книг:", availableCount);

// 3 названия выданных книг
const takenTitles = Array.from(document.querySelectorAll('#books tbody tr[data-available="false"] .title'))
  .map(td => td.textContent);
console.log("3) Выданные:", takenTitles);

// 4 все книги жанра «Фантастика» (по data-genre)
const sciFiRows = document.querySelectorAll('#books tbody tr[data-genre="Фантастика"]');
console.log("4) Фантастика (строк):", sciFiRows.length);

// 5 книги Булгакова (фильтр массива)
const bulgakov = Array.from(document.querySelectorAll("#books tbody .author"))
  .filter(td => td.textContent.includes("Булгаков"))
  .map(td => td.closest("tr").querySelector(".title").textContent);
console.log("5) Булгаков:", bulgakov);

// 6 последняя строка таблицы одним селектором
const lastRowSel = document.querySelector("#books tbody tr:last-child");
console.log("6) Последняя строка:", lastRowSel.querySelector(".title").textContent);

// 7 чётные строки tbody
const evenRows = document.querySelectorAll("#books tbody tr:nth-child(even)");
console.log("7) Чётные строки:", Array.from(evenRows).map(r => r.querySelector(".title").textContent));

// 8 заголовки th с data-sort
const sortableHeaders = Array.from(document.querySelectorAll("#books th[data-sort]"))
  .map(th => th.dataset.sort);
console.log("8) Сортируемые колонки:", sortableHeaders);

// 9 ссылки на якорь
const anchorLinks = Array.from(document.querySelectorAll('a[href^="#"]')).map(a => a.getAttribute("href"));
console.log("9) Якорные ссылки:", anchorLinks);

// 10 обязательные поля формы добавления
const requiredFields = document.querySelectorAll("#add-form [required]");
console.log("10) Обязательные поля:", Array.from(requiredFields).map(el => el.name));






//                         1.5. Очистка таблицы

// После F5 стенд восстановит строки. Выполнять по одному способу за прогон.

// Способ 1: replaceChildren()
// document.querySelector("#books tbody").replaceChildren();

// Способ 2: удаление строк циклом
// const rows = document.querySelectorAll("#books tbody tr");
// rows.forEach(row => row.remove());

// Проверка (в исходной разметке у строк нет name="book", поэтому длина будет 0 и без очистки —
// лучше проверить по классу .book):
console.log("book rows left:", document.getElementsByClassName("book").length);
console.log("getElementsByName('book'):", document.getElementsByName("book").length);