import jwt from 'jsonwebtoken';

const requireAuth=(req,res,next)=>{
    const header = req.headers?.authorization;
    const match = typeof header === "string"
        ? header.match(/^Bearer\s+(\S+)$/i)
        : null;

    if (!match) {
        return res.status(401).json({message: "Login required"});
    }

    const token = match[1];
    try {
        req.user=jwt.verify(token, process.env.JWT_SECRET);
        next();
    }catch (err) {
        res.status(401).json({message :"Invalid or expired token"});
        
    }
};
export default requireAuth