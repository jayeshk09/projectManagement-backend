import mongoose from "mongoose";
import { Task } from "../models/task.models.js";
import { Project } from "../models/project.models.js";
import { ProjectMember } from "../models/projectmember.models.js";
import { ApiError } from "../utils/api-error.js";
import { ApiResponse } from "../utils/api-response.js";
import { asyncHandler } from "../utils/async-handler.js";
import { AvailableTaskStatuses, UserRolesEnum } from "../utils/constants.js";

const userSummaryPipeline = [
  {
    $project: {
      _id: 1,
      username: 1,
      fullName: 1,
      email: 1,
      avatar: 1,
    },
  },
];

const ensureValidObjectId = (id, name) => {
  if (!mongoose.isValidObjectId(id)) {
    throw new ApiError(400, `Invalid ${name}`);
  }
};

const ensureProjectExists = async (projectId) => {
  const project = await Project.findById(projectId);
  if (!project) {
    throw new ApiError(404, "Project not found");
  }
  return project;
};

const ensureProjectMember = async (
  projectId,
  userId,
  message = "Assigned user is not a project member",
) => {
  const projectMember = await ProjectMember.findOne({
    project: new mongoose.Types.ObjectId(projectId),
    user: new mongoose.Types.ObjectId(userId),
  });

  if (!projectMember) {
    throw new ApiError(400, message);
  }

  return projectMember;
};

const findTaskInProject = async (projectId, taskId) => {
  ensureValidObjectId(taskId, "task id");

  const task = await Task.findOne({
    _id: new mongoose.Types.ObjectId(taskId),
    project: new mongoose.Types.ObjectId(projectId),
  });

  if (!task) {
    throw new ApiError(404, "Task not found");
  }

  return task;
};

const getTasks = asyncHandler(async (req, res) => {
  const { projectId } = req.params;
  const { status, assignedTo } = req.query;

  ensureValidObjectId(projectId, "project id");
  await ensureProjectExists(projectId);

  const matchStage = {
    project: new mongoose.Types.ObjectId(projectId),
  };

  if (status) {
    if (!AvailableTaskStatuses.includes(status)) {
      throw new ApiError(400, "Invalid task status");
    }
    matchStage.status = status;
  }

  if (assignedTo) {
    ensureValidObjectId(assignedTo, "assigned user id");
    await ensureProjectMember(projectId, assignedTo);
    matchStage.assignedTo = new mongoose.Types.ObjectId(assignedTo);
  }

  const tasks = await Task.aggregate([
    { $match: matchStage },
    { $sort: { createdAt: -1 } },
    {
      $lookup: {
        from: "users",
        localField: "assignedTo",
        foreignField: "_id",
        as: "assignedTo",
        pipeline: userSummaryPipeline,
      },
    },
    {
      $lookup: {
        from: "users",
        localField: "assignedBy",
        foreignField: "_id",
        as: "assignedBy",
        pipeline: userSummaryPipeline,
      },
    },
    {
      $addFields: {
        assignedTo: { $arrayElemAt: ["$assignedTo", 0] },
        assignedBy: { $arrayElemAt: ["$assignedBy", 0] },
      },
    },
  ]);

  return res
    .status(200)
    .json(new ApiResponse(200, tasks, "Tasks fetched successfully"));
});

const getTaskById = asyncHandler(async (req, res) => {
  const { projectId, taskId } = req.params;

  ensureValidObjectId(projectId, "project id");
  await ensureProjectExists(projectId);

  const task = await findTaskInProject(projectId, taskId);
  await task.populate("assignedTo", "username fullName email avatar");
  await task.populate("assignedBy", "username fullName email avatar");

  return res
    .status(200)
    .json(new ApiResponse(200, task, "Task fetched successfully"));
});

const createTask = asyncHandler(async (req, res) => {
  const { projectId } = req.params;
  const { title, description, assignedTo, status, attachments = [] } = req.body;

  ensureValidObjectId(projectId, "project id");
  ensureValidObjectId(assignedTo, "assigned user id");

  await ensureProjectExists(projectId);
  await ensureProjectMember(projectId, assignedTo);

  if (status && !AvailableTaskStatuses.includes(status)) {
    throw new ApiError(400, "Invalid task status");
  }

  const task = await Task.create({
    title,
    description,
    project: new mongoose.Types.ObjectId(projectId),
    assignedTo: new mongoose.Types.ObjectId(assignedTo),
    assignedBy: new mongoose.Types.ObjectId(req.user._id),
    status,
    attachments,
  });

  return res
    .status(201)
    .json(new ApiResponse(201, task, "Task created successfully"));
});

const updateTask = asyncHandler(async (req, res) => {
  const { projectId, taskId } = req.params;
  const { title, description, assignedTo, status, attachments } = req.body;

  ensureValidObjectId(projectId, "project id");
  await ensureProjectExists(projectId);
  const existingTask = await findTaskInProject(projectId, taskId);

  const canManageTasks = [
    UserRolesEnum.ADMIN,
    UserRolesEnum.PROJECT_ADMIN,
  ].includes(req.projectMember?.role);

  if (!canManageTasks) {
    const isAssignedUser = existingTask.assignedTo.equals(req.user._id);
    const requestedFields = Object.keys(req.body);
    const onlyStatusUpdate =
      requestedFields.length > 0 &&
      requestedFields.every((field) => field === "status");

    if (!isAssignedUser || !onlyStatusUpdate) {
      throw new ApiError(
        403,
        "Members can only update the status of tasks assigned to them",
      );
    }
  }

  const updatePayload = {};

  if (title !== undefined) updatePayload.title = title;
  if (description !== undefined) updatePayload.description = description;
  if (attachments !== undefined) updatePayload.attachments = attachments;

  if (status !== undefined) {
    if (!AvailableTaskStatuses.includes(status)) {
      throw new ApiError(400, "Invalid task status");
    }
    updatePayload.status = status;
  }

  if (assignedTo !== undefined) {
    ensureValidObjectId(assignedTo, "assigned user id");
    await ensureProjectMember(projectId, assignedTo);
    updatePayload.assignedTo = new mongoose.Types.ObjectId(assignedTo);
  }

  const task = await Task.findByIdAndUpdate(taskId, updatePayload, {
    new: true,
    runValidators: true,
  });

  return res
    .status(200)
    .json(new ApiResponse(200, task, "Task updated successfully"));
});

const deleteTask = asyncHandler(async (req, res) => {
  const { projectId, taskId } = req.params;

  ensureValidObjectId(projectId, "project id");
  await ensureProjectExists(projectId);
  await findTaskInProject(projectId, taskId);

  const task = await Task.findByIdAndDelete(taskId);

  return res
    .status(200)
    .json(new ApiResponse(200, task, "Task deleted successfully"));
});

export { createTask, deleteTask, getTaskById, getTasks, updateTask };
