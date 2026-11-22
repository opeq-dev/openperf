import { SELECTOR_DEPTH } from "./constants";

const describeOne = (element: Element) => {
  const id = element.getAttribute("id");

  return id
    ? `${element.tagName.toLowerCase()}#${id}`
    : [element.tagName.toLowerCase(), ...[...element.classList].slice(0, 2)].join(".");
};

export const describeElement = (element: Element): string => {
  const chain = [element];

  while (chain.length < SELECTOR_DEPTH && chain[0]?.parentElement) {
    chain.unshift(chain[0].parentElement);
  }

  return chain.map((item) => describeOne(item)).join(" > ");
};
