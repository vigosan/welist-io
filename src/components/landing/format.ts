export function formatter(lang: string) {
  const number = new Intl.NumberFormat(lang, {
    useGrouping: "always",
  } as unknown as Intl.NumberFormatOptions);
  return {
    number: (n: number) => number.format(n),
    month: (date: string) =>
      new Date(date).toLocaleDateString(lang, {
        month: "short",
        timeZone: "UTC",
      }),
    day: (date: string) =>
      new Date(date).toLocaleDateString(lang, {
        day: "numeric",
        month: "long",
        timeZone: "UTC",
      }),
  };
}

export type Format = ReturnType<typeof formatter>;
