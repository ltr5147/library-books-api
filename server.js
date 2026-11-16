const express = require('express');

function createApp() {
  const app = express();
  app.use(express.json());

  const books = [
    { id: 1, title: 'Dune', author: 'Frank Herbert', available: true },
    { id: 2, title: 'The Hobbit', author: 'J. R. R. Tolkien', available: false },
    { id: 3, title: 'Frankenstein', author: 'Mary Shelley', available: true },
  ];
  let nextId = books.length + 1;

  function validateBook(body) {
    if (!body || typeof body !== 'object' || Array.isArray(body)) {
      return 'Send a JSON object containing title and author.';
    }
    if (typeof body.title !== 'string' || !body.title.trim()) {
      return 'Title is required and must be a non-empty string.';
    }
    if (typeof body.author !== 'string' || !body.author.trim()) {
      return 'Author is required and must be a non-empty string.';
    }
    if (body.available !== undefined && typeof body.available !== 'boolean') {
      return 'Available must be true or false.';
    }
    return null;
  }

  function getBookId(value) {
    return /^[1-9]\d*$/.test(value) ? parseInt(value, 10) : null;
  }

  app.get('/api/books', (req, res) => {
    res.json(books);
  });

  app.get('/api/books/:id', (req, res) => {
    const id = getBookId(req.params.id);
    const book = books.find((entry) => entry.id === id);
    if (!book) {
      return res.status(404).json({ error: 'Book not found.' });
    }
    res.json(book);
  });

  app.post('/api/books', (req, res) => {
    const error = validateBook(req.body);
    if (error) {
      return res.status(400).json({ error });
    }

    const book = {
      id: nextId++,
      title: req.body.title.trim(),
      author: req.body.author.trim(),
      available: req.body.available ?? true,
    };
    books.push(book);
    res.status(201).location(`/api/books/${book.id}`).json(book);
  });

  app.put('/api/books/:id', (req, res) => {
    const id = getBookId(req.params.id);
    const book = books.find((entry) => entry.id === id);
    if (!book) {
      return res.status(404).json({ error: 'Book not found.' });
    }

    const error = validateBook(req.body);
    if (error) {
      return res.status(400).json({ error });
    }

    book.title = req.body.title.trim();
    book.author = req.body.author.trim();
    book.available = req.body.available ?? book.available;
    res.json(book);
  });

  app.delete('/api/books/:id', (req, res) => {
    const id = getBookId(req.params.id);
    const index = books.findIndex((entry) => entry.id === id);
    if (index === -1) {
      return res.status(404).json({ error: 'Book not found.' });
    }

    const [book] = books.splice(index, 1);
    res.json({ message: 'Book deleted.', book });
  });

  app.use((req, res) => {
    res.status(404).json({ error: 'Endpoint not found.' });
  });

  app.use((error, req, res, next) => {
    if (error.type === 'entity.parse.failed') {
      return res.status(400).json({ error: 'Request body must contain valid JSON.' });
    }
    res.status(error.status || 500).json({ error: 'Unable to process request.' });
  });

  return app;
}

const app = createApp();
module.exports = app;
module.exports.createApp = createApp;

if (require.main === module) {
  app.listen(3000, () => {
    console.log('Library API running at http://localhost:3000/api/books');
  });
}
