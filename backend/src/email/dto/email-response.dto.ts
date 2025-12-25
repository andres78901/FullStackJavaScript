/**
 * DTO de respuesta para el envío de email
 */
export class EmailResponseDto {
  messageId: string;
  accepted: string[];
  rejected: string[];
  pending: string[];
  response: string;

  constructor(
    messageId: string,
    accepted: string[],
    rejected: string[],
    pending: string[],
    response: string,
  ) {
    this.messageId = messageId;
    this.accepted = accepted;
    this.rejected = rejected;
    this.pending = pending;
    this.response = response;
  }
}
