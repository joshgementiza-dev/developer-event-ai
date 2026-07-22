import { Schema, model, models, type InferSchemaType } from "mongoose";

const NotificationSchema = new Schema(
  {
    userId: { type: Schema.Types.ObjectId, ref: "User", required: true },
    title: { type: String, required: true },
    message: { type: String, required: true },
    read: { type: Boolean, default: false },
    type: {
      type: String,
      enum: ["event", "ticket", "system", "organizer"],
      default: "system",
    },
  },
  { timestamps: true }
);

export type NotificationDoc = InferSchemaType<typeof NotificationSchema>;

export default models.Notification || model("Notification", NotificationSchema);
