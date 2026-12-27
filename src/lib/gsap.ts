"use client";

import { useGSAP } from "@gsap/react";
import { gsap, CustomEase } from "./gsap-core";

if (typeof window !== "undefined") gsap.registerPlugin(useGSAP);

export { gsap, CustomEase, useGSAP };
