import mongoose, { Document, Schema } from "mongoose";
import { IUser } from "./user";
import geoCoder from "../utils/geoCoder";

export interface IImage extends Document {
  public_id: string;
  url: string;
}

export interface IReview extends Document {
  user: IUser;
  rating: number;
  comment: string;
}

export interface ILocation {
  type: string;
  coordinates: number[];
  formattedAddress: string;
  city: string;
  state: string;
  zipcode: string;
  country: string;
}

export interface ICar extends Document {
  name: string;
  description: string;
  pricePerNight: number;
  address: string;
  location: ILocation;
  guestCapacity: number;
  numOfBeds: number;
  isInternet: boolean;
  isBreakfast: boolean;
  isAirConditioned: boolean;
  isPetsAllowed: boolean;
  isRoomCleaning: boolean;
  ratings: number;
  numOfReviews: number;
  images: IImage[];
  category: string;
  reviews: IReview[];
  user: IUser;
  createdAt: Date;
}

const carSchema: Schema<ICar> = new mongoose.Schema({
  name: {
    type: String,
    required: [true, "Please enter car name"],
    trim: true,
    maxLength: [200, "Car name cannot exceed 100 char"],
  },
  description: {
    type: String,
    required: [true, "Please enter car description"],
  },
  pricePerNight: {
    type: Number,
    required: [true, "Please enter car price"],
    maxLength: [4, "Car name cannot exceed 4 characters"],
    default: 0.0,
  },
  address: {
    type: String,
    required: [true, "Please enter Car address"],
  },
  location: {
    type: {
      type: String,
      enum: ["Point"],
    },
    coordinates: {
      type: [Number],
      index: "2dsphere",
    },
    formattedAddress: String,
    city: String,
    state: String,
    zipcode: String,
    country: String,
  },
  guestCapacity: {
    type: Number,
    required: [true, "Please enter room guest capacity"],
  },
  numOfBeds: {
    type: Number,
    required: [true, "Please enter room guest capacity"],
  },
  isInternet: {
    type: Boolean,
    default: false,
  },
  isBreakfast: {
    type: Boolean,
    default: false,
  },
  isAirConditioned: {
    type: Boolean,
    default: false,
  },
  isPetsAllowed: {
    type: Boolean,
    default: false,
  },
  isRoomCleaning: {
    type: Boolean,
    default: false,
  },
  ratings: {
    type: Number,
    default: 0,
  },
  numOfReviews: {
    type: Number,
    default: 0,
  },
  images: [
    {
      public_id: {
        type: String,
        required: true,
      },
      url: {
        type: String,
        required: true,
      },
    },
  ],
  category: {
    type: String,
    required: [true, "Please enter car category"],
    enum: {
      values: ["King", "Single", "Twins"],
      message: "Please select correct category for car",
    },
  },
  reviews: [
    {
      user: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "User",
        required: true,
      },
      rating: {
        type: Number,
        required: true,
      },
      comment: {
        type: String,
        required: true,
      },
    },
  ],
  user: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "User",
    required: false,
  },
  createdAt: {
    type: Date,
    default: Date.now,
  },
});

carSchema.pre("save", async function () {
  if (!this.isModified("address")) {
    return;
  }

  const loc = await geoCoder.geocode(this.address);

  if (!loc?.[0]?.longitude || !loc?.[0]?.latitude) {
    throw new Error("Unable to geocode car address");
  }

  this.location = {
    type: "Point",
    coordinates: [loc[0].longitude, loc[0].latitude],
    formattedAddress: loc[0].formattedAddress ?? this.address,
    city: loc[0].city ?? "",
    state: loc[0].stateCode ?? "",
    zipcode: loc[0].zipcode ?? "",
    country: loc[0].countryCode ?? "",
  };
});

export default mongoose.models.Car ||
  mongoose.model<ICar>("Car", carSchema);
