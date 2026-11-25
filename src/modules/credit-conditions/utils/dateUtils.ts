
/**
 * Calcula los días comerciales entre dos fechas.
 * Utiliza el año comercial de 360 días y meses de 30 días.
 */
export function calculateDays360(startDate: Date, endDate: Date): number {
  const startYear = startDate.getFullYear();
  const startMonth = startDate.getMonth();
  const startDay = Math.min(startDate.getDate(), 30);

  const endYear = endDate.getFullYear();
  const endMonth = endDate.getMonth();
  const endDay = Math.min(endDate.getDate(), 30);

  return (
    (endYear - startYear) * 360 +
    (endMonth - startMonth) * 30 +
    (endDay - startDay)
  );
}

/**
 * Suma meses a una fecha sin desbordar el último día del mes.
 * Ejemplo: 31 de enero + 1 mes = 28 de febrero.
 */
export function addMonths(date: Date, months: number): Date {
  if (!Number.isInteger(months)) {
    throw new Error("La cantidad de meses debe ser un entero.");
  }

  const result = new Date(date.getTime());
  const originalDay = result.getDate();

  result.setDate(1);
  result.setMonth(result.getMonth() + months);

  const lastDay = new Date(
    result.getFullYear(),
    result.getMonth() + 1,
    0
  ).getDate();

  result.setDate(Math.min(originalDay, lastDay));

  return result;
}
