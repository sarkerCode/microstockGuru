import { describe, expect, it, vi } from "vitest";

import { fontStack } from "@/engine/poster/text";
import { hashScene, type Scene, type SceneNode } from "@/engine/scene";
import { buildPatternScene } from "@/features/pattern/build-scene";
import { DEFAULT_RECIPE, recipeSchema } from "@/recipe/schema";
import { renderScene } from "@/renderers/canvas";
import { renderSvg } from "@/renderers/svg";

const textLayer = {
  id: "text-1",
  name: "Title",
  kind: "text" as const,
  visible: true,
  locked: false,
  opacity: 1,
  blend: "normal" as const,
  params: {
    text: "Golden hour",
    fontSize: 120,
    color: "#0b0d10",
    font: "serif",
    x: 100,
    y: 200,
    align: "center",
  },
};

const recipeWithText = recipeSchema.parse({
  ...DEFAULT_RECIPE,
  layers: [...DEFAULT_RECIPE.layers, textLayer],
});

function findText(
  nodes: SceneNode[],
): Extract<SceneNode, { type: "text" }> | undefined {
  for (const node of nodes) {
    if (node.type === "text") return node;
    if (node.type === "group") {
      const found = findText(node.children);
      if (found) return found;
    }
  }
  return undefined;
}

const textScene: Scene = {
  width: 100,
  height: 100,
  background: null,
  nodes: [
    {
      type: "text",
      x: 10,
      y: 20,
      text: "A & <B>",
      fontSize: 12,
      fontFamily: "Arial",
      fill: "#000000",
      align: "center",
    },
  ],
};

describe("text layers", () => {
  it("validates in the recipe schema", () => {
    expect(recipeSchema.safeParse(recipeWithText).success).toBe(true);
  });

  it("builds a text scene node with the chosen font", () => {
    const text = findText(buildPatternScene(recipeWithText).nodes);
    expect(text).toBeDefined();
    expect(text?.text).toBe("Golden hour");
    expect(text?.fontSize).toBe(120);
    expect(text?.fontFamily).toContain("Georgia");
    expect(text?.align).toBe("center");
    expect(text?.x).toBe(100);
    expect(text?.y).toBe(200);
  });

  it("is deterministic and changes the scene hash", () => {
    const withText = buildPatternScene(recipeWithText);
    const withoutText = buildPatternScene(DEFAULT_RECIPE);

    expect(hashScene(withText)).toBe(hashScene(buildPatternScene(recipeWithText)));
    expect(hashScene(withText)).not.toBe(hashScene(withoutText));
  });

  it("renders escaped SVG text", () => {
    const svg = renderSvg(textScene);
    expect(svg).toContain("<text");
    expect(svg).toContain('text-anchor="middle"');
    expect(svg).toContain('font-size="12"');
    expect(svg).toContain("A &amp; &lt;B&gt;");
  });

  it("draws text on canvas", () => {
    const context = {
      fillStyle: "",
      font: "",
      textAlign: "",
      textBaseline: "",
      fillText: vi.fn(),
    };

    renderScene(
      context as unknown as CanvasRenderingContext2D,
      textScene,
    );

    expect(context.font).toBe("12px Arial");
    expect(context.textAlign).toBe("center");
    expect(context.fillText).toHaveBeenCalledWith("A & <B>", 10, 20);
  });

  it("draws a banner behind text when enabled", () => {
    const recipe = recipeSchema.parse({
      ...DEFAULT_RECIPE,
      layers: [
        {
          ...textLayer,
          params: { ...textLayer.params, banner: true, bannerColor: "#ffeeaa" },
        },
      ],
    });
    const group = buildPatternScene(recipe).nodes[0];
    expect(group.type).toBe("group");
    if (group.type !== "group") return;

    expect(group.children.map((node) => node.type)).toEqual(["rect", "text"]);
    const [rect] = group.children;
    if (rect.type === "rect") {
      expect(rect.fill).toBe("#ffeeaa");
      expect(rect.h).toBeGreaterThan(0);
    }
  });

  it("maps font ids to safe stacks", () => {
    expect(fontStack("serif")).toContain("Georgia");
    expect(fontStack("mono")).toContain("Courier New");
    expect(fontStack("nope")).toBe(fontStack("sans"));
  });
});
