import { crc32, deflateSync } from "node:zlib";

const buildChunk = (type: string, data: Buffer) => {
  const body = Buffer.concat([Buffer.from(type, "latin1"), data]);
  const length = Buffer.alloc(4);
  length.writeUInt32BE(data.length);
  const checksum = Buffer.alloc(4);
  checksum.writeUInt32BE(crc32(body));
  return Buffer.concat([length, body, checksum]);
};

export const buildTestImageUpload = async () => {
  const header = Buffer.alloc(13);
  header.writeUInt32BE(16, 0);
  header.writeUInt32BE(16, 4);
  header.set([8, 2], 8);
  const row = Buffer.alloc(1 + 16 * 3, 200);
  row[0] = 0;
  const png = Buffer.concat([
    Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]),
    buildChunk("IHDR", header),
    buildChunk("IDAT", deflateSync(Buffer.concat(Array.from({ length: 16 }, () => row)))),
    buildChunk("IEND", Buffer.alloc(0)),
  ]);
  const form = new FormData();
  form.append("file", new Blob([png], { type: "image/png" }), "image.png");
  const request = new Request("http://localhost/", { method: "PUT", body: form });

  return {
    headers: { "content-type": request.headers.get("content-type") ?? "" },
    payload: Buffer.from(await request.arrayBuffer()),
  };
};
