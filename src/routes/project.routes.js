import { Router } from "express";
import {
  addMembersToProject,
  createProject,
  deleteMember,
  deleteProject,
  getProjectById,
  getProjectMembers,
  getProjects,
  updateMemberRole,
  updateProject,
} from "../controller/project.controllers.js";
import {
  createTask,
  deleteTask,
  getTaskById,
  getTasks,
  updateTask,
} from "../controller/task.controller.js";
import {
  addMembertoProjectValidator,
  createProjectValidator,
  createTaskValidator,
  updateProjectValidator,
  updateTaskValidator,
} from "../validators/index.js";
import {
  validateProjectPermission,
  verifyJWT,
} from "../middlewares/auth.middlewares.js";
import { validate } from "../middlewares/validators.middlewares.js";
import { UserRolesEnum } from "../utils/constants.js";

const router = Router();

const projectAdmins = [UserRolesEnum.ADMIN, UserRolesEnum.PROJECT_ADMIN];
const projectMembers = [...projectAdmins, UserRolesEnum.MEMBER];

router.use(verifyJWT);

router
  .route("/")
  .get(getProjects)
  .post(createProjectValidator(), validate, createProject);

router
  .route("/:projectId")
  .get(validateProjectPermission(projectMembers), getProjectById)
  .patch(
    validateProjectPermission(projectAdmins),
    updateProjectValidator(),
    validate,
    updateProject,
  )
  .delete(validateProjectPermission(projectAdmins), deleteProject);

router
  .route("/:projectId/members")
  .get(validateProjectPermission(projectMembers), getProjectMembers)
  .post(
    validateProjectPermission(projectAdmins),
    addMembertoProjectValidator(),
    validate,
    addMembersToProject,
  );

router
  .route("/:projectId/members/:userId/role")
  .patch(validateProjectPermission(projectAdmins), updateMemberRole);

router
  .route("/:projectId/members/:userId")
  .delete(validateProjectPermission(projectAdmins), deleteMember);

router
  .route("/:projectId/tasks")
  .get(validateProjectPermission(projectMembers), getTasks)
  .post(
    validateProjectPermission(projectAdmins),
    createTaskValidator(),
    validate,
    createTask,
  );

router
  .route("/:projectId/tasks/:taskId")
  .get(validateProjectPermission(projectMembers), getTaskById)
  .patch(
    validateProjectPermission(projectMembers),
    updateTaskValidator(),
    validate,
    updateTask,
  )
  .delete(validateProjectPermission(projectAdmins), deleteTask);

export default router;
