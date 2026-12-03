declare module "*.env" {
  const content: string;
  export default content;
}

declare module "*/Caddyfile" {
  const content: string;
  export default content;
}
