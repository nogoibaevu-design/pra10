import Message from '../models/Message.js';

class MessageController {
    async getMessages(req, res) {
        try {
            const { userId } = req.params; 
            const currentUserId = req.user.id; 

            const messages = await Message.find({
                $or: [
                    { sender: currentUserId, receiver: userId },
                    { sender: userId, receiver: currentUserId }
                ]
            }).sort({ createdAt: 1 });

            res.json(messages);
        } catch (e) { res.status(500).json({message: e.message}); }
    }
}
export default new MessageController();