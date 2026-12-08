export interface MailMessage {
  to: string;
  subject: string;
  text: string;
}

export interface Mailer {
  send(message: MailMessage): Promise<void>;
}

// Écrit chaque message sur la sortie standard au lieu de l'envoyer, hors du journal du serveur.
// Transport de développement : aucun serveur de messagerie n'est configuré.
export function consoleMailer(write: (text: string) => void = (text) => process.stdout.write(text)): Mailer {
  return {
    async send(message) {
      write(`[mail] to: ${message.to}\n[mail] subject: ${message.subject}\n${message.text}\n`);
    },
  };
}
