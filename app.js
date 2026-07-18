const express=require('express');
const app=express();
const port=3000;
const cookieParser=require('cookie-parser');
const path=require('path');
const db = require('./config/mongoose-connection');
const usersRouter=require('./routes/usersRouter');
const productsRouter=require('./routes/productRouter');
const ownersRouter=require('./routes/ownerRouter');

app.use(cookieParser());
app.use(express.json());
app.use(express.urlencoded({extended:true}));
app.use(express.static(path.join(__dirname,'public'))); 
app.set('view engine','ejs');

//Routes
app.use('/owners', ownersRouter);
app.use('/users', usersRouter);
app.use('/products', productsRouter);

app.listen(port, () => {
    console.log(`Server is running on http://localhost:${port}`);
});