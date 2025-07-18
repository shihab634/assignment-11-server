const express = require("express");
const cors = require("cors");

const { MongoClient, ServerApiVersion, ObjectId, ChangeStream } = require("mongodb");
const dotenv = require("dotenv");
dotenv.config();

var admin = require("firebase-admin");

var serviceAccount = require("./admis-key.json");

admin.initializeApp({
  credential: admin.credential.cert(serviceAccount)
});




// const serviceAccount = require("./admin-key.json");

const app = express();
const PORT = process.env.PORT || 3000;

// Middleware
app.use(cors());
app.use(express.json());

// Create a MongoClient with a MongoClientOptions object to set the Stable API version

// MongoDB Connection
const client = new MongoClient(process.env.MONGODB_URI, {
  serverApi: {
    version: ServerApiVersion.v1,
    strict: true,
    deprecationErrors: true,
  },
});


// middleware/auth.js


const verifyFirebaseToken = async (req, res, next) => {
  const authHeader = req.headers.authorization;

  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    return res.status(401).json({ message: 'Unauthorized: No token provided' });
  }

  const idToken = authHeader.split(' ')[1];

  try {
    const decodedToken = await admin.auth().verifyIdToken(idToken);.0
    req.firebaseUser = decodedToken; // You can access user info like uid, email, etc.
    next();
  } catch (error) {
    return res.status(401).json({ message: 'Unauthorized: Invalid token from catch' });
  }
};



async function run() {
  try {
    await client.connect();
    // const db = client.db("coffeeDb");
    // const events = db.collection("coffees");
    const foodCollection = client.db('foodDb').collection('foods')
// featured section
app.get('/foods',async(req,res)=>{
  const payload =await foodCollection.find({status:'Available'}).sort({quantity:-1}).toArray()
  res.send(payload)
})
// available section
app.get('/availableFoods',async(req,res)=>{
  const result = await foodCollection.find({status:'Available'}).sort({expire:1}).toArray()
  res.send(result)
})
// details section
app.get('/foods/:id',async(req,res)=>{
  const id = req.params.id
  console.log(id);
  const query = {_id: new ObjectId(id)}
  const result = await foodCollection.findOne(query)
  res.send(result)
  
})
// data email wise
app.get('/email',async(req,res)=>{
  const email = req.query.email
  const query ={donorEmail:email}
  const result = await foodCollection.find(query).toArray()
  res.send(result)
})
  // update data
  app.patch('/update/:id',async(req,res)=>{
    const id = req.params.id
    // console.log(id,req.body);
    const filter = {_id: new ObjectId(id)}
    const updatedDoc ={
      $set:req.body
    }
    const result = await foodCollection.updateOne(filter,updatedDoc)
    res.send(result)
    
  })
  // delete 
  app.delete('/delete/:id',async(req,res)=>{
    const id = req.params.id
    const query = {_id: new ObjectId(id)}
    const result = await foodCollection.deleteOne(query)
    res.send(result)
  })
    app.post('/foods',async(req,res)=>{
      // console.log(req.body);  
      const data = req.body
      const result = await foodCollection.insertOne(data)
      res.send(result)
    })
  } finally {
  }
}

run().catch(console.dir);

// const m1 = (req, res, next) =>{
//   console.log("first")
//   console.log("name ", req.name);
//   req.name = "AR Arzu";

//   next();
// }

// const m2 = (req, res, next) =>{
//   console.log("name from m2 ", req.name);
//   console.log("m2")
// next();
// }

// Root route


app.get("/", (req, res) => {
// console.log(req.headers?.authorization?.split(' ')[1]);
// const token = req.headers?.authorization?.split(' ')[1]
//    console.log("🚀 ~ app.get ~ headers:", headers)
//    const decodedToken = await admin.auth().verifyIdToken(token);
//     req.user = decodedToken; 
//     console.log(decodedToken);
//     console.log(req.user.email);
    

  res.send("Server is running!");
});



app.listen(PORT, () => {
  console.log(`Server is listening on port ${PORT}`);
});


/*
1. send token from client side
2. receive from server
3. decode the token from server
*/