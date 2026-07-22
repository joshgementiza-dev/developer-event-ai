import { Schema, model, models, type InferSchemaType } from "mongoose";

const SpeakerSchema = new Schema(
  {
    slug: { type: String, required: true, unique: true },
    name: { type: String, required: true },
    title: { type: String, required: true },
    company: { type: String, required: true },
    bio: { type: String, required: true },
    image: { type: String, required: true },
    github: { type: String },
    twitter: { type: String },
    website: { type: String },
  },
  { timestamps: true }
);

export type SpeakerDoc = InferSchemaType<typeof SpeakerSchema>;

export default models.Speaker || model("Speaker", SpeakerSchema);
