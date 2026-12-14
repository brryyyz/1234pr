//        3.3. Класс Library: метод find

class Library {
  constructor({ books, users, loans }) {
    this.books = books;
    this.users = users;
    this.loans = loans;
    this.currentUser = null;
  }

  // 3.3. Метод find
  find({ query = "", genre = "", sortKey = "", sortDir = 1 } = {}) {
    const q = query.toLowerCase();
    
    let result = this.books.filter(book => {
      const matchQuery = !q || book.title.toLowerCase().includes(q) || book.author.toLowerCase().includes(q);
      const matchGenre = !genre || book.genre === genre;
      return matchQuery && matchGenre;
    });

    if (sortKey) {
      result = [...result].sort((a, b) => {
        const va = a[sortKey];
        const vb = b[sortKey];
        if (typeof va === "string" && typeof vb === "string") {
          return va.localeCompare(vb, "ru") * sortDir;
        }
        return (va - vb) * sortDir;
      });
    }
    return result;
  }

  //          3.5. Выдача книги (takeBook)
  takeBook(bookId) {
    if (!this.currentUser) throw new Error("Войдите, чтобы взять книгу");
    const book = this.books.find(b => b.id === bookId);
    if (!book) throw new Error("Книга не найдена");
    if (!book.available) throw new Error("Книга уже выдана");

    const maxId = Math.max(0, ...this.loans.map(l => l.id));
    const today = new Date().toISOString().slice(0, 10);
    
    this.loans.push({
      id: maxId + 1,
      userId: this.currentUser.id,
      bookId: book.id,
      takenAt: today,
      returnedAt: null,
      rating: null
    });
    
    book.available = false;
  }
  //        3.5. Активные выдачи (getActiveLoans)
  getActiveLoans(userId) {
    return this.loans.filter(l => l.userId === userId && l.returnedAt === null);
  }
}

// 3.3. Создание экземпляра
const library = new Library({ books, users, loans });