import mongoose, { Document, Schema } from "mongoose";
import {
  PermissionType,
  RoleType,
  Roles,
  Permissions,
} from "../enums/role.enum";
import { RolePermissions } from "../util/role-permission";

export interface RoleDocument extends Document {
  name: RoleType;
  permission: Array<PermissionType>;
}

const roleSchema = new Schema<RoleDocument>(
  {
    name: {
      type: String,
      enum: Object.values(Roles),
      unique: true,
      required: true,
    },
    permission: {
      type: [String],
      enum: Object.values(Permissions),
      required: true,
      default: function (this: RoleDocument) {
        return RolePermissions[this.name];
      },
    },
  },
  {
    timestamps: true,
  }
);

const RoleModel = mongoose.model<RoleDocument>("Role", roleSchema);

export default RoleModel;
