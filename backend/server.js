const express = require("express");
const cors = require("cors");

const app = express();

app.use(cors());
app.use(express.json());

app.post("/api/load", (req,res)=>{

const {typingSpeed, mouseSpeed} = req.body;

console.log("API HIT:", typingSpeed, mouseSpeed);

/* simplified stable formula */

let loadScore = typingSpeed * 1.5;

/* mode */

let level = "NORMAL";

if(loadScore > 50){
level = "FOCUS";
}

console.log("LoadScore:", loadScore);

res.json({
loadScore,
level
});

});

app.listen(5000,()=>{
console.log("Server running on port 5000");
});