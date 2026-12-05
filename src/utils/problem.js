export function problem(res, status, title, detail, type = 'about:blank') {
  return res.status(status).type('application/problem+json').json({
    type,
    title,
    status,
    detail,
    instance: res.req.originalUrl,
  });
}
