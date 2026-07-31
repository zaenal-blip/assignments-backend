import { Request, Response } from "express";
import { QccService } from "./qcc.service.js";

export class QccController {
  constructor(private qccService: QccService) {}

  getAllParticipants = async (req: Request, res: Response) => {
    try {
      const data = await this.qccService.getAllParticipants();
      res.status(200).json(data);
    } catch (error: any) {
      res.status(500).json({ success: false, message: error.message || "Failed to fetch participants" });
    }
  };

  scanParticipant = async (req: Request, res: Response) => {
    try {
      const { code } = req.body;
      if (!code) {
        return res.status(400).json({ success: false, message: "Code is required" });
      }
      
      const result = await this.qccService.scanParticipant(code);
      if (!result.success) {
        return res.status(404).json(result);
      }
      
      res.status(200).json(result);
    } catch (error: any) {
      res.status(500).json({ success: false, message: error.message || "Failed to scan participant" });
    }
  };
}
