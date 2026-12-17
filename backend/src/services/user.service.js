import User from "../models/User.js";

export const findOrCreateUser = async (authUser) => {
  const metadata = authUser.user_metadata || {};
  const appMetadata = authUser.app_metadata || {};

  const providers = appMetadata.providers || [];
  const githubConnected =
    appMetadata.provider === "github" ||
    providers.includes("github");

  const userData = {
    email: authUser.email || "",
    fullName:
      metadata.full_name ||
      metadata.name ||
      "",
    githubUsername:
      metadata.user_name ||
      metadata.preferred_username ||
      null,
    githubConnected,
  };

  const user = await User.findOneAndUpdate(
    { supabaseId: authUser.id },
    {
      $set: userData,
      $setOnInsert: { supabaseId: authUser.id },
    },
    {
      new: true,
      upsert: true,
      runValidators: true,
      setDefaultsOnInsert: true,
    }
  );

  return user;
};

export const getUserProfile = async (supabaseId) => {
  return User.findOne({ supabaseId });
};

export const updateUserProfile = async (supabaseId, updateData) => {
  return User.findOneAndUpdate(
    { supabaseId },
    { $set: updateData },
    {
      new: true,
      runValidators: true,
    }
  );
};