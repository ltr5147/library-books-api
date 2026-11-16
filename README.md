# Library Books REST API

Logan Runyan · Application Development I: Backend

An Express API for managing a small library collection. Each book has an ID, title, author, and availability status. The collection is stored in memory and resets when the server restarts.

## Setup

Run these commands from the project folder.

```sh
npm install
npm test
npm start
```

The server runs on port 3000. Open http://localhost:3000/api/books to view the collection.

## Endpoints

| Method | Path | Result |
| --- | --- | --- |
| GET | /api/books | All books, status 200 |
| GET | /api/books/:id | One book, status 200 or 404 |
| POST | /api/books | Create a book, status 201 |
| PUT | /api/books/:id | Update a book, status 200 or 404 |
| DELETE | /api/books/:id | Delete a book, status 200 or 404 |

POST and PUT require a non-empty title and author. The optional available field must be a boolean. Invalid request bodies return status 400. PUT keeps existing availability when the field is omitted.

For POST or PUT in Postman, select **Body → raw → JSON** and use a body such as:

```json
{
  "title": "The Martian",
  "author": "Andy Weir",
  "available": true
}
```

## Implementation notes

The starter template link was not included with the assignment, so this project uses a sample collection of three books. The initial new ID is based on the starting array length. IDs then increase with each addition, preventing duplicate IDs after books are deleted.

The Jest and Supertest suite covers all five endpoints, persisted changes during the server session, missing books, invalid bodies, malformed JSON, and ID uniqueness after deletion. Each test starts with a fresh collection.
