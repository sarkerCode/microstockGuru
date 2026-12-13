import type { Scene, SceneNode } from "@/engine/scene";

export function repeatScene(scene: Scene, times: number): Scene {
  if (times <= 1) return scene;

  const nodes: SceneNode[] = [];
  for (let row = 0; row < times; row++) {
    for (let column = 0; column < times; column++) {
      nodes.push({
        type: "group",
        transform: [
          1,
          0,
          0,
          1,
          column * scene.width,
          row * scene.height,
        ],
        children: scene.nodes,
      });
    }
  }

  return {
    ...scene,
    width: scene.width * times,
    height: scene.height * times,
    nodes,
  };
}
