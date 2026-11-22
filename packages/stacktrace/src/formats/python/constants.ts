export const PYTHON_TRACEBACK_HEADER = "Traceback (most recent call last):";

export const PYTHON_FRAME_PATTERN = /^\s*File "(.+)", line (\d+), in (.+)$/su;

export const PYTHON_LIBRARY_PATTERN =
  /\/(?:site|dist)-packages\/|\/lib\/python\d+(?:\.\d+)*\/|^<frozen /u;
