import { Schema, model, models, type InferSchemaType } from "mongoose";

const BlogPostSchema = new Schema(
  {
    slug: { type: String, required: true, unique: true },
    title: { type: String, required: true },
    excerpt: { type: String, required: true },
    content: { type: String, required: true },
    coverImage: { type: String, required: true },
    authorId: { type: Schema.Types.ObjectId, ref: "User" },
    authorName: { type: String },
    authorImage: { type: String },
    tags: [{ type: String }],
    readTimeMinutes: { type: Number, default: 5 },
    publishedAt: { type: Date, default: Date.now },
  },
  { timestamps: true }
);

export type BlogPostDoc = InferSchemaType<typeof BlogPostSchema>;

export default models.BlogPost || model("BlogPost", BlogPostSchema);
