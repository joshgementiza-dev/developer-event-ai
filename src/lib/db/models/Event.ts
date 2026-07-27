import { Schema, model, models, type InferSchemaType } from "mongoose";

const ScheduleItemSchema = new Schema(
  {
    time: { type: String, required: true },
    title: { type: String, required: true },
    description: { type: String },
    speakerIds: [{ type: Schema.Types.ObjectId, ref: "Speaker" }],
  },
  { _id: true }
);

const EventSchema = new Schema(
  {
    slug: { type: String, required: true, unique: true },
    title: { type: String, required: true },
    tagline: { type: String, required: true },
    description: { type: String, required: true },
    coverImage: { type: String, required: true },
    categoryIds: [{ type: Schema.Types.ObjectId, ref: "Category" }],
    type: {
      type: String,
      enum: ["conference", "workshop", "hackathon", "webinar", "meetup"],
      required: true,
    },
    format: {
      type: String,
      enum: ["in-person", "virtual", "hybrid"],
      required: true,
    },
    status: {
      type: String,
      enum: ["draft", "published", "cancelled", "completed"],
      default: "draft",
    },
    startDate: { type: Date, required: true },
    endDate: { type: Date, required: true },
    timezone: { type: String, required: true },
    venueName: { type: String },
    venueAddress: { type: String },
    city: { type: String },
    country: { type: String },
    virtualUrl: { type: String },
    price: { type: Number, default: 0 },
    currency: { type: String, default: "USD" },
    capacity: { type: Number, required: true },
    registeredCount: { type: Number, default: 0 },
    organizerId: { type: Schema.Types.ObjectId, ref: "Organizer", required: true },
    speakerIds: [{ type: Schema.Types.ObjectId, ref: "Speaker" }],
    schedule: [ScheduleItemSchema],
    tags: [{ type: String }],
    featured: { type: Boolean, default: false },
    waitlistUserIds: [{ type: Schema.Types.ObjectId, ref: "User" }],
  },
  { timestamps: true }
);

export type EventDoc = InferSchemaType<typeof EventSchema>;

export default models.Event || model("Event", EventSchema);
