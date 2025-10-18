import bcrypt from "bcryptjs";
import type { Request, Response } from "express";
import { prisma } from "../lib/prisma";
import type ms from "ms";
import jwt from "jsonwebtoken";

export const authControllers = {
  //Registering a user
  register: async (req: Request, res: Response) => {
    try {
      //Getting info from the user
      const { firstName, lastName, email, password } = req.body;
      if (!firstName || !lastName || !email || !password) {
        return res.status(400).json({ Msg: "All fields are required" });
      }

      //generating & hashing the password
      const salt = await bcrypt.genSalt(10);
      const hashedPassword = await bcrypt.hash(password, salt);

      //Creating a user in our db
      const user = await prisma.user.create({
        data: {
          firstName,
          lastName,
          email,
          password: hashedPassword,
        },
      });

      res.status(201).json({
        Msg: "User registered successfully",
        ...user,
        password: undefined,
      });
    } catch (error) {
      console.error("Internal server error while registering");
      res.status(500).json({ Msg: "Internal server error while registering" });
    }
  },
  //logging in a user
  login: async (req: Request, res: Response) => {
    try {
      const { email, password } = req.body;
      if (!email || !password)
        return res.status(400).json({ Msg: "Email & password is required" });

      const user = await prisma.user.findUnique({ where: { email } });
      if (!user) return res.status(401).json({ Msg: "Invalid credentials" });

      const isPasswordValid = await bcrypt.compare(password, user.password);

      if (!isPasswordValid)
        return res.status(401).json({ Msg: "Invalid credentials" });

      const jwt_token = process.env.JWT_SECRET as string;
      const expires_in = process.env.EXPIRES_IN as ms.StringValue;

      const token = jwt.sign(
        { userId: user.id, email: user.email },
        jwt_token,
        {
          expiresIn: expires_in,
        }
      );

      res.status(200).json({
        token,
        Msg: "User logged in successfully",
        user: {
          userId: user.id,
          firstName: user.firstName,
          lastName: user.lastName,
          email: user.email,
        },
      });
    } catch (error) {
      console.error("Internal server error while logging in a user");
      res
        .status(500)
        .json({ Msg: "Internal server error while logging in a user" });
    }
  },
};
