interface AuthError {
  code?: string | undefined;
  message?: string | undefined;
  status?: number | undefined;
  statusText: string;
}

interface AuthResult<T> {
  data: null | T;
  error: AuthError | null;
}

export const unwrapAuthResult = <T>(result: AuthResult<T>): T => {
  if (result.error) {
    throw Object.assign(new Error(result.error.message ?? result.error.statusText), {
      code: result.error.code ?? "",
      status: result.error.status,
    });
  }

  if (result.data === null) {
    throw new Error("The auth server returned no data");
  }

  return result.data;
};
