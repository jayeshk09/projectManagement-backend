import { body } from "express-validator";
import {
  AvailableTaskStatuses,
  AvailableUserRole,
} from "../utils/constants.js";

const userRegisterValidator = () => {
  return [
    body("email")
      .trim()
      .notEmpty()
      .withMessage("Email is required")
      .isEmail()
      .withMessage("Email is invalid"),

    body("username")
      .trim()
      .notEmpty()
      .withMessage("Username is required")
      .isLowercase()
      .withMessage("Username must be in lowercase")
      .isLength({ min: 3 })
      .withMessage("Username must be at least 3 characters long"),

    body("password")
      .trim()
      .notEmpty()
      .withMessage("Password is required")
      .isLength({ min: 6 })
      .withMessage("Password must be at least 6 characters long"),

    body("fullName").optional().trim(),
  ];
};

const userLoginValidator = () => {
  return [
    body("email").optional().isEmail().withMessage("Email is invalid"),

    body("password").notEmpty().withMessage("Password is required"),
  ];
};

const userChangeCurrentPassword = () => {
  return [
    body("oldPassword").notEmpty().withMessage("Old password is required"),

    body("newPassword").notEmpty().withMessage("New password is required"),
  ];
};

const userForgotPasswordValidator = () => {
  return [
    body("email")
      .trim()
      .notEmpty()
      .withMessage("Email is required")
      .isEmail()
      .withMessage("Email is invalid"),
  ];
};

const userResetForgotPasswordValidator = () => {
  return [
    body("newPassword")
      .trim()
      .notEmpty()
      .withMessage("New password is required"),
  ];
};

const createProjectValidator = () => {
  return [
    body("name").notEmpty().withMessage("Name is required"),
    body("description").optional(),
  ];
};

const updateProjectValidator = () => {
  return [
    body("name").optional().notEmpty().withMessage("Name cannot be empty"),
    body("description").optional(),
  ];
};

const addMembertoProjectValidator = () => {
  return [
    body("email")
      .trim()
      .notEmpty()
      .withMessage("email required")
      .isEmail()
      .withMessage("email is invalid"),

    body("role")
      .notEmpty()
      .withMessage("role is required")
      .isIn(AvailableUserRole)
      .withMessage("role is invalid"),
  ];
};

const createTaskValidator = () => {
  return [
    body("title").trim().notEmpty().withMessage("Title is required"),
    body("description").optional().trim(),
    body("assignedTo")
      .notEmpty()
      .withMessage("Assigned user is required")
      .isMongoId()
      .withMessage("Assigned user id is invalid"),
    body("status")
      .optional()
      .isIn(AvailableTaskStatuses)
      .withMessage("Task status is invalid"),
    body("attachments")
      .optional()
      .isArray()
      .withMessage("Attachments must be an array"),
  ];
};

const updateTaskValidator = () => {
  return [
    body("title")
      .optional()
      .trim()
      .notEmpty()
      .withMessage("Title cannot be empty"),
    body("description").optional().trim(),
    body("assignedTo")
      .optional()
      .isMongoId()
      .withMessage("Assigned user id is invalid"),
    body("status")
      .optional()
      .isIn(AvailableTaskStatuses)
      .withMessage("Task status is invalid"),
    body("attachments")
      .optional()
      .isArray()
      .withMessage("Attachments must be an array"),
  ];
};

export {
  userRegisterValidator,
  userLoginValidator,
  userChangeCurrentPassword,
  userForgotPasswordValidator,
  userResetForgotPasswordValidator,
  createProjectValidator,
  updateProjectValidator,
  addMembertoProjectValidator,
  createTaskValidator,
  updateTaskValidator,
};
