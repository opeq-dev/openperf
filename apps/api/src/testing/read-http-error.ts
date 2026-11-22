import { HttpException } from "@nestjs/common";

export const readHttpError = async (action: () => unknown) => {
  try {
    await action();
  } catch (error) {
    if (error instanceof HttpException) {
      return { status: error.getStatus(), response: error.getResponse() };
    }

    throw error;
  }

  return null;
};
