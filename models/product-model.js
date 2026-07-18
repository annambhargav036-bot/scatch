

const mongoose= require('mongoose');

const productSchema=mongoose.Schema({
    name:String,
    description:String,
    price:Number,
    discount:{
       type:Number,
       default:0,
    },
    bgcolor:String,
    textcolor:String,
    panelcolor:String,
    category:String,
    image:String
});
module.exports=mongoose.model('product',productSchema);
