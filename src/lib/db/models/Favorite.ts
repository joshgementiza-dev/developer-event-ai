import { Schema, model, models, type InferSchemaType } from "mongoose";

const FavoriteSchema = new Schema(
  {
    userId: { type: Schema.Types.ObjectId, ref: "User", required: true },
    eventId: { type: Schema.Types.ObjectId, ref: "Event", required: true },
  },
  { timestamps: true }
);

FavoriteSchema.index({ userId: 1, eventId: 1 }, { unique: true });

export type FavoriteDoc = InferSchemaType<typeof FavoriteSchema>;

export default models.Favorite || model("Favorite", FavoriteSchema);
