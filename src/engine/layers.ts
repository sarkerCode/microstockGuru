export type BlendMode = "normal" | "multiply" | "screen" | "overlay";
export type LayerKind = "motif" | "stripe" | "grid" | "texture" | "text";

export type Layer = {
  id: string;
  name: string;
  kind: LayerKind;
  visible: boolean;
  locked: boolean;
  opacity: number;
  blend: BlendMode;
  params: Record<string, unknown>;
};

export function createLayer(partial: Partial<Layer> & { id: string }): Layer {
  return {
    name: partial.id,
    kind: "motif",
    visible: true,
    locked: false,
    opacity: 1,
    blend: "normal",
    params: {},
    ...partial,
  };
}

export function moveLayer(
  layers: Layer[],
  id: string,
  direction: -1 | 1,
): Layer[] {
  const index = layers.findIndex((layer) => layer.id === id);
  const target = index + direction;
  if (index < 0 || target < 0 || target >= layers.length) return layers;

  const copy = [...layers];
  [copy[index], copy[target]] = [copy[target], copy[index]];
  return copy;
}

export function toggleLayer(
  layers: Layer[],
  id: string,
  key: "visible" | "locked",
): Layer[] {
  return layers.map((layer) =>
    layer.id === id ? { ...layer, [key]: !layer[key] } : layer,
  );
}

export function updateLayer(
  layers: Layer[],
  id: string,
  patch: Partial<Omit<Layer, "id">>,
): Layer[] {
  return layers.map((layer) =>
    layer.id === id ? { ...layer, ...patch } : layer,
  );
}

export function deleteLayer(layers: Layer[], id: string): Layer[] {
  return layers.filter((layer) => layer.id !== id);
}

export function visibleLayers(layers: Layer[]): Layer[] {
  return layers.filter((layer) => layer.visible);
}
