import { formatClassShareMessage, formatTaskShareMessage } from '../logic/shareFormatter';

/**
 * Servicio para compartir clases y tareas a otras apps.
 */
export class ShareService {
  constructor(provider) {
    this.provider = provider;
  }

  async shareClass(cls) {
    try {
      return await this.provider.share(formatClassShareMessage(cls));
    } catch {
      return false;
    }
  }

  async shareTask(task, subjectName) {
    try {
      return await this.provider.share(formatTaskShareMessage(task, subjectName));
    } catch {
      return false;
    }
  }
}
