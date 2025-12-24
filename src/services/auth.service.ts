import mongoose from "mongoose";
import UserModel from "../model/user.model";
import AccountModel from "../model/account.model";
import WorkspaceModel from "../model/workspace.mode";
import RoleModel from "../model/role-permission.model";
import { Roles } from "../enums/role.enum";
import { BadRequestException, NotFoundException } from "../util/appErrors";
import MemberModel from "../model/member.model";
import { ProviderEnum } from "../enums/account-provider.enum";

export const loginOrCreateAccountService = async (data: {
  provider: string;
  displayName: string;
  providerId: string;
  picture?: string;
  email?: string;
}) => {
  const { providerId, provider, displayName, email, picture } = data;

  try {
    let user = await UserModel.findOne({ email });

    if (!user) {
      // Create a new user if it doesn't exist
      user = new UserModel({
        email,
        name: displayName,
        profilePicture: picture || null,
      });
      await user.save();

      const account = new AccountModel({
        userId: user._id,
        provider: provider,
        providerId: providerId,
      });
      await account.save();

      // 3. Create a new workspace for the new user
      const workspace = new WorkspaceModel({
        name: `My Workspace`,
        description: `Workspace created for ${user.name}`,
        owner: user._id,
      });
      await workspace.save();

      const ownerRole = await RoleModel.findOne({
        name: Roles.OWNER,
      });

      if (!ownerRole) {
        throw new NotFoundException("Owner role not found");
      }

      const member = new MemberModel({
        userId: user._id,
        workspaceId: workspace._id,
        role: ownerRole._id,
        joinedAt: new Date(),
      });
      await member.save();

      user.currentWorkspace = workspace._id as mongoose.Types.ObjectId;
      await user.save();
    } else {
      console.log("✅ Existing user found:", user.email);

      // Check if user has an account for this provider
      const existingAccount = await AccountModel.findOne({
        userId: user._id,
        provider: provider,
      });

      if (!existingAccount) {
        console.log("🔗 Creating new account link for existing user");
        await AccountModel.create({
          userId: user._id,
          provider: provider,
          providerId: providerId,
        });
      }
    }

    return { user };
  } catch (error) {
    throw error;
  }
};


export const registerUserService = async (body: {
  name: string;
  email: string;
  password: string;
}) => {
  const { name, email, password } = body;

  try {
    const existingUser = await UserModel.findOne({ email })
    if (existingUser) {
      throw new BadRequestException("Email already exists");
    }
    const user = new UserModel({
      name,
      email,
      password,
    });
    await user.save();

    const account = new AccountModel({
      userId: user._id,
      provider: ProviderEnum.EMAIL,
      providerId: email,
    })
    await account.save();

    const workspace = new WorkspaceModel({
      name: `My Workspace`,
      description: `Workspace created for ${user.name}`,
      owner: user._id,
    });
    await workspace.save();

    const ownerRole = await RoleModel.findOne({
      name: Roles.OWNER,
    });

    if (!ownerRole) {
      throw new NotFoundException("Owner role not found");
    }

    const member = new MemberModel({
      userId: user._id,
      workspaceId: workspace._id,
      role: ownerRole._id,
      joinedAt: new Date(),
    });
    await member.save();

    user.currentWorkspace = workspace._id as mongoose.Types.ObjectId;
    await user.save();

    return { userId: user._id, workspaceId: workspace._id }
  } catch (error) {
    throw error;
  }
};

export const verifyUserService = async({ email, password, provider = ProviderEnum.EMAIL }: {
  email: string;
  password: string;
  provider?: string;
}) => {
  const account = await AccountModel.findOne({
    providerId: email,
    provider,
  })
  if (!account) {
    throw new NotFoundException("Account not found");
  }

  const user = await UserModel.findById(account.userId);
  if (!user) {
    throw new NotFoundException("User not found");
  }
  const isPasswordValid = await user.comparePassword(password);
  if (!isPasswordValid) {
    throw new BadRequestException("Invalid password");
  }
  return user.omitPassword( );
}