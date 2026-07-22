import { Schema, model, models, type InferSchemaType } from "mongoose";

const OrganizerSchema = new Schema(
  {
    slug: { type: String, required: true, unique: true },
    name: { type: String, required: true },
    description: { type: String, required: true },
    logo: { type: String, required: true },
    website: { type: String },
    location: { type: String },
    ownerId: { type: Schema.Types.ObjectId, ref: "User" },
    verified: { type: Boolean, default: false },
  },
  { timestamps: true }
);

export type OrganizerDoc = InferSchemaType<typeof OrganizerSchema>;

export default models.Organizer || model("Organizer", OrganizerSchema);
