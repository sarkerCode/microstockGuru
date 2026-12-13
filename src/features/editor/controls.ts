export type ParamSpec =
  | {
      kind: "range";
      key: string;
      label: string;
      min: number;
      max: number;
      step?: number;
      unit?: string;
    }
  | { kind: "color"; key: string; label: string }
  | {
      kind: "select";
      key: string;
      label: string;
      options: { value: string; label: string }[];
    }
  | { kind: "toggle"; key: string; label: string }
  | { kind: "seed"; key: string; label: string };

export type ControlKind = ParamSpec["kind"];

export function controlKind(spec: ParamSpec): ControlKind {
  return spec.kind;
}

export function defaultValue(spec: ParamSpec): string | number | boolean {
  switch (spec.kind) {
    case "range":
      return spec.min;
    case "color":
      return "#000000";
    case "select":
      return spec.options[0]?.value ?? "";
    case "toggle":
      return false;
    case "seed":
      return "amber-otter-42";
  }
}

export function coerce(
  spec: ParamSpec,
  raw: string | number | boolean,
): string | number | boolean {
  switch (spec.kind) {
    case "range": {
      const value = Number(raw);
      if (!Number.isFinite(value)) {
        throw new Error(`${spec.key} must be a number`);
      }
      return Math.min(spec.max, Math.max(spec.min, value));
    }
    case "color": {
      const value = String(raw);
      if (!/^#[0-9a-f]{6}$/i.test(value)) {
        throw new Error(`${spec.key} must be a hex color`);
      }
      return value;
    }
    case "select": {
      const value = String(raw);
      if (!spec.options.some((option) => option.value === value)) {
        throw new Error(`${spec.key} is not an option`);
      }
      return value;
    }
    case "toggle":
      return Boolean(raw);
    case "seed":
      return String(raw).slice(0, 128);
  }
}
