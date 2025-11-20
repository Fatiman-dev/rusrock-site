import mongoose from "mongoose";

const userSchema = new mongoose.Schema({
  name: String,
  email: { type: String, unique: true },
  password: String,
  favorites: [
    {
      albumId: Number,
      title: String,
      artist: String,
      year: Number,
      image: String,
    },
  ],
});

const reviewSchema = new mongoose.Schema({
  userId: mongoose.Schema.Types.ObjectId,
  albumTitle: String,
  text: String,
  rating: Number,
  date: { type: Date, default: Date.now },
});

export const User = mongoose.model("User", userSchema);
export const Review = mongoose.model("Review", reviewSchema);
