import { ScrollArea } from "@openperf/deft";
import { useEffect, useState } from "react";

import { Preview } from "@/features/deft/components";

const messages = [
  "GET /api/products 200",
  "POST /api/cart 200",
  "cart updated: 2 items",
  "GET /api/shipping 200",
  "POST /api/checkout 402",
  "checkout failed: card_declined",
];

export default function ScrollAreaStickToBottom() {
  const [count, setCount] = useState(4);

  useEffect(() => {
    const timer = setInterval(() => setCount((value) => value + 1), 1000);
    return () => clearInterval(timer);
  }, []);

  return (
    <Preview>
      <ScrollArea.Root className="h-48 w-72" stickToBottom={true}>
        <ul className="flex flex-col">
          {Array.from({ length: count }, (_, index) => (
            <li
              className="flex h-8 items-center px-2 font-mono text-code text-secondary"
              key={index}
            >
              {messages[index % messages.length]}
            </li>
          ))}
        </ul>
      </ScrollArea.Root>
    </Preview>
  );
}
