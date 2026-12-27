"use client";
import { useEffect } from "react";
import { rememberUtm } from "../lib/attribution";

export function Attribution() {
  useEffect(rememberUtm, []);
  return null;
}
