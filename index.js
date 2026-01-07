const express = require("express");
const app = express();
const mongoose = require("mongoose");
const path = require("path");
const Chat = require("./models/chat.js"); 
const methodOverride = require("method-override");

app.set("views", path.join(__dirname, "views"));
app.set("view engine", "ejs");
app.use(express.static(path.join(__dirname, "public")));
app.use(express.urlencoded({extended: true}));
app.use(methodOverride("_method"));

main()
  .then(() => {
    console.log("connection successful");   
  })
  .catch((err) => console.log(err));

async function main() {
  await mongoose.connect("mongodb://127.0.0.1:27017/whatsapp");
}


//Index Route
app.get("/chats", async (req, res) => {
  let chats = await Chat.find();
  //console.log(chats);
  res.render("index.ejs", {chats});
});

//New Route
app.get("/chats/new", (req, res) =>{
  res.render("new.ejs");
});

//Create Route
app.post("/chats", async (req, res) => {
  try {
    console.log("Request body:", req.body); 

    const { from, to, msg } = req.body;

    const newChat = new Chat({
      from,
      to,
      msg,
      created_at: new Date()
    });

    await newChat.save();

    console.log("Chat saved successfully");
    res.redirect("/chats");

  } catch (err) {
    console.error("SAVE ERROR 👉", err); 
    res.status(500).send("Chat not saved");
  }
});



//Edit Route
app.get("/chats/:id/edit", async (req, res)  => {
  let {id} = req.params;
  let chat = await Chat.findById(id);
  res.render("edit.ejs", {chat});
});

//Update Route
app.put("/chats/:id", async (req, res) => {
  let { id } = req.params;
  let { msg: newMsg } = req.body;
  console.log(newMsg);
  let updatedChat = await Chat.findByIdAndUpdate(
    id,
    { msg: newMsg },
    { runValidators: true, new: true }
  );

  console.log(updatedChat);
  res.redirect("/chats");
});

//Destroy Route
app.delete("/chats/:id", async (req, res) => {
  let { id } = req.params;
  let deletedChat = await Chat.findByIdAndDelete(id)
  res.redirect("/chats");
})

// Login / Front Page
app.get("/", (req, res) => {
  res.render("login.ejs");
});


app.listen(8080, () => {
  console.log("server is listening on port 8080");
});
