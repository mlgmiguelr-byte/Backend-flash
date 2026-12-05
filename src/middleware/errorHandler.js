import { problem } from '../utils/problem.js';

export function notFound(req, res) {
  return problem(res, 404, 'Rota não encontrada', `Não existe rota para ${req.method} ${req.originalUrl}.`);
}

export function errorHandler(error, req, res, next) {
  console.error(error);
  if (res.headersSent) return next(error);
  return problem(res, 500, 'Erro interno do servidor', 'Ocorreu um erro inesperado. Tente novamente mais tarde.');
}
