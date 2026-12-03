import mongoose from 'mongoose';
const { Schema } = mongoose;
const schema = fields => new Schema(fields,{timestamps:true,strict:true});
export const Audit = mongoose.model('Audit',schema({actorId:String,actorName:String,action:String,entityId:String,details:Schema.Types.Mixed}));
