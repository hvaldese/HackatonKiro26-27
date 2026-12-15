// Deducción por donativos a entidades de la Ley 49/2002.
// Personas físicas: art. 19 (IRPF). Entidades: art. 20 (Impuesto sobre Sociedades).
// Cuando cambie la ley solo hay que tocar NORMATIVA.

export const NORMATIVA = {
  desde: 2024,
  fuente: 'Artículo 19 de la Ley 49/2002, en la redacción del Real Decreto-ley 6/2023',
  tramoInicial: 25_000, // 250 €
  tipoInicial: 80,
  tipoResto: 40,
  tipoRestoRecurrente: 45,
  limiteBaseLiquidable: 10, // % (art. 69.1 de la Ley del IRPF)
  sociedades: 40,
  sociedadesRecurrente: 50,
};

/**
 * Es recurrente quien donó a la misma entidad en los dos ejercicios anteriores
 * y ni este año ni el anterior bajó el importe respecto del año previo.
 */
export function esRecurrente(totales, ejercicio) {
  const actual = totales[ejercicio] ?? 0;
  const anterior = totales[ejercicio - 1] ?? 0;
  const previo = totales[ejercicio - 2] ?? 0;
  return previo > 0 && anterior >= previo && actual >= anterior;
}

/** Importe mínimo de este ejercicio para ser recurrente, o null si ya no es posible. */
export function minimoParaRecurrencia(totales, ejercicio) {
  const anterior = totales[ejercicio - 1] ?? 0;
  const previo = totales[ejercicio - 2] ?? 0;
  return previo > 0 && anterior >= previo ? anterior : null;
}

export function calcularDeduccionIRPF({ importe, recurrente = false, baseLiquidable = null, ejercicio }) {
  if (ejercicio < NORMATIVA.desde) {
    throw new RangeError(`El simulador aplica la normativa vigente desde ${NORMATIVA.desde}.`);
  }
  const limite = baseLiquidable == null
    ? null
    : Math.floor((baseLiquidable * NORMATIVA.limiteBaseLiquidable) / 100);
  const base = limite == null ? importe : Math.min(importe, limite);

  const tramo1 = Math.min(base, NORMATIVA.tramoInicial);
  const tramo2 = base - tramo1;
  const tipo2 = recurrente ? NORMATIVA.tipoRestoRecurrente : NORMATIVA.tipoResto;
  const deduccion1 = Math.round((tramo1 * NORMATIVA.tipoInicial) / 100);
  const deduccion2 = Math.round((tramo2 * tipo2) / 100);
  const deduccion = deduccion1 + deduccion2;

  return {
    importe,
    base,
    limite,
    excedeLimite: importe > base,
    tramos: [
      { base: tramo1, tipo: NORMATIVA.tipoInicial, deduccion: deduccion1 },
      { base: tramo2, tipo: tipo2, deduccion: deduccion2 },
    ],
    deduccion,
    costeReal: importe - deduccion,
  };
}

/**
 * Porcentaje que pide el modelo 182. En el IRPF es el de la parte que supera
 * los 250 €; si no se superan, el del primer tramo.
 */
export function porcentajeModelo182(tipoDonante, total, recurrente) {
  if (tipoDonante === 'juridica') {
    return recurrente ? NORMATIVA.sociedadesRecurrente : NORMATIVA.sociedades;
  }
  if (total <= NORMATIVA.tramoInicial) return NORMATIVA.tipoInicial;
  return recurrente ? NORMATIVA.tipoRestoRecurrente : NORMATIVA.tipoResto;
}
