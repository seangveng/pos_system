import { Schema, model, models } from "mongoose";

const SetupLockSchema = new Schema(
  {
    key: {
      type: String,
      required: true,
      unique: true,
    },
  },
  {
    timestamps: true,
    collection: "setup_locks",
  },
);

const SetupLock =
  models.SetupLock || model("SetupLock", SetupLockSchema);

export default SetupLock;
