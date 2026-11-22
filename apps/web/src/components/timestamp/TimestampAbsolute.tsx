interface TimestampAbsoluteProps {
  display: "date" | "datetime" | "medium";
  text: string;
}

export const TimestampAbsolute = ({ display, text }: TimestampAbsoluteProps) => {
  if (display !== "datetime") {
    return text;
  }

  const [date, ...clock] = text.split(" ");

  return (
    <>
      <span data-part="date">{date} </span>
      {clock.join(" ")}
    </>
  );
};
