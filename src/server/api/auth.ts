import type { FastifyReply, FastifyRequest } from 'fastify';
import { registerAccount, type RegisterInput } from '../auth/accounts.js';

export const authHandlers = {
  async register(request: FastifyRequest<{ Body: RegisterInput }>, reply: FastifyReply) {
    const account = await registerAccount(request.body);
    return reply.status(201).send(account);
  },
};
