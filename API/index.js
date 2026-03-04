const express = require("express");
const { MongoClient } = require("mongodb");
const cors = require("cors");
const multer = require("multer");

const app = express();
app.use(cors());
app.use(express.json());

const CONNECTION_STRING = "mongodb://localhost:27017/";
const DATABASENAME = "MyDb";
let database;

// ── GET all books ──
app.get("/api/books/GetBooks", async (req, res) => {
  try {
    const result = await database.collection("Books").find({}).toArray();
    res.send(result);
  } catch (error) {
    res.status(500).json({ error: "Failed to fetch books" });
  }
});

// ── ADD a book ──
app.post("/api/books/AddBook", multer().none(), async (req, res) => {
  try {
    const numOfDocs = await database.collection("Books").countDocuments();
    await database.collection("Books").insertOne({
      id:     String(numOfDocs + 1),
      title:  req.body.title,
      desc:   req.body.description,
      price:  Number(req.body.price) || 0,
      author: req.body.author || "",
      genre:  req.body.genre  || "",
    });
    res.json("Added Successfully");
  } catch (error) {
    res.status(500).json({ error: "Failed to add book" });
  }
});

// ── UPDATE a book ──
app.put("/api/books/UpdateBook", async (req, res) => {
  try {
    const id = req.query.id;         // comes in as string e.g. "1"
    console.log("PUT UpdateBook → id:", id, "| body:", req.body);

    const result = await database.collection("Books").updateOne(
      { id: id },                    // matches id: "1" in MongoDB
      {
        $set: {
          title:  req.body.title,
          desc:   req.body.description,
          price:  Number(req.body.price) || 0,
          author: req.body.author || "",
          genre:  req.body.genre  || "",
        },
      }
    );

    console.log("matchedCount:", result.matchedCount, "modifiedCount:", result.modifiedCount);

    if (result.matchedCount === 0) {
      return res.status(404).json({ error: "Book not found. id=" + id });
    }

    res.json("Updated Successfully");
  } catch (error) {
    console.error("UpdateBook error:", error);
    res.status(500).json({ error: error.message });
  }
});

// ── DELETE a book ──
app.delete("/api/books/DeleteBook", async (req, res) => {
  try {
    await database.collection("Books").deleteOne({ id: req.query.id });
    res.json("Deleted successfully!");
  } catch (error) {
    res.status(500).json({ error: "Failed to delete book" });
  }
});

// ── Start server AFTER connecting ──
async function start() {
  try {
    console.log("Connecting to MongoDB...");
    const client = new MongoClient(CONNECTION_STRING, {
      serverSelectionTimeoutMS: 10000,
      connectTimeoutMS: 10000,
    });
    await client.connect();
    database = client.db(DATABASENAME);
    console.log("Connected to MongoDB!");

    // Only start listening AFTER db is ready
    app.listen(5038, () => console.log("Server running on http://localhost:5038"));
  } catch (error) {
    console.error("MongoDB connection failed:", error);
    process.exit(1);
  }
}

start();