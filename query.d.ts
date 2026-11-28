import { ResType } from "@src/interfaces/responseInterface";
import "@tanstack/react-query";

declare module "@tanstack/react-query" {
  interface Register {
    defaultError: ResType;
  }
}
