import dotenv from "dotenv";
dotenv.config();

export const config = {
  apiId: Number(process.env.API_ID),
  apiHash: process.env.API_HASH,
  sessionFile: process.env.SESSION_FILE || "session.txt",
};
