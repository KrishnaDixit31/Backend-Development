const express = require("express");

const bookStore = [
  { id: 1, name: "The Alchemist", author: "John" },
  { id: 2, name: "Richer", author: "Robert" },
  { id: 3, name: "Atomic Habits", author: "James Clear" },
  { id: 4, name: "The Power", author: "Eckhart" },
  { id: 5, name: "The Subtle", author: "Mark Manson" },
];

const app = express();
const port = 4000;

app.use(express.json());

app.get("/books", (req, res) => {
  res.send(bookStore);
});

app.get("/books/:id", (req, res) => {
  //   console.log(typeof req.params.id);
  const id = parseInt(req.params.id);
  const book = bookStore.find((curr) => curr.id === id);
  res.send(book);
});

app.get("/booksQuery", (req, res) => {
  const book = bookStore.filter((item) => item.author === req.query.author);

  // Handle Error.
  if (book.length === 0) {
    res.send(`Author:${req.query.author} Data Not Found`);
    return;
  }

  res.send(book);
});

app.post("/books", (req, res) => {
  bookStore.push(req.body);
  res.send("Data saved Successfully");
});

app.put("/books/:id", (req, res) => {
  console.log(req.params.id);
  const id = parseInt(req.params.id);
  console.log(req.body);
  const data = req.body;

  const index = bookStore.findIndex((curr) => curr.id === id);

  // Handle Error.
  if (index === -1) {
    res.send(`ID:${id} Data Not Found`);
    return;
  }

  bookStore[index] = { ...data };

  res.send(`ID:${id} Data Updated Successfully`);
});

app.patch("/books/:id", (req, res) => {
  const id = parseInt(req.params.id);
  console.log(req.body);
  const data = req.body;
  const index = bookStore.findIndex((item) => item.id === id);

  // Handle Error.
  if (index === -1) {
    res.send(`ID:${id} Data Not Found`);
    return;
  }

  bookStore[index] = { ...bookStore[index], ...data };
  res.send(`ID:${id} Data Updated Successfully`);
});

app.delete("/books/:id", (req, res) => {
  const id = parseInt(req.params.id);
  const index = bookStore.findIndex((curr) => curr.id === id);

  bookStore.splice(index, 1);

  res.send(`Data at Id:${id} Deleted Successfully`);
});

app.listen(port, () => {
  console.log(`Server is listening at port ${port}`);
});
