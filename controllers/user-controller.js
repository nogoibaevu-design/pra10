import User from '../models/User.js';
import bcrypt from 'bcrypt';
import jwt from 'jsonwebtoken';
import UserDto from '../dtos/user-dto.js';

const generateTokens = (payload) => {
    const accessToken = jwt.sign(payload, process.env.JWT_ACCESS_SECRET, {expiresIn: '30m'});
    const refreshToken = jwt.sign(payload, process.env.JWT_REFRESH_SECRET, {expiresIn: '30d'});
    return { accessToken, refreshToken };
}

class UserController {
    async registration(req, res) {
        try {
            const {email, password} = req.body;
            const hashPassword = await bcrypt.hash(password, 3);
            const user = await User.create({email, password: hashPassword});
            const userDto = new UserDto(user);
            const tokens = generateTokens({...userDto});
            res.json({...tokens, user: userDto});
        } catch (e) { res.status(500).json({message: e.message}); }
    }

    async login(req, res) {
        try {
            const {email, password} = req.body;
            const user = await User.findOne({email});
            if (!user) return res.status(404).json({message: "Пользователь не найден"});
            const isPassEquals = await bcrypt.compare(password, user.password);
            if (!isPassEquals) return res.status(400).json({message: "Неверный пароль"});
            const userDto = new UserDto(user);
            const tokens = generateTokens({...userDto});
            res.json({...tokens, user: userDto});
        } catch (e) { res.status(500).json({message: e.message}); }
    }

    async getUsers(req, res) {
        try {
            const users = await User.find();
            res.json(users);
        } catch (e) { res.status(500).json({message: e.message}); }
    }
}
export default new UserController();