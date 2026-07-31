import { PrismaClient } from "@prisma/client";

export class QccService {
  constructor(private prisma: PrismaClient) {}

  async getAllParticipants() {
    const participants = await this.prisma.qccParticipant.findMany({
      orderBy: { id: 'asc' }
    });

    const total = participants.length;
    const checkedIn = participants.filter((p: any) => p.status === 'Checked In').length;
    const waiting = total - checkedIn;

    return {
      stats: { total, checkedIn, waiting },
      participants
    };
  }

  async scanParticipant(code: string) {
    const participant = await this.prisma.qccParticipant.findUnique({
      where: { code }
    });

    if (!participant) {
      return { success: false, status: 'NOT_FOUND', message: 'Participant not found' };
    }

    if (participant.status === 'Checked In') {
      return { success: true, status: 'ALREADY_CHECKED_IN', participant };
    }

    const updatedParticipant = await this.prisma.qccParticipant.update({
      where: { id: participant.id },
      data: {
        status: 'Checked In',
        checkInTime: new Date()
      }
    });

    return { success: true, status: 'SUCCESS', participant: updatedParticipant };
  }
}
