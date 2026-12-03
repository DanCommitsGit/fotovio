/** A line of text centred where a grid of tiles would be. */
export function GridMessage({ children }: { children: string }) {
  return (
    <p
      data-testid="grid-message"
      className="grid min-h-0 flex-1 place-items-center text-sm text-zinc-500"
    >
      {children}
    </p>
  );
}
