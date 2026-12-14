//            1.6. «Разведчик» (scout.js)

function getBookRows() {
  return Array.from(document.querySelectorAll("tr.book"));
}

function getRowByBookId(id) {
  return document.querySelector(`tr.book[data-id="${id}"]`);
}

function getAvailableTitles() {
  return getBookRows()
    .filter(row => row.dataset.available === "true")
    .map(row => row.querySelector(".title").textContent);
}

function findByAuthor(text) {
  const q = text.toLowerCase();
  return getBookRows()
    .filter(row => row.querySelector(".author").textContent.toLowerCase().includes(q))
    .map(row => row.querySelector(".title").textContent);
}

function getRowFromButton(btn) {
  return btn.closest("tr.book");
}

function readBooks() {
  return getBookRows().map(row => ({
    id: Number(row.dataset.id),
    title: row.querySelector(".title").textContent,
    author: row.querySelector(".author").textContent,
    year: Number(row.querySelector(".year").textContent),
    genre: row.querySelector(".genre").textContent,
    rating: Number(row.querySelector(".rating").textContent),
    available: row.dataset.available === "true"
  }));
}


// Быстрая проверка в консоли:
// console.log(getBookRows().length);
// console.log(getRowByBookId(3));
// console.log(getAvailableTitles());
// console.log(findByAuthor("булг"));
// console.log(getRowFromButton(document.querySelector(".take")));
// console.log(readBooks());