import { Reflector } from "@nestjs/core";

export const AllowApiToken = Reflector.createDecorator<boolean>();
