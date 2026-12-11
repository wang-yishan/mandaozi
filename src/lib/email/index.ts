export { ConsoleEmailSender } from "./console-email-sender";
export type {
  CreateEmailSenderConfig,
  EmailProvider,
} from "./create-email-sender";
export {
  createEmailSender,
  getEmailSender,
  resetEmailSenderForTests,
} from "./create-email-sender";
export type { EmailSender } from "./email-sender";
export type { ResendEmailSenderConfig } from "./resend-email-sender";
export { ResendEmailSender } from "./resend-email-sender";
export type {
  EmailAttachment,
  EmailMessage,
  EmailRecipient,
  EmailSendFailure,
  EmailSendOptions,
  EmailSendResult,
  EmailSendSuccess,
  EmailTag,
  EmailTemplate,
} from "./types";
