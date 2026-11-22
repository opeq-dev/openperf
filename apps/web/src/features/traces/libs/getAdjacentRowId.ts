interface GetAdjacentRowIdParams {
  rows: readonly { id: string }[];
  selectedId: string | undefined;
  step: -1 | 1;
}

export const getAdjacentRowId = ({ rows, selectedId, step }: GetAdjacentRowIdParams) => {
  const index = rows.findIndex((row) => row.id === selectedId);

  if (index === -1) {
    return (step === 1 ? rows.at(0) : rows.at(-1))?.id;
  }

  return rows[index + step]?.id;
};
