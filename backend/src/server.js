import dns from 'node:dns';
dns.setServers(['8.8.8.8', '1.1.1.1']);
import express from "express";
import taskRouter from "./routes/tasks.js";
import mongoose from "mongoose";
import userRouter from "./routes/user.js";
import authRouter from "./routes/auth.js";
import cors from "cors";
import aiRouter from "./routes/ai.js";
import requireAuth from "./middleware/auth.js";
import aiRateLimiter from "./middleware/rateLimit.js";
import workSpace from "./routes/workSpace.js";
import http from "http";

import { initializeSockets } from "./sockets/sockets.js";
import socketAuth from "./sockets/socketAuth.js";
import morgan from "morgan"
import logger from "./config/logger.js";
const app=express();
app.use(express.json());
app.use(cors());
//Middleware
app.use((req,res,next)=>{
    if(req.path.startsWith('/api')){
    console.log("Internal API")
    }
    console.log("Recieved Request:",req.method,req.path);
    next();// if we dont add next() then the request is always in pending status,it must be present inside a middleware
})


app.get("/api/health",(req,res)=>{
    res.json({
        application:"PulseWorks AI",
        status:"running"
    });
});
app.use(morgan("combined",{stream:{write:(message)=>{logger.http(message.trim())}}}))
app.use('/api/tasks',requireAuth,taskRouter);
app.use('/api/ai',requireAuth,aiRateLimiter,aiRouter);
app.use('/api/auth',authRouter);
app.use('/api/user',userRouter);
app.use("/api/workSpace",requireAuth,workSpace);
app.get("/",(req,res)=>{
    res.json({
        Name:"Arun",
    });
});
const server = http.createServer(app);
initializeSockets(server, socketAuth);

mongoose.connect(process.env.MONGO_URL).then(()=>{
    console.log("MongoDB connected");
    const port = process.env.PORT || 3000;
    server.listen(port, () =>{
    console.log(`API running at http://localhost:${port}`);
   }); 
}).catch((error)=>{
    console.error("Could not start the application:",error);
    process.exit(1);
})
