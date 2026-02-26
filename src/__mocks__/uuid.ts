let counter = 1000;

export function v4(): string {
  counter += 1;
  return `mock-uuid-${counter}`;
}
