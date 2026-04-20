const express = require('express')
const cors = require("cors");
require("dotenv").config();
const app = express()
const port = process.env.PORT || 5000;
const { MongoClient, ServerApiVersion, ObjectId } = require('mongodb');
const { default: axios } = require('axios');
require('dotenv').config()

//middlewere
app.use(cors({
  origin: ["https://mohammad-riaz.vercel.app", "http://localhost:3000"],
  credentials: true
}));
app.use(express.json());
app.use(express.urlencoded());

// ReDMlQIaToZOFcV6


 const uri = `mongodb+srv://${process.env.DB_USER}:${process.env.DB_PASS}@cluster0.c6fbz7w.mongodb.net/?retryWrites=true&w=majority&appName=Cluster0`;
 console.log(uri)
// Create a MongoClient with a MongoClientOptions object to set the Stable API version
const client = new MongoClient(uri, {
  serverApi: {
    version: ServerApiVersion.v1,
    strict: true,
    deprecationErrors: true,
  }
});

async function run() {
  try {
    // Connect the client to the server	(optional starting in v4.7)
    await client.connect();

    const PortfolioCollection = client.db('RiazPortfolio').collection('projects')


app.post('/project', async (req, res) => {
  try {
    const newProject = req.body;
    const result = await PortfolioCollection.insertOne(newProject);
    res.send(result);
  } catch (err) {
    res.status(500).send({ error: err.message });
  }
});

app.get('/project', async (req, res) => {
  const result = await PortfolioCollection.find().toArray();
  res.send(result);
});

app.get('/project/:id', async (req, res) => {
    try {
        const id = req.params.id;
        
        // Validate if ID is a valid ObjectId
        if (!ObjectId.isValid(id)) {
            return res.status(400).send({ error: 'Invalid project ID format' });
        }
        
        const result = await PortfolioCollection.findOne({ _id: new ObjectId(id) });
        
        if (!result) {
            return res.status(404).send({ error: 'Project not found' });
        }
        
        res.send(result);
    } catch (error) {
        console.error(error);
        res.status(500).send({ error: 'Internal server error' });
    }
});



    // Send a ping to confirm a successful connection
    await client.db("admin").command({ ping: 1 });
    console.log("Pinged your deployment. You successfully connected to MongoDB!");
  } finally {
    // Ensures that the client will close when you finish/error
    // await client.close();
  }
}
   run().catch(console.dir);



app.get('/', (req, res) => {
  res.send('Portfolio server is running')
})

app.listen(port, () => {
  console.log(`Portfolio server app listening on port ${port}`)
})