const [message, mode] = process.argv.slice(2);

const reject = (reason = message) => {
  void Promise.reject(new Error(reason));
};

if (mode === "own-handler") {
  process.on("unhandledRejection", () => undefined);
}

if (mode === "keep-alive") {
  setTimeout(() => undefined, 30_000);
}

if (mode === "before-exit") {
  let rounds = 0;
  process.on("beforeExit", () => {
    rounds += 1;

    if (rounds <= 2) {
      reject(`${message} ${rounds}`);
    }
  });
} else {
  setTimeout(() => reject(message), 0);
}

setTimeout(() => {
  process.stdout.write("alive\n");
}, 50);
