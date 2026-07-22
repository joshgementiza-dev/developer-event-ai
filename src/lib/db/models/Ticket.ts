import { Schema, model, models, type InferSchemaType } from "mongoose";

const TicketSchema = new Schema(
  {
    code: { type: String, required: true, unique: true },
    eventId: { type: Schema.Types.ObjectId, ref: "Event", required: true },
    userId: { type: Schema.Types.ObjectId, ref: "User", required: true },
    status: {
      type: String,
      enum: ["confirmed", "pending", "cancelled", "checked-in"],
      default: "pending",
    },
    tier: { type: String, required: true },
  },
  { timestamps: true }
);

export type TicketDoc = InferSchemaType<typeof TicketSchema>;

export default models.Ticket || model("Ticket", TicketSchema);
