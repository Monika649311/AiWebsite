import User from "../models/user.model.js";
import jwt from 'jsonwebtoken';
export const googleAuth = async(req,res)=>{
  try{
    const {name,email,avatar} = req.body;
    if(!email){
      return res.status(400).json({message:"Email is required"})
    }

    const user = await User.findOne({email});
    if(!user){
      const newUser = await User.create({name,email,avatar});
      return res.status(201).json(newUser);
    }

    const token = await jwt.sign({id:user._id}, process.env.JWT_SECRET, {expiresIn:"7d"});

    res.cookie("token",token,{
      httpOnly:true,
      secure:false,
      sameSite:"strict",
      maxAge:7*24*60*60*1000
    })
    return res.status(200).json(user);

  }catch(error){
    console.error(error);
    return res.status(500).json({message:"Internal server error"})
  }
}



export const Logout = async(req,res)=>{
  try {
      res.clearCookie("token",{
      httpOnly:true,
      secure:false,
      sameSite:"strict"
    })
    return res.status(200).json({message:"Logged out successfully"})
  } catch (error) {
     console.error(error);
    return res.status(500).json({message:"logout error"})
  }
}