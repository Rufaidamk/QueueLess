import mongoose from 'mongoose';
import dns from 'node:dns'

dns.setServers(['8.8.8.8','1.1.1.1'])

const connectDB=async ()=>{

    mongoose.connection.on('connected', () =>{
        console.log('db connected');
    })
    await mongoose.connect(process.env.MONGODB_URI);

}

export default connectDB