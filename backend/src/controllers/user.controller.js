import * as userService from "../services/user.service.js";

export const getCurrentUser = async (req, res, next) => {
  try {
    const user = await userService.findOrCreateUser(req.authUser);

    res.status(200).json({
      success: true,
      message: "User profile retrieved successfully",
      data: user,
    });
  } catch (error) {
    next(error);
  }
};

export const updateCurrentUser = async (req, res, next) => {
  try {
    const allowedFields = ["fullName"];

    const updateData = {};

    for (const field of allowedFields) {
      if (req.body[field] !== undefined) {
        updateData[field] = req.body[field];
      }
    }

    if (Object.keys(updateData).length === 0) {
      return res.status(400).json({
        success: false,
        message: "No valid profile fields provided",
      });
    }

    const user = await userService.updateUserProfile(
      req.user.id,
      updateData
    );

    if (!user) {
      return res.status(404).json({
        success: false,
        message: "User profile not found. Fetch your profile first.",
      });
    }

    res.status(200).json({
      success: true,
      message: "Profile updated successfully",
      data: user,
    });
  } catch (error) {
    next(error);
  }
};

export const getGitHubConnection = async (req, res, next) => {
  try {
    const user = await userService.getUserProfile(req.user.id);

    if (!user) {
      return res.status(404).json({
        success: false,
        message: "User profile not found",
      });
    }

    res.status(200).json({
      success: true,
      data: {
        githubConnected: user.githubConnected,
        githubUsername: user.githubUsername,
      },
    });
  } catch (error) {
    next(error);
  }
};