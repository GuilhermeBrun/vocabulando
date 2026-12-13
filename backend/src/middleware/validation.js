export function validateQuantity(req, res, next) {
  const { quantidade } = req.query;

  if (
    typeof quantidade !== 'string' ||
    !/^\d+$/.test(quantidade) ||
    Number(quantidade) < 2 ||
    Number(quantidade) > 10
  ) {
    res.status(400).json({
      error: 'O parâmetro quantidade deve ser um número inteiro entre 2 e 10.',
    });
    return;
  }

  req.quantidade = Number(quantidade);
  next();
}
