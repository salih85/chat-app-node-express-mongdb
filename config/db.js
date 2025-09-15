const {MongoClient} = require('mongodb')

const uri = `mongodb+srv://admin:sinan123@cluster0.e4dpm.mongodb.net/`

const client =  new MongoClient(uri)

async function connectMongodb() {
    try{
        await client.connect()
        console.log('connection success')
    }catch(e){
        console.log("there is an error while connecting")
        console.log(e)
    }
    
}


