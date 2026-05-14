import express from 'express';
import mongoose from 'mongoose';
import dotenv from 'dotenv';
import cors from 'cors';
import { createServer } from 'http';
import { Server as SocketIOServer } from 'socket.io'; 
import router from './router/index.js';
import Message from './models/Message.js';

dotenv.config();
const app = express();
const httpServer = createServer(app);
const io = new SocketIOServer(httpServer, {
    cors: { origin: "*" }
});

app.use(express.json());
app.use(cors());
app.use('/api', router);

io.on('connection', (socket) => {
    console.log('User connected:', socket.id);

    socket.on('join', (userId) => {
        socket.join(userId);
        console.log(`User ${userId} joined their private room`);
    });

    socket.on('send_message', async (data) => {
        try {
            const { senderId, receiverId, text } = data;
            const msg = await Message.create({ sender: senderId, receiver: receiverId, text });
            
           
            io.to(receiverId).to(senderId).emit('new_message', msg);
        } catch (e) {
            console.log('Socket error:', e.message);
        }
    });

    socket.on('disconnect', () => console.log('User disconnected'));
});

const start = async () => {
    try {
        await mongoose.connect(process.env.DB_URL);
        httpServer.listen(5000, () => console.log('MESSENGER RUNNING ON 5000'));
    } catch (e) {
        console.log(e);
    }
}
start();