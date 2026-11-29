export const quiet =
  "rounded transition-colors duration-150 hover:text-fg no-underline";

export const base =
  "inline-flex cursor-pointer items-center justify-center gap-2 rounded-lg font-medium transition-[background-color,border-color,opacity,transform] duration-150 ease-out active:scale-[0.97] disabled:cursor-not-allowed";

export const button = `${base} bg-fg text-desk hover:opacity-85 disabled:opacity-75`;

export const outline = `${base} border border-line text-fg hover:border-dim`;

export const heading =
  "text-2xl font-semibold tracking-tight text-balance text-fg";

export const rise =
  "transition-[opacity,translate] duration-300 ease-out starting:translate-y-2 starting:opacity-0 motion-reduce:starting:translate-y-0";

export const link =
  "rounded font-medium text-fg underline-offset-4 hover:underline";
