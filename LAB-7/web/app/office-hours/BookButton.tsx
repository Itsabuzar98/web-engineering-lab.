
"use client";

import { useState } from "react";

type BookButtonProps = {
  day: string;
};

export default function BookButton({ day }: BookButtonProps) {
  const [booked, setBooked] = useState(false);

  return (
    <button
      onClick={() => setBooked(!booked)}
    >
      {booked ? "Booked" : `Book ${day}`}
    </button>
  );
}

