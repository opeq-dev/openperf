export const buildBucketExpression = (timeColumn: string) =>
  `toStartOfInterval(${timeColumn}, INTERVAL {bucketSeconds:UInt32} SECOND)`;
