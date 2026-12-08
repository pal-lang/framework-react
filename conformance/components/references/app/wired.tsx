export function bump(): number {
  return 1;
}

export function Counter() {
  return <button onClick={bump}>+1</button>;
}
