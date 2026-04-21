const express = require('express');
const cors = require('cors');
require('dotenv').config();
const { MongoClient, ServerApiVersion, ObjectId } = require('mongodb');

const app = express();
const port = process.env.PORT || 5000;

// ✅ Middleware
app.use(cors({
  origin: [
    "https://mohammad-riaz.vercel.app",
    "http://localhost:3000",
    "https://your-frontend-domain.vercel.app" // আপনার ফ্রন্টএন্ড ইউআরএল এখানে দিন
  ],
  credentials: true
}));
app.use(express.json());

// ✅ MongoDB URI
const uri = `mongodb+srv://${process.env.DB_NAME}:${process.env.DB_PASSWORD}@cluster0.ipqh0ma.mongodb.net/?retryWrites=true&w=majority&appName=Cluster0`;

const client = new MongoClient(uri, {
  serverApi: {
    version: ServerApiVersion.v1,
    strict: true,
    deprecationErrors: true,
  }
});

// কানেকশন রি-ইউজ করার জন্য ভ্যারিয়েবল
let db;

async function connectDB() {
  if (db) return db;
  await client.connect();
  db = client.db('RiazPortfolio');
  console.log("✅ MongoDB Connected");
  return db;
}

// ✅ Routes
app.get('/', (req, res) => {
  res.send('🚀 Portfolio server is running');
});

// ✅ GET All Projects
app.get('/project', async (req, res) => {
  try {
    const database = await connectDB();
    const collection = database.collection('projects');
    const result = await collection.find().toArray();
    res.send({ success: true, count: result.length, data: result });
  } catch (error) {
    res.status(500).send({ success: false, message: "Failed to fetch projects" });
  }
});

// ✅ POST Project
app.post('/project', async (req, res) => {
  try {
    const database = await connectDB();
    const collection = database.collection('projects');
    const result = await collection.insertOne(req.body);
    res.status(201).send({ success: true, message: "Created successfully", data: result });
  } catch (error) {
    res.status(500).send({ success: false, message: "Insert failed" });
  }
});

// ✅ GET Single Project
app.get('/project/:id', async (req, res) => {
  try {
    const database = await connectDB();
    const collection = database.collection('projects');
    const id = req.params.id;
    if (!ObjectId.isValid(id)) return res.status(400).send({ success: false, message: "Invalid ID" });
    
    const result = await collection.findOne({ _id: new ObjectId(id) });
    res.send({ success: true, data: result });
  } catch (error) {
    res.status(500).send({ success: false, message: "Fetch failed" });
  }
});

// ✅ Server Listen (Only for Local testing)
if (process.env.NODE_ENV !== 'production') {
  app.listen(port, () => {
    console.log(`🚀 Server running on port ${port}`);
  });
}

// ✅ Vercel-এর জন্য এক্সপোর্ট
module.exports = app;