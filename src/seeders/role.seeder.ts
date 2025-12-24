import "dotenv/config";
import mongoose from "mongoose";
import connectDatabase from "../config/database.config";
import RoleModel from "../model/role-permission.model";
import { RolePermissions } from "../util/role-permission";

const seedRoles = async () => {
  console.log("Seeding roles started...");

  try {
    await connectDatabase();

    console.log("Clearing existing roles...");
    await RoleModel.deleteMany({});

    // Use Promise.all for parallel execution
    const rolePromises = Object.entries(RolePermissions).map(async ([roleName, permissions]) => {
      const existingRole = await RoleModel.findOne({ name: roleName });
      
      if (!existingRole) {
        await RoleModel.create({
          name: roleName,
          permissions: permissions,
        });
        console.log(`✓ Role ${roleName} added with permissions.`);
        return { role: roleName, status: 'created' };
      } else {
        console.log(`→ Role ${roleName} already exists.`);
        return { role: roleName, status: 'exists' };
      }
    });

    const results = await Promise.all(rolePromises);
    const createdCount = results.filter(r => r.status === 'created').length;
    
    console.log(`Seeding completed! Created ${createdCount} new roles.`);
    
  } catch (error) {
    console.error("Error during seeding:", error);
  } finally {
    await mongoose.connection.close();
    console.log("Database connection closed.");
    process.exit(0);
  }
};

seedRoles().catch((error) => {
  console.error("Error running seed script:", error);
  process.exit(1);
});