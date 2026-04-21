const express = require('express');
const cors = require('cors');
require('dotenv').config();

const app = express();
const port = process.env.PORT || 5000;

const { MongoClient, ServerApiVersion, ObjectId } = require('mongodb');

// ✅ Middleware
app.use(cors({
  origin: [
    "https://mohammad-riaz.vercel.app",
    "http://localhost:3000"
  ],
  credentials: true
}));

app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// ✅ MongoDB URI (secure)
const uri = `mongodb+srv://${process.env.DB_USER}:${process.env.DB_PASS}@cluster0.ipqh0ma.mongodb.net/?appName=Cluster0`;

// ✅ Mongo Client
const client = new MongoClient(uri, {
  serverApi: {
    version: ServerApiVersion.v1,
    strict: true,
    deprecationErrors: true,
  }
});

async function run() {
  try {
    await client.connect();
    console.log("✅ Connected to MongoDB");

    const PortfolioCollection = client
      .db('RiazPortfolio')
      .collection('projects');

    // ✅ CREATE Project
    app.post('/project', async (req, res) => {
      try {
        const newProject = req.body;

        if (!newProject || Object.keys(newProject).length === 0) {
          return res.status(400).send({
            success: false,
            message: "Project data is required"
          });
        }

        const result = await PortfolioCollection.insertOne(newProject);

        res.status(201).send({
          success: true,
          message: "Project created successfully",
          data: result
        });

      } catch (error) {
        res.status(500).send({
          success: false,
          message: "Failed to create project"
        });
      }
    });

    // ✅ GET All Projects
    app.get('/project', async (req, res) => {
      try {
        const result = await PortfolioCollection.find().toArray();

        res.send({
          success: true,
          count: result.length,
          data: result
        });

      } catch {
        res.status(500).send({
          success: false,
          message: "Failed to fetch projects"
        });
      }
    });

    // ✅ GET Single Project
    app.get('/project/:id', async (req, res) => {
      try {
        const id = req.params.id;

        if (!ObjectId.isValid(id)) {
          return res.status(400).send({
            success: false,
            message: "Invalid project ID"
          });
        }

        const result = await PortfolioCollection.findOne({
          _id: new ObjectId(id)
        });

        if (!result) {
          return res.status(404).send({
            success: false,
            message: "Project not found"
          });
        }

        res.send({
          success: true,
          data: result
        });

      } catch {
        res.status(500).send({
          success: false,
          message: "Failed to fetch project"
        });
      }
    });



  } catch (error) {
    console.error("❌ MongoDB connection failed:", error);
  }
}

run().catch(console.dir);

// ✅ Root Route
app.get('/', (req, res) => {
  res.send('🚀 Portfolio server is running');
});

// ❌ 404 Handler
app.use((req, res) => {
  res.status(404).send({
    success: false,
    message: "Route not found"
  });
});

// ✅ Server Start
app.listen(port, () => {
  console.log(`🚀 Server running on port ${port}`);
});