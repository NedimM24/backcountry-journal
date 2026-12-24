import type { NextFunction, Request, Response } from 'express';
import bcrypt from 'bcrypt';
import { getUserByEmail
 } from '../queries/userQueries';

 import { jwtSecret } from '../config/env';
 import jwt from 'jsonwebtoken';

 export async function login(req: Request, res: Response){
    try{
        const userEmail = req.body.email;
        const password = req.body.password;

        const user = await getUserByEmail(userEmail);
        if (!user || !(await bcrypt.compare(password, user.password))) {
            res.status(401).json({ message: "Invalid email or password" });
            return;
        }

        const token = jwt.sign(
            { userId: user.id, userRole: user.role },
            jwtSecret,
            { expiresIn: '1h' }
        );
        res.json({ token, role: user.role });
    } catch(error){
            console.error("Error logging in", error);
            res.status(500).json({message: "Internal server error"})
    }  
 }

 //VERIFY TOKEN
 export function verifyToken(req: Request, res: Response, next: NextFunction){
    //GET AUTH HEADER VALUE
    const bearerHeader = req.headers['authorization'];
    //CHECK IF BEARER IS UNDEFINED
    if(typeof bearerHeader !== 'undefined'){
        //SEPERATES THE STRING 'BEARER' AND THE ACTUAL TOKEN
        const bearer = bearerHeader.split(" ");
        const bearerToken = bearer[1];
        try {
            const decoded = jwt.verify(
                bearerToken,
                jwtSecret
            ) as {
                userId: number,
                userRole: string;
            };
           
            res.locals.userId = decoded.userId;
            res.locals.userRole = decoded.userRole;

            next();
        } catch (error) {
            res.sendStatus(403)
        }
    } else {
        //FORBIDDEN
        res.sendStatus(403);
    }
 }