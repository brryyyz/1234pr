class Library {
  constructor({ books = [], users = [], loans = [] } = {}) {
    this.books = books;
    this.users = users;
    this.loans = loans;
    this.currentUser = null;
  }

  // 5.3 / 5.4. load
  async load() {
    const stored = localStorage.getItem("library");
    if (stored) {
      const data = JSON.parse(stored);
      this.books = data.books || [];
      this.users = data.users || [];
      this.loans = data.loans || [];
      this.currentUser = data.currentUser
        ? this.users.find(u => u.id === data.currentUser) || null
        : null;
      return;
    }

    try {
      const res = await fetch("seed.json");
      if (!res.ok) throw new Error("HTTP " + res.status);
      const data = await res.json();
      this.books = data.books || [];
      this.users = data.users || [];
      this.loans = data.loans || [];
    } catch (e) {
      this.books = typeof books !== "undefined" ? books : [];
      this.users = typeof users !== "undefined" ? users : [];
      this.loans = typeof loans !== "undefined" ? loans : [];
    }
  }

  // 5.4. save
  save() {
    localStorage.setItem("library", JSON.stringify({
      books: this.books,
      users: this.users,
      loans: this.loans,
      currentUser: this.currentUser ? this.currentUser.id : null
    }));
  }

  // 3.3. find
  find({ query = "", genre = "", sortKey = "", sortDir = 1 } = {}) {
    const q = query.toLowerCase();
    let result = this.books.filter(book => {
      const matchQuery = !q || book.title.toLowerCase().includes(q) || book.author.toLowerCase().includes(q);
      const matchGenre = !genre || book.genre === genre;
      return matchQuery && matchGenre;
    });

    if (sortKey) {
      result = [...result].sort((a, b) => {
        const va = a[sortKey], vb = b[sortKey];
        if (typeof va === "string" && typeof vb === "string")
          return va.localeCompare(vb, "ru") * sortDir;
        return (va - vb) * sortDir;
      });
    }
    return result;
  }

  // 3.5. takeBook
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
    this.save();
  }

  getActiveLoans(userId) {
    return this.loans.filter(l => l.userId === userId && l.returnedAt === null);
  }

  // 4.3. login
  login(login, password) {
    const user = this.users.find(u => u.login === login && u.password === password);
    if (!user) throw new Error("Неверный логин или пароль");
    this.currentUser = user;
    this.save();
    return user;
  }

  // 4.3. logout
  logout() {
    this.currentUser = null;
    this.save();
  }

  // 4.4. addBook
  addBook(data) {
    if (data.title.trim().length < 2) throw new Error("Название от 2 символов");
    if (!data.author.trim()) throw new Error("Автор не может быть пустым");
    const year = Number(data.year);
    if (!Number.isInteger(year) || year < 1450 || year > 2026)
      throw new Error("Год должен быть целым числом от 1450 до 2026");

    const genres = ["Роман", "Фантастика", "Повесть"];
    if (!genres.includes(data.genre)) throw new Error("Неверный жанр");

    const maxId = Math.max(0, ...this.books.map(b => b.id));
    this.books.push({
      id: maxId + 1,
      title: data.title.trim(),
      author: data.author.trim(),
      year: year,
      genre: data.genre,
      available: data.available,
      rating: 0
    });
    this.save();
  }

  // 4.5. returnBook
  returnBook(loanId) {
    const loan = this.loans.find(l => l.id === loanId);
    if (!loan) throw new Error("Выдача не найдена");
    loan.returnedAt = new Date().toISOString().slice(0, 10);
    const book = this.books.find(b => b.id === loan.bookId);
    if (book) book.available = true;
    this.save();
  }

  // 4.5. rateLoan
  rateLoan(loanId, rating) {
    const loan = this.loans.find(l => l.id === loanId);
    if (!loan) throw new Error("Выдача не найдена");
    loan.rating = Number(rating);
    this.save();
  }

  getHistory(userId) {
    return this.loans.filter(l => l.userId === userId && l.returnedAt !== null);
  }
}

const library = new Library();