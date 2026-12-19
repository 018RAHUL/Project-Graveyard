
import {
  findSimilar,
  previewSimilar,
} from "../services/similarity.service.js";

export async function similar(req, res, next) {
  try {
    const data = await findSimilar(
      req.user.id,
      req.params.projectId
    );

    if (!data) {
      return res.status(404).json({
        success: false,
        message: "Project not found",
      });
    }

    res.json({ success: true, data });
  } catch (error) {
    next(error);
  }
}

export async function preview(req, res, next) {
  try {
    const data = await previewSimilar(
      req.user.id,
      req.body.dna
    );

    res.json({
      success: true,
      data,
    });
  } catch (error) {
    next(error);
  }
}
