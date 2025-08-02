const express = require('express');
const app = express();
const port = 8080;
const users = require("./Route/user.js");
const posts = require("./Route/post.js");
const cookieParser = require('cookie-parser');
const session = require('express-session');
const path = require("path");
app.use(cookieParser());
app.set("view engine","ejs");
app.set("views", path.join(__dirname,"views"));
app.use(express.urlencoded({extended:true}));
const flash = require('connect-flash');
app.use(flash());

app.listen(port,()=>{
    console.log("Listening to port");
});

app.use(session({secret: "mysupersecretstring", resave: false, saveUninitialized: true}));

app.get("/getname",(req,res) =>{
    let {name = "suchi"} = req.query;
    req.session.name = name;
    req.flash("success","user registered successfully!");
    res.redirect("/hello");
});

app.get("/hello",(req,res) =>{
    res.render("hello.ejs",{name: req.session.name, msg: req.flash("success")});
});

// app.get("/setcookies",(req,res) =>{
//     res.cookie("greet","Namaste");
//     res.cookie("made","India");
//     console.log(req.cookies);
//     res.send("We send u a cookie!!");
// });

// app.get("/",(req,res)=>{
//     let {name = "anonymous"} = req.cookies;
//     console.dir(req.cookies);
//     res.send(`Hi! ${name}`);
// });

// //User
// app.use("/user",users);

// // Posts
// app.use("/post",posts);
