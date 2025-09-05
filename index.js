const express = require('express');
const cookieParser = require('cookie-parser');
const { MongoClient } = require('mongodb');
const app = express();

const mongoUrl = `mongodb+srv://salih_85:Salih8547@cluster0.k8iohga.mongodb.net/`
const client = new MongoClient(mongoUrl)

async function connectToMongoDB() {
  try {
    await client.connect()
    console.log('connection success')
  } catch (e) {
    console.log('error')
    console.log(e)
  }
}

app.set('view engine', 'ejs');
app.set('views', 'views');

app.use(express.urlencoded());
app.use(express.json());
app.use(cookieParser());

app.get('/register', (req, res) => {
  res.render('register');
});

app.post('/register', async (req, res) => {
  const dbUsers = client.db('messageapp').collection('users');
  await dbUsers.insertOne(req.body);
  return res.redirect('/login');
});

app.get('/login', (req, res) => {
  res.render('login');
});

app.post('/login', async (req, res) => {
  const dbUsers = client.db('messageapp').collection('users');
  const { username, password } = req.body;
  const user = await dbUsers.findOne({ username, password });
  if (!user) {
    return res.redirect('/login');
  }
  return res.cookie('user', user.username).redirect('/');
});

app.get('/', async (req, res) => {
  if (!req.cookies?.user) {
    return res.redirect('/login');
  }
  const dbUsers = client.db('messageapp').collection('users');
  const users = await dbUsers.find().toArray();
  res.render('home', { user: req.cookies.user, users: users });
});

app.get('/chat', async (req, res) => {
  if (!req.cookies?.user || !req.query?.rec) {
    return res.redirect('/');
  }
  const dbMsgs = client.db('messageapp').collection('msg');
  const me = req.cookies.user;
  const rec = req.query.rec;

  const filter = await dbMsgs.find({
    $or: [
      { sender: me, rec: rec },
      { sender: rec, rec: me }
    ]
  }).toArray();

  res.render('chat', { msgs: filter, rec, me });
});

app.post('/chat', async (req, res) => {
  if (!req.cookies?.user) return res.redirect('/login');
  const dbMsgs = client.db('messageapp').collection('msg');

  const sender = req.cookies.user;
  const { rec, text } = req.body;
  await dbMsgs.insertOne({ sender, rec, text });
  return res.redirect(`/chat?rec=${rec}`);
});

app.get('/logout', (req, res) => {
  res.clearCookie('user');
  res.redirect('/login');
});

app.get('/back', (req, res) => {
  res.redirect('/');
});


app.listen(3000, () => {
  console.log('Server is running on http://localhost:3000');
  connectToMongoDB();
});
