import express from "express";
import cors from "cors";
import path from "path";
import { prisma } from "./lib/prisma.js";
import { ApiError } from "./utils/api-error.js";
import { authenticate } from "./middleware/auth.middleware.js";

// Import New Modules
import { AuthService } from "./modules/auth/auth.service.js";
import { AuthController } from "./modules/auth/auth.controller.js";
import { AuthRouter } from "./modules/auth/auth.router.js";

import { EventService } from "./modules/event/event.service.js";
import { EventController } from "./modules/event/event.controller.js";
import { EventRouter } from "./modules/event/event.router.js";

import { ProjectService } from "./modules/project/project.service.js";
import { ProjectController } from "./modules/project/project.controller.js";
import { ProjectRouter } from "./modules/project/project.router.js";

import { UserService } from "./modules/user/user.service.js";
import { UserController } from "./modules/user/user.controller.js";
import { UserRouter } from "./modules/user/user.router.js";

import { TaskService } from "./modules/task/task.service.js";
import { TaskController } from "./modules/task/task.controller.js";
import { TaskRouter } from "./modules/task/task.router.js";

import { RegularJobService } from "./modules/regular-job/regular-job.service.js";
import { RegularJobController } from "./modules/regular-job/regular-job.controller.js";
import { RegularJobRouter } from "./modules/regular-job/regular-job.router.js";
import { NotificationService } from "./modules/notification/notification.service.js";
import { NotificationController } from "./modules/notification/notification.controller.js";
import { NotificationRouter } from "./modules/notification/notification.router.js";

import { PersonalJobController } from "./modules/task/personal-job.controller.js";

import { HoshinService } from "./modules/hoshin/hoshin.service.js";
import { HoshinController } from "./modules/hoshin/hoshin.controller.js";
import { HoshinRouter } from "./modules/hoshin/hoshin.router.js";

import { QccService } from "./modules/qcc/qcc.service.js";
import { QccController } from "./modules/qcc/qcc.controller.js";
import { QccRouter } from "./modules/qcc/qcc.router.js";
const PORT = process.env.PORT || 8000;

export class App {
  app: express.Express;

  constructor() {
    this.app = express();
    this.configure();
    this.registerModules();
    this.handleError();
  }

  private configure = () => {
    // 1. Manual CORS Handling (More robust for Vercel/Serverless)
    this.app.use((req, res, next) => {
      const origin = req.headers.origin;
      const allowedOrigins = [
        "https://assignment-tps.tmmin.online",
        "http://localhost:5173",
        process.env.FRONTEND_URL,
        process.env.BASE_URL_FE
      ].filter(Boolean).map(o => o?.replace(/\/$/, ""));

      if (origin && allowedOrigins.includes(origin.replace(/\/$/, ""))) {
        res.setHeader("Access-Control-Allow-Origin", origin);
        res.setHeader("Access-Control-Allow-Credentials", "true");
      }
      
      res.setHeader("Access-Control-Allow-Methods", "GET,OPTIONS,PATCH,DELETE,POST,PUT");
      res.setHeader("Access-Control-Allow-Headers", "X-CSRF-Token, X-Requested-With, Accept, Accept-Version, Content-Length, Content-MD5, Content-Type, Date, X-Api-Version, Authorization");

      // Handle Preflight
      if (req.method === "OPTIONS") {
        res.status(200).end();
        return;
      }
      next();
    });
    
    this.app.use(express.json({ limit: "50mb" }));
    this.app.use(express.urlencoded({ extended: true, limit: "50mb" }));
    
    this.app.use((req, res, next) => {
      console.log(`[${new Date().toISOString()}] ${req.method} ${req.url} - Origin: ${req.headers.origin}`);
      next();
    });

    this.app.use("/uploads", express.static(path.join(process.cwd(), "uploads")));
  };

  private registerModules = () => {
    const prismaClient = prisma;

    // Services
    const authService = new AuthService(prismaClient);
    const eventService = new EventService(prismaClient);
    const projectService = new ProjectService(prismaClient);
    const taskService = new TaskService(prismaClient);
    const regularJobService = new RegularJobService(prismaClient);
    const notificationService = new NotificationService(prismaClient);
    const hoshinService = new HoshinService(prismaClient);
    const qccService = new QccService(prismaClient);

    // Controllers
    const authController = new AuthController(authService);
    const eventController = new EventController(eventService);
    const projectController = new ProjectController(projectService);
    const taskController = new TaskController(taskService);
    const regularJobController = new RegularJobController(regularJobService);
    const notificationController = new NotificationController(notificationService);
    const personalJobController = new PersonalJobController(taskService);
    const hoshinController = new HoshinController(hoshinService);
    const qccController = new QccController(qccService);

    const userService = new UserService(prismaClient);
    const userController = new UserController(userService);
    const userRouter = new UserRouter(userController);

    // Routers
    const authRouter = new AuthRouter(authController);
    const eventRouter = new EventRouter(eventController);
    const projectRouter = new ProjectRouter(projectController);
    const taskRouter = new TaskRouter(taskController);
    const regularJobRouter = new RegularJobRouter(regularJobController);
    const notificationRouter = new NotificationRouter(notificationController);
    const hoshinRouter = new HoshinRouter(hoshinController);
    const qccRouter = new QccRouter(qccController);

    // Manual Personal Job Router Setup (Simplification)
    const personalJobRouter = express.Router();
    personalJobRouter.use(authenticate);
    personalJobRouter.get("/", (req, res) => personalJobController.getPersonalJobs(req as any, res));
    personalJobRouter.post("/", (req, res) => personalJobController.createPersonalJob(req as any, res));
    personalJobRouter.put("/:id", (req, res) => personalJobController.updatePersonalJob(req as any, res));
    personalJobRouter.delete("/:id", (req, res) => personalJobController.deletePersonalJob(req as any, res));

    // Mounting
    this.app.get("/", (req, res) => res.json({ message: "API is running" }));
    this.app.use("/auth", authRouter.getRouter());
    this.app.use("/events", eventRouter.getRouter());
    this.app.use("/projects", projectRouter.getRouter());
    this.app.use("/tasks", taskRouter.getRouter());
    this.app.use("/regular-jobs", regularJobRouter.getRouter());
    this.app.use("/notifications", notificationRouter.getRouter());
    this.app.use("/users", userRouter.getRouter());
    this.app.use("/personal-jobs", personalJobRouter);
    this.app.use("/hoshin", hoshinRouter.getRouter());
    this.app.use("/qcc", qccRouter.getRouter());
  };

  private handleError = () => {
    this.app.use(
      (
        err: ApiError,
        req: express.Request,
        res: express.Response,
        next: express.NextFunction,
      ) => {
        console.error("[Global Error Handler]", err);
        const message = err.message || "Something went wrong!";
        const status = err.status || 500;
        res.status(status).send({ message });
      },
    );

    this.app.use((req: express.Request, res: express.Response) => {
      res.status(404).send({ message: "Route not found" });
    });
  };

  start() {
    this.app.listen(PORT, () => {
      console.log(`Server running on port : ${PORT}`);
    });
  }
}

// Create instance for Vercel/Serverless
const appInstance = new App();
const app = appInstance.app;
export default app;
