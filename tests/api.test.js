const request = require('supertest');
const { createApp } = require('../server');

let app;
const newBook = { title: 'The Martian', author: 'Andy Weir', available: true };

beforeEach(() => {
  app = createApp();
});

test('GET /api/books returns the starting collection', async () => {
  const response = await request(app).get('/api/books').expect(200);
  expect(response.headers['content-type']).toMatch(/json/);
  expect(response.body).toHaveLength(3);
  expect(response.body[0]).toEqual({
    id: 1, title: 'Dune', author: 'Frank Herbert', available: true,
  });
});

test('GET /api/books/:id returns the matching book', async () => {
  const response = await request(app).get('/api/books/2').expect(200);
  expect(response.body.title).toBe('The Hobbit');
  expect(response.body.available).toBe(false);
});

test.each(['/api/books/999', '/api/books/nope', '/api/books/1abc'])(
  'GET %s returns 404',
  async (url) => {
    const response = await request(app).get(url).expect(404);
    expect(response.body).toEqual({ error: 'Book not found.' });
  }
);

test('POST creates a book that can be retrieved', async () => {
  const created = await request(app).post('/api/books').send(newBook).expect(201);
  expect(created.body).toEqual({ id: 4, ...newBook });
  expect(created.headers.location).toBe('/api/books/4');
  const fetched = await request(app).get('/api/books/4').expect(200);
  expect(fetched.body).toEqual(created.body);
});

test('POST defaults availability to true and trims text', async () => {
  const response = await request(app).post('/api/books')
    .send({ title: '  Foundation  ', author: ' Isaac Asimov ' }).expect(201);
  expect(response.body).toEqual({
    id: 4, title: 'Foundation', author: 'Isaac Asimov', available: true,
  });
});

test.each([
  {},
  { title: ' ', author: 'Writer' },
  { title: 'Book', author: '' },
  { title: 'Book', author: 'Writer', available: 'yes' },
])('POST rejects invalid input without adding a book', async (body) => {
  const response = await request(app).post('/api/books').send(body).expect(400);
  expect(response.body.error).toEqual(expect.any(String));
  const collection = await request(app).get('/api/books');
  expect(collection.body).toHaveLength(3);
});

test('PUT updates a book and keeps its ID', async () => {
  const response = await request(app).put('/api/books/1')
    .send({ ...newBook, available: false, id: 100 }).expect(200);
  expect(response.body).toEqual({ ...newBook, available: false, id: 1 });
  const fetched = await request(app).get('/api/books/1');
  expect(fetched.body).toEqual(response.body);
});

test('PUT preserves availability when it is omitted', async () => {
  const response = await request(app).put('/api/books/2')
    .send({ title: 'Revised title', author: 'Revised author' }).expect(200);
  expect(response.body.available).toBe(false);
});

test('PUT returns 404 for a missing book', async () => {
  await request(app).put('/api/books/999').send(newBook).expect(404);
});

test('PUT rejects invalid updates without changing the book', async () => {
  await request(app).put('/api/books/1').send({ title: '' }).expect(400);
  const response = await request(app).get('/api/books/1');
  expect(response.body.title).toBe('Dune');
});

test('DELETE removes a book and returns its details', async () => {
  const response = await request(app).delete('/api/books/2').expect(200);
  expect(response.body.book.id).toBe(2);
  await request(app).get('/api/books/2').expect(404);
  const collection = await request(app).get('/api/books');
  expect(collection.body).toHaveLength(2);
});

test('DELETE returns 404 for a missing book', async () => {
  await request(app).delete('/api/books/999').expect(404);
});

test('new IDs stay unique after a deletion', async () => {
  await request(app).delete('/api/books/2').expect(200);
  const created = await request(app).post('/api/books').send(newBook).expect(201);
  expect(created.body.id).toBe(4);
  const collection = await request(app).get('/api/books');
  const ids = collection.body.map((book) => book.id);
  expect(new Set(ids).size).toBe(ids.length);
});

test('malformed JSON returns a readable 400 error', async () => {
  const response = await request(app).post('/api/books')
    .set('Content-Type', 'application/json').send('{"title":').expect(400);
  expect(response.body.error).toBe('Request body must contain valid JSON.');
});

test('unknown endpoints return JSON with a 404 status', async () => {
  const response = await request(app).get('/api/unknown').expect(404);
  expect(response.body.error).toBe('Endpoint not found.');
});
