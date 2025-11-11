const express = require('express');
const cors = require('cors');
const { MongoClient, ServerApiVersion, ObjectId } = require('mongodb');
const app = express();
const port = process.env.PORT || 3000;
const site = "Smart Deals";

// mongodb
const uri = "mongodb+srv://cs-user-pht:5ZIKOSQ0yRE1wk6e@cs-db.kaoa0qk.mongodb.net/?appName=cs-db";
// mongodb_client
const client = new MongoClient(uri, {
  serverApi: {
    version: ServerApiVersion.v1,
    strict: true,
    deprecationErrors: true,
  }
});

// middleware
app.use(cors());
app.use(express.json());

// app
app.get('/', (req, res) => {
    res.send(`${site} Server`);
    // console.log(`${site} Server is Running...`);
})

async function run() {
  try {
    await client.connect();
    const SmartDealsDb = client.db("smartdealsDatabase");
    const sdColl = SmartDealsDb.collection("products");
    const bidsColl = SmartDealsDb.collection("bids");
    
    // get from db
    app.get('/products', async (req, res) => {
      const query = req.query.email;
      const cursor = sdColl.find().sort({price_min: 1});
      const foundData = await cursor.toArray();
      res.send(foundData);
    })

    // get by id from db
    app.get('/products/:id', async (req, res) => {
        const id = req.params.id;
        const ObjId = { _id: new ObjectId(id)};
        // const cursor = sdColl.findOne(ObjId);
        const foundData = await sdColl.findOne(ObjId);
        res.send(foundData);
    })

    // add to db
    app.post('/products', async (req, res) => {
        const newProduct = req.body;
        const result = await sdColl.insertOne(newProduct);
        res.send(result);
    })
    
    // patch to db
    app.patch('/products/:id', async (req, res) => {
        const id = req.params.id;
        const updatedProduct = req.body;
        const ObjId = { _id: new ObjectId(id) }
        const Update = {
            $set: updatedProduct,
        }
        const options = {};
        const updateTo = await sdColl.updateOne(ObjId, Update, options);
        res.send(updateTo);
    })

    // delete from db
    app.delete('/products/:id', async (req, res) => {
        const id = req.params.id;
        const ObjId = { _id: new ObjectId(id)}
        const Delete = await sdColl.deleteOne(ObjId); 
        res.send(Delete);
    })
    // all related to bids below:
    app.get('/bids', async (req, res) => {
        const email = req.query.email;
        const query = {};
        if (email) {
            query.buyer_email = email;
        }
        const cursor = bidsColl.find(query);
        const bidsData = await cursor.toArray();
        res.send(bidsData);
    })

    // bid post
    app.post('/bids', async (req, res) => {
        const newBid = req.body;
        const result = await bidsColl.insertOne(newBid);
        res.send(result);
    })

    // Send a ping to confirm a successful connection
    await client.db("admin").command({ ping: 1 });
    console.log("Pinged your deployment. You successfully connected to MongoDB!");
  } finally {
    // Ensures that the client will close when you finish/error
    // await client.close();
  }
}
run().catch(console.dir);

app.listen(port, (req, res) => {
    console.log(`${site} Server is Running on ${port}`);
})