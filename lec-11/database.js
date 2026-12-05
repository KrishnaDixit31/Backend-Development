const { MongoClient } = require("mongodb"); // MongoClient is an class.
require("dotenv").config();
// or as an es module:
// import { MongoClient } from 'mongodb'

// Connection URL
const url = `${process.env.DB_SECRET_KEY}/`; // Here we write our connection string which we get while creating a cluster.
const client = new MongoClient(url); // It will create an object/instance of class MongoClient(url).

// Database Name
const dbName = "LearnMongoDB"; // Here inside "" we write our database name like LearnMongoDB.

async function main() {
  // Use connect method to connect to the server
  await client.connect(); // This will help to connect backend to cluster.
  console.log("Connected successfully to server");

  const db = client.db(dbName); // This will not check that inside cluster is there any db, that's why we don't write await.
  const collection = db.collection("user"); // This will not check that inside cluster is there any db, that's why we don't write await. Here inside "" we will write our collection name like user.

  // The below code will get all the data. Here it will send a network call to connect & get it that's why we use await here.
  //todo when we try to find data or any other operation than the above db & collection will be checked that they are presented or not.
  const findResult = await collection.find({}).toArray();
  console.log("Found documents =>", findResult);

  //* Insert only one document.
  const insertOne = await collection.insertOne({ name: "nelson", age: 32 });
  console.log(`Inserted documents =>`, insertOne);

  //* Insert multiple document.
  const insertResult = await collection.insertMany([
    { name: "john", age: 55 },
    { name: "cane", age: 59 },
    { name: "harry", age: 29 },
  ]);
  console.log("Inserted documents =>", insertResult);

  //* Query filter.
  const filteredDocs = await collection.find({ age: 32 }).toArray();
  console.log("Found documents filtered by {  age: 32 } =>", filteredDocs);

  //* Delete one document.
  const deleteResult = await collection.deleteOne({ name: "john" });
  console.log("Deleted documents =>", deleteResult);

  //* Update a document
  const updateResult = await collection.updateOne(
    { age: 32 },
    { $set: { country: "India" } },
  );
  console.log("Updated documents =>", updateResult);

  return "done.";
}

main()
  .then(console.log)
  .catch(console.error)
  .finally(() => client.close()); // This will always run at last either connection is establish or getting an error, because after work don we have to close the connection which it will do automatically.
