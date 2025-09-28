import fs from "fs";
import askAI from "./ai.js";

function random(arr) {
    return arr[Math.floor(Math.random() * arr.length)];
}

function getRandReply() {
    // if (Math.floor(Math.random() * 1)) {
    //     return askAI("")
    // }
  return random(parseMessages());
}

function parseMessages() {
  let path =
    "./data/replies.json";
  const replies = JSON.parse(fs.readFileSync(path, "utf8")).replies;

  return replies;
}

function parseImages() {
  return "";
}

export default getRandReply
