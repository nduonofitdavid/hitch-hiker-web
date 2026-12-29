type Point = { latitude: number; longitude: number };

// Flat-earth distance is accurate enough to order points inside one city.
const squaredDistance = (a: Point, b: Point) => {
  const x = (a.longitude - b.longitude) * Math.cos((a.latitude * Math.PI) / 180);
  const y = a.latitude - b.latitude;
  return x * x + y * y;
};

export const sortByDistance = <T extends Point>(items: readonly T[], from: Point) =>
  [...items].sort((a, b) => squaredDistance(from, a) - squaredDistance(from, b));

// Stops on both sides of a road often share a name. Keep the first of each.
export const uniqueByName = <T extends { name: string }>(items: readonly T[]) => {
  const names = new Set<string>();
  return items.filter((item) => {
    const name = item.name.toLowerCase();
    if (names.has(name)) return false;
    names.add(name);
    return true;
  });
};
