import User from "../models/User.js"
import { json } from "express";
import bcrypt from "bcrypt";
import { generateToken } from "../lib/utils.js";

import cloudinary from "../lib/cloudinary.js";
//Signup a new User


export const signup = async(req,res)=>{
        const {fullName,email,password,bio} = req.body;
        try{
            if(!fullName || !email || !password || !bio){
                return res.json({success:false,message:"missing details"});
            }
            const user = await User.findOne({email});
            if(user){
                return res.json({success:false,message:"email already exists"});
            }
            const salt = await bcrypt.genSalt(10);
            const hashedPassword = await bcrypt.hash(password,salt);
            const newUser  = await User.create({fullName,email,password:hashedPassword,bio});

            const token = generateToken(newUser._id);
            return res.json({success:true, user:newUser,token,message:"Account created successfully"});
        }catch(error){
            console.log(error.message);
            return res.json({success:false,message:error.message})
        }
}



// Contrller to login a user

export const login = async(req,res)=>{
    try{
        const {email,password} = req.body;
        const userData = await User.findOne({email});
        if(!userData){
            return res.json({success:false,message:"user not found"})
        }

        const isPasswordCorrect = await bcrypt.compare(password,userData.password);
        if(!isPasswordCorrect){
            return res.json({success:false,message:"Invalid credentials"})
        }
        const token = generateToken(userData._id);
        return res.json({success:true, user:userData,token,message:"Login successfully "});
    }catch(error){
        console.log(error.message);
        return res.json({success:false,message:error.message})
    }
}

// controller to check if user is authenticated

export const checkAuth = async(req,res)=>{
    return res.json({success:true,user:req.user});
}


// controller to update profile details

export const updateProfile = async(req,res)=>{
    try{
        const {fullName,profilePic,bio} = req.body;

        const userId = req.user._id;

        let updatedUser;
        if(!profilePic ){
            if( !bio && !fullName){
                return res.json({success:false,message:"Please provide at least one field to update"})
            }
            updatedUser = await User.findByIdAndUpdate(userId,{fullName,bio},{new:true});   
            return res.json({success:true,message:"Profile updated successfully",user:updatedUser});
        }else{
            const upload = await cloudinary.uploader.upload(profilePic);

            updatedUser = await User.findByIdAndUpdate(userId,{fullName,bio,profilePic:upload.secure_url},{new:true});  
            return res.json({success:true,user:updatedUser}) ;
        }
    }catch(error){
        console.log(error.message);
        return res.json({success:false,message:error.message})
    }
}
