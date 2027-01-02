import { edgePoint } from "@/features/admin/utils/edge-point";

it("goes around the card through every corner and back to the start", () => {
  const at = (distance: number) => edgePoint(distance / 800, 300, 100);
  expect(at(0)).toEqual({ x: 0, y: 0 });
  expect(at(150)).toEqual({ x: 150, y: 0 });
  expect(at(300)).toEqual({ x: 300, y: 0 });
  expect(at(350)).toEqual({ x: 300, y: 50 });
  expect(at(400)).toEqual({ x: 300, y: 100 });
  expect(at(550)).toEqual({ x: 150, y: 100 });
  expect(at(700)).toEqual({ x: 0, y: 100 });
  expect(at(800)).toEqual({ x: 0, y: 0 });
});
