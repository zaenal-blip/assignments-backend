import { Router } from "express";
import { QccController } from "./qcc.controller.js";

export class QccRouter {
  private router: Router;

  constructor(private qccController: QccController) {
    this.router = Router();
    this.initializeRoutes();
  }

  private initializeRoutes() {
    this.router.get("/", this.qccController.getAllParticipants);
    this.router.post("/scan", this.qccController.scanParticipant);
  }

  public getRouter() {
    return this.router;
  }
}
