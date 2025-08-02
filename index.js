const express = require('express');
const app = express();
const port = 8080;
const mongoose = require('mongoose');
const path = require("path");
const Listing = require("./models/listing.js");
const methodOverride = require("method-override");
const wrapAsync = require('./util/wrapAsync.js');
const ExpressError = require('./util/ExpressError.js');
const engine = require('ejs-mate');
const Review = require("./models/review.js");
const listings = require("./Route/listing.js");
const reviews = require("./Route/review.js");
const userRouter = require("./Route/user.js");
const cookieParser = require('cookie-parser');
app.use(cookieParser());
const flash = require('connect-flash');
const session = require('express-session');
const passport = require('passport');
const localStrategy = require("passport-local");
const User = require("./models/user.js");

const SessionOperation = {
    secret: "mysupersecretcode", 
    resave: false, 
    saveUninitialized: true,
    cookie: {
        expires: Date.now()+ 7*24*60*60*1000,
        maxAge: 7*24*60*60*1000,
        httpOnly: true, 
    },
}

main().
then((res)=>{
    console.log("connected to database");
})
.catch(err => console.log(err));

async function main() {
  await mongoose.connect('mongodb://127.0.0.1:27017/wanderlust');

  // use `await mongoose.connect('mongodb://user:password@127.0.0.1:27017/test');` if your database has auth enabled
}

app.set("view engine","ejs");
app.set("views", path.join(__dirname,"views"));
app.use(express.urlencoded({extended:true}));
app.use(methodOverride("_method"));
app.use(express.static(path.join(__dirname, "/public")));

app.engine('ejs', engine);

app.listen(port,()=>{
    console.log("Listening to port");
});

app.get("/",(req,res) =>{
    res.send("root directory is working!");
});

app.use(session(SessionOperation));
app.use(flash());

app.use(passport.initialize());
app.use(passport.session());
passport.use(new localStrategy(User.authenticate()));

passport.serializeUser(User.serializeUser());
passport.deserializeUser(User.deserializeUser());

app.use((req,res,next) =>{
    res.locals.success = req.flash("success");
    res.locals.error = req.flash("error");
    next(); 
});

app.get("/demouser",async(req,res)=>{
    let fakeuser = new User({
        email: "student1233@gmail.com",
        username: "Messi",
    });

    try {
        const registeredUser = await User.register(fakeuser, 'Suchi_10');
        res.send(registeredUser);
    } 
    catch (err) {
        if (err.name === 'UserExistsError') {
            return res.status(400).send('User already exists');
        }
        next(err);
    }
});

app.use("/listing",listings);

app.use("/",reviews);
app.use("/", userRouter);


//when the user sends the request to some undefined routes
app.all("/{*any}",(req,res,next) =>{
    next(new ExpressError(404,"Page Not Found!!"));
});

app.use((err,req,res,next) =>{
    let{status = 500, message = "something went wrong!"} = err;
    res.status(status).render("listings/Error.ejs",{message});
});