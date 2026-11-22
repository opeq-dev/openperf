setTimeout(() => {
  throw new Error(`node crashed ${process.argv[2]}`);
});
