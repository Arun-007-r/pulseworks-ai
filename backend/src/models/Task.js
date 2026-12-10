import mongoose from "mongoose"

const taskSchema=new mongoose.Schema({
    title:{
        type:String,
        required:true,
        trim:true
    },
    description:{
        type:String,
        required:false,
    },
    owner:{
        type:String,
        required:true,
        trim:true
    },
    status:{
        type:String,
        enum:["todo","Inprogress","done"],
        default:"todo"
    },
    userId:{
        type:mongoose.Schema.Types.ObjectId,
        ref:"User",
        required:true
    },
    taskVisibility: {
        type:String,
        enum:["Private","PUblic"],
        default:"Private"
    },
    workspaceId:{
     type:mongoose.Schema.Types.ObjectId,
     ref:"Workspace",
     required:false   
    },
    attachments:{
        type:[{
            url:{ type:String, required:true },
            publicId:{ type:String, required:true },
            originalName:{ type:String, required:true },
            uploadedAt:{ type:Date, default:Date.now }
        }],
        default:[]
    }
});
const Task=mongoose.model("Task",taskSchema,"tasks");
export default Task;