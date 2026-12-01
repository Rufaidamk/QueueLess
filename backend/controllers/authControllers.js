import userModel from "../models/userModel.js";
import bcrypt from 'bcryptjs'
import jwt from 'jsonwebtoken';

// REGISTER USER
const registerUser = async (req, res) => {
    try {
        const { name, email, password } = req.body;
        //  console.log("Name:",name);
        //  console.log("Email:",email);
        //  console.log("Password:",password);

        if (!name || !email || !password) {
            return res.status(400).json({
                message: 'Please fill all required fields'
            });
        }

        const existingUser = await userModel.findOne({ email });

        if (existingUser) {
            return res.status(400).json({
                message: 'User already exists'
            });
        }

        const hashedPassword = await bcrypt.hash(password, 10);

        const user = await userModel.create({
            name,
            email,
            password: hashedPassword,
            role: 'patient'
        });

        res.status(201).json({
            message: 'Registration successful',
            userId: user._id
        });

    } catch (error) {
        res.status(500).json({
            message: error.message
        });
    }
};

// LOGIN USER
const loginUser = async (req, res) => {
    try {
        
        const { email, password } = req.body;

        if (!email || !password) {
            return res.status(400).json({
                message: 'Please enter email and password'
            });
        }

        const user = await userModel.findOne({ email });

         if (!user) {
            return res.status(404).json({
                message: "Invalid email or password"
            });
         }

          // Compare password
        const isPasswordValid = await bcrypt.compare( password,user.password  );

        if (!isPasswordValid) {
            return res.status(401).json({
                message: "Invalid email or password"
            });
        }

        // Generate JWT token
        const token = jwt.sign( { id: user._id, role: user.role },process.env.JWT_SECRET,{ expiresIn: "1d" });

        res.status(200).json({
            message: "Login successful",
            token,
            user: {
                id: user._id,
                name: user.name,
                email: user.email,
                role: user.role
            }
        });

    } catch (error) {
        res.status(500).json({
            message: error.message
        });
    }
};

export { registerUser ,loginUser};
