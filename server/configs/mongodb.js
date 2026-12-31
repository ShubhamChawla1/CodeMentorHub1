import dns from "dns";
import mongoose from "mongoose";

if (process.env.VERCEL !== "1") {
  dns.setServers(["8.8.8.8", "1.1.1.1"]);
}

const withDatabaseName = (uri, dbName = "lms") => {
  const cleaned = String(uri || "")
    .trim()
    .replace(/^["']|["']$/g, "");

  const [base, query] = cleaned.split("?");
  const withoutTrailingSlash = base.replace(/\/$/, "");

  // Detect existing db path after host (ignore credentials host segment).
  const afterProtocol = withoutTrailingSlash.replace(/^mongodb(\+srv)?:\/\//, "");
  const slashIndex = afterProtocol.indexOf("/");
  const hasDb =
    slashIndex !== -1 && afterProtocol.slice(slashIndex + 1).length > 0;

  const withDb = hasDb
    ? withoutTrailingSlash
    : `${withoutTrailingSlash}/${dbName}`;

  return query ? `${withDb}?${query}` : withDb;
};

let connectionPromise;

mongoose.connection.on("connected", () => console.log("Database Connected"));

const connectDB = () => {
  if (mongoose.connection.readyState === 1) {
    return Promise.resolve(mongoose);
  }

  if (!connectionPromise) {
    connectionPromise = mongoose
      .connect(withDatabaseName(process.env.MONGODB_URI), {
        serverSelectionTimeoutMS: 45000,
      })
      .finally(() => {
        connectionPromise = undefined;
      });
  }

  return connectionPromise;
};

export default connectDB;
