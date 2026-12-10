import { Router } from "express";
import multer from "multer";
import Task from "../models/Task.js";
import Map from "../models/wsUserMap.js";
import { getIO } from "../sockets/sockets.js";
import {
  deleteImage,
  isCloudinaryConfigured,
  uploadImage,
} from "../services/cloudinary.js";

const router = Router();
const upload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: 5 * 1024 * 1024 },
  fileFilter: (req, file, callback) => {
    if (!["image/jpeg", "image/png", "image/webp", "image/gif"].includes(file.mimetype)) {
      callback(new Error("Only JPEG, PNG, WebP, and GIF images are allowed."));
      return;
    }

    callback(null, true);
  },
});
const handleImageUpload = (req, res, next) => {
  upload.array("images", 5)(req, res, (error) => {
    if (!error) {
      next();
      return;
    }

    if (error instanceof multer.MulterError) {
      const status = error.code === "LIMIT_FILE_SIZE" ? 413 : 400;
      return res.status(status).json({ message: error.message });
    }

    return res.status(400).json({ message: error.message });
  });
};

const hasTaskAccess = async (task, userId) => {
  if (task.userId.toString() === userId.toString()) {
    return true;
  }
  if (!task.workspaceId) {
    return false;
  }
  return Boolean(
    await Map.exists({ workspaceId: task.workspaceId, userId })
  );
};

const emitTaskUpdate = (task, event) => {
  if (task.workspaceId) {
    getIO()
      .to(`workspace:${task.workspaceId}`)
      .emit(event, task);
  }
};

router.get("/", (req, res) => {
  return Map.find({ userId: req.user.userId })
    .distinct("workspaceId")
    .then((workspaceIds) =>
      Task.find({
        $or: [
          { userId: req.user.userId, workspaceId: { $exists: false } },
          { workspaceId: { $in: workspaceIds } },
        ],
      })
    )
    .then((result) => res.json(result))
    .catch((error) => {
      console.error("Unable to load tasks:", error);
      return res.status(500).json({ message: "Unable to load tasks." });
    });
});

router.get("/:id", async (req, res) => {
  try {
    const task = await Task.findById(req.params.id);
    if (!task) {
      return res.status(404).json({ message: "Task not found." });
    }
    if (!(await hasTaskAccess(task, req.user.userId))) {
      return res.status(403).json({ message: "Task access denied." });
    }
    return res.json(task);
  } catch (error) {
    console.error("Unable to load task:", error);
    return res.status(400).json({ message: "Unable to load task." });
  }
});

router.post("/:id/attachments", handleImageUpload, async (req, res) => {
  if (!isCloudinaryConfigured()) {
    return res
      .status(503)
      .json({ message: "Image uploads are not configured on the server." });
  }

  if (!req.files?.length) {
    return res.status(400).json({ message: "Select at least one image." });
  }

  let uploadedImages = [];

  try {
    const task = await Task.findById(req.params.id);

    if (!task) {
      return res.status(404).json({ message: "Task not found." });
    }
    if (!(await hasTaskAccess(task, req.user.userId))) {
      return res.status(403).json({ message: "Task access denied." });
    }

    for (const file of req.files) {
      const result = await uploadImage(
        file.buffer,
        `pulseworks/tasks/${task._id}`
      );
      uploadedImages.push({
        url: result.secure_url,
        publicId: result.public_id,
        originalName: file.originalname,
      });
    }

    task.attachments.push(...uploadedImages);
    await task.save();
    emitTaskUpdate(task, "workspace:task-updated");

    return res.status(201).json({
      message: "Images uploaded successfully.",
      task,
    });
  } catch (error) {
    await Promise.all(
      uploadedImages.map(({ publicId }) =>
        deleteImage(publicId).catch((cleanupError) => {
          console.error("Unable to clean up uploaded image:", cleanupError);
        })
      )
    );

    console.error("Unable to upload task images:", error);
    return res.status(500).json({ message: "Unable to upload images." });
  }
});

router.post("/", (req, res) => {
  const { title, description = "", status = "todo", owner } = req.body ?? {};

  return Task.create({ title, description, status, owner, userId: req.user.userId })
    .then((task) => res.status(201).json(task))
    .catch((error) =>
      res.status(400).json({
        message: error.message || "Unable to create task.",
      })
    );
});

router.delete("/:id", async (req, res) => {
  try {
    const task = await Task.findById(req.params.id);
    if (!task) {
      return res.status(404).json({ message: "Task not found." });
    }
    if (!(await hasTaskAccess(task, req.user.userId))) {
      return res.status(403).json({ message: "Task access denied." });
    }

    await task.deleteOne();
    emitTaskUpdate(task, "workspace:task-deleted");
    return res.json({
      message: "Task deleted successfully.",
      id: task._id.toString(),
    });
  } catch (error) {
    console.error("Unable to delete task:", error);
    return res.status(400).json({ message: "Unable to delete task." });
  }
});

router.put("/:id", async (req, res) => {
  try {
    const task = await Task.findById(req.params.id);
    if (!task) {
      return res.status(404).json({ message: "Task not found." });
    }
    if (!(await hasTaskAccess(task, req.user.userId))) {
      return res.status(403).json({ message: "Task access denied." });
    }

    for (const field of ["title", "description", "status", "owner"]) {
      if (req.body?.[field] !== undefined) {
        task[field] = req.body[field];
      }
    }
    await task.save();
    emitTaskUpdate(task, "workspace:task-updated");
    return res.json({
      message: "Task updated successfully.",
      task,
    });
  } catch (error) {
    console.error("Unable to update task:", error);
    return res.status(400).json({
      message: error.message || "Unable to update task.",
    });
  }
});

export default router;
