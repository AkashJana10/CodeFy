import mongoose from "mongoose";

const connectMDB = async () => {
  try {
    const res = await mongoose.connect(process.env.MONGO_URL);
  } catch (error) {
    console.log(error);
    process.exit(1);
  }
};
export default connectMDB;
