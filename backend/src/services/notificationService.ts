import { Notification, NotificationType } from '../models/Notification';
import { logger } from '../config/logger';
import { Types } from 'mongoose';

interface CreateNotificationParams {
  recipientId: string;
  senderId?: string;
  type: NotificationType;
  title: string;
  message: string;
  link?: string;
}

export const createNotification = async (params: CreateNotificationParams) => {
  try {
    const notification = await Notification.create({
      recipient: new Types.ObjectId(params.recipientId),
      sender: params.senderId ? new Types.ObjectId(params.senderId) : null,
      type: params.type,
      title: params.title,
      message: params.message,
      link: params.link || '',
    });
    return notification;
  } catch (error) {
    logger.error('Failed to create notification:', error);
    return null;
  }
};

export const notifyBugAssigned = async (bugTitle: string, assigneeId: string, assignerId: string, bugId: string) => {
  return createNotification({
    recipientId: assigneeId,
    senderId: assignerId,
    type: 'bug_assigned',
    title: 'Bug Assigned to You',
    message: `You have been assigned to bug: "${bugTitle}"`,
    link: `/bugs/${bugId}`,
  });
};

export const notifyBugUpdated = async (bugTitle: string, recipientId: string, updaterId: string, bugId: string) => {
  return createNotification({
    recipientId,
    senderId: updaterId,
    type: 'bug_updated',
    title: 'Bug Updated',
    message: `Bug "${bugTitle}" has been updated`,
    link: `/bugs/${bugId}`,
  });
};

export const notifyBugCommented = async (bugTitle: string, recipientId: string, commenterId: string, bugId: string) => {
  return createNotification({
    recipientId,
    senderId: commenterId,
    type: 'bug_commented',
    title: 'New Comment',
    message: `New comment on bug: "${bugTitle}"`,
    link: `/bugs/${bugId}`,
  });
};

export const notifyProjectInvite = async (projectName: string, recipientId: string, inviterId: string, projectId: string) => {
  return createNotification({
    recipientId,
    senderId: inviterId,
    type: 'project_invited',
    title: 'Project Invitation',
    message: `You have been invited to project: "${projectName}"`,
    link: `/projects/${projectId}`,
  });
};
